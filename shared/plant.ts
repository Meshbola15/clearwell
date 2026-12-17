// The simulated plant. Owns all shared state, runs the clock and executes commands.
// Runs in Node (server/) and in the browser (the standalone build), so it must not import from either.
import { BW, CHEM, EQ, EQB, FILTERS, HO_CHECKS, LIMS, PREFS, SN, SNB, STG, WOS, ZONES, makeWo, type Equip } from './catalog';
import { fmtSp, hhmm, interlock, model, nf } from './model';
import type { Command, CommandResult, EqAction, EqLive, PlantState, SnLive, UnitKey, User, WoLive } from './types';

const delay = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const ok = (result?: unknown): CommandResult => ({ ok: true, result });
const refuse = (error: string): CommandResult => ({ ok: false, error });
const ADMIN_ONLY = new Set(['stage', 'seq', 'mode', 'allAuto', 'target', 'confirm', 'override', 'power', 'reset']);
const STATE_VERSION = 1;
/** Simulated seconds of flow per 2 s tick (the plant runs 40x faster than the wall clock). */
const TICK_FLOW_S = 2 * 40;
const CLEARWELL_ML = 12;
/** The clearwell level the PLC holds in Auto, in %. */
const LEVEL_SP = 75;

const initialState = (): PlantState => {
  const eq: Record<string, EqLive> = {};
  EQ.forEach((e) => { eq[e.id] = { on: e.type === 'filter' ? false : !!e.on, sp: e.sp ?? 0, st: e.st ?? 'off', hl: e.hl ?? 0, man: false, loto: null }; });
  eq['F-403'].loto = { by: 'T. Bello', wo: 'WO-1182', why: 'filter media top-up' };
  const sn: Record<string, SnLive> = {};
  SN.forEach((s) => { sn[s.id] = { status: s.offline ? 'offline' : s.stale ? 'stale' : 'online', due: s.due, fw: s.fw, fwNew: s.fwNew, seen: s.offline ? '3 h 12 min ago' : s.stale ? '18 min ago' : '2 s ago' }; });
  const wo: Record<string, WoLive> = {};
  WOS.forEach((w) => { wo[w.id] = { status: w.status, who: w.who, done: { ...w.done }, iso: { ...w.isoDone }, vals: { ...w.vals }, notes: w.notes.slice().reverse() }; });
  const limSaved: Record<string, [string, string]> = {};
  LIMS.forEach((r) => { limSaved[r[0]] = [r[3], r[4]]; });
  const H = 3600, MIN = 60;
  return {
    eq, sn, wo, wos: WOS.map((w) => ({ ...w })), limSaved, pending: {}, prefs: PREFS.map((p) => p[2]), esc: '10', busy: {},
    confirmOn: true, ov: null, mode: 'auto', estop: false, seq: null, tgtSet: 40, level: 76, cl: 0.82, today: 23.0,
    clock: 14 * H + 31 * MIN, bw: {},
    log: [[14 * H + 18 * MIN, 'Lena Fischer', 'Production target set to 40 ML/d', ''], [13 * H + 20 * MIN, 'PLC', 'Auto backwash of F-404 held: F-403 out of service', 'F-404'], [7 * H + 52 * MIN, 'R. Menon', 'Stopped HLP-03 and held it in Manual', 'HLP-03'], [6 * H + 3 * MIN, 'PLC', 'Started P-102', 'P-102'], [6 * H + 2 * MIN, 'PLC', 'Started P-101', 'P-101']],
    acked: {}, ordered: {},
    wqSamples: [
      { id: 'S-2214', pt: 'Final water', t: '14:00', by: 'K. Adeyemi', cl: '0.82', tu: '0.12', bact: 'Pending at lab', ok: true },
      { id: 'S-2213', pt: 'Market zone tap', t: '11:30', by: 'K. Adeyemi', cl: '0.41', tu: '0.18', bact: 'Pending at lab', ok: true },
      { id: 'S-2212', pt: 'Hill Road tap', t: '10:50', by: 'K. Adeyemi', cl: '0.36', tu: '0.21', bact: 'Pending at lab', ok: true },
      { id: 'S-2209', pt: 'Final water', t: 'Yesterday', by: 'R. Menon', cl: '0.84', tu: '0.11', bact: '0 E. coli · 0 coliforms', ok: true },
      { id: 'S-2207', pt: 'Old Town tap', t: 'Yesterday', by: 'R. Menon', cl: '0.29', tu: '0.24', bact: '0 E. coli · 0 coliforms', ok: true },
    ],
    leakWo: null, power: 'grid', pwBusy: false, pwSince: null, diesel: 8540,
    hoChecks: {}, hoSigned: null,
    rpExports: [{ name: 'Kestrel Bend · November 2026 monthly report.pdf', t: '1 Dec, 08:10', by: 'Lena Fischer' }],
  };
};

/** Fields that only make sense while a timer is running. They are cleared when state is loaded from disk. */
const settle = (st: PlantState): PlantState => {
  st.busy = {};
  st.pwBusy = false;
  st.seq = null;
  st.bw = {};
  for (const id of FILTERS) if (st.eq[id]?.st === 'bw') st.eq[id] = { ...st.eq[id], st: 'svc', hl: 0.38 };
  if (st.eq['BWP-401']) st.eq['BWP-401'].on = false;
  if (st.eq['AB-401']) st.eq['AB-401'].on = false;
  return st;
};

/** Where the plant keeps its state between restarts: a file on the server, localStorage in the browser. */
export interface PlantStore {
  /** The last saved text, or null when nothing was saved. */
  load(): string | null;
  save(text: string): void;
}

export class Plant {
  state: PlantState = initialState();
  private listeners = new Set<(s: PlantState) => void>();
  private emitQueued = false;
  private iv: ReturnType<typeof setInterval> | null = null;
  private saveTimer: ReturnType<typeof setTimeout> | null = null;
  private store?: PlantStore;
  /** Bumped by a reset so sequences and backwashes from before it stop touching the new state. */
  private epoch = 0;

  /** @param store where to keep the state between restarts; omit to keep it in memory only. */
  constructor(store?: PlantStore) {
    this.store = store;
    try {
      const text = store?.load();
      if (!text) return;
      const saved = JSON.parse(text) as { version: number; state: PlantState };
      if (saved.version === STATE_VERSION) this.state = settle(saved.state);
      else console.warn('Ignoring saved plant state from an older version.');
    } catch (err) {
      console.warn('Could not read saved plant state, starting fresh:', err);
    }
  }

  start() { this.iv ??= setInterval(() => this.tick(), 2000); }
  stop() {
    if (this.iv) { clearInterval(this.iv); this.iv = null; }
    this.saveNow();
  }

  /** Save the state now. */
  saveNow() {
    if (!this.store) return;
    if (this.saveTimer) { clearTimeout(this.saveTimer); this.saveTimer = null; }
    this.store.save(JSON.stringify({ version: STATE_VERSION, state: this.state }));
  }

  /** Save at most every 5 s while things are changing. */
  private scheduleSave() {
    if (!this.store || this.saveTimer) return;
    this.saveTimer = setTimeout(() => {
      this.saveTimer = null;
      try { this.saveNow(); } catch (err) { console.error('Could not save plant state:', err); }
    }, 5000);
  }

  subscribe(fn: (s: PlantState) => void) { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; }

  /** Push the state to every subscriber, at most once per event-loop turn. */
  private emit() {
    if (this.emitQueued) return;
    this.emitQueued = true;
    setTimeout(() => { this.emitQueued = false; this.listeners.forEach((fn) => fn(this.state)); }, 0);
    this.scheduleSave();
  }

  private log(by: string, text: string, id = '') {
    this.state.log = [[this.state.clock, by, text, id] as [number, string, string, string], ...this.state.log].slice(0, 40);
  }

  private setEq(id: string, patch: Partial<EqLive>) { this.state.eq[id] = { ...this.state.eq[id], ...patch }; }

  /** One simulation step: 2 s of wall time, sped up 40x for levels and volumes (80 s of flow). */
  tick() {
    const st = this.state, M = model(st);
    // ML/d in minus ML/d out, over 80 s, as a share of the 12 ML clearwell.
    st.level = Math.max(0, Math.min(100, st.level + (((M.cwin - M.out) * TICK_FLOW_S) / 86400 / CLEARWELL_ML) * 100));
    st.clock += 2;
    st.today += ((M.out * 2) / 86400) * 40;
    st.cl = M.hypo && M.fil > 0 ? Math.min(0.82, st.cl + 0.03) : M.hypo ? st.cl : Math.max(0.05, st.cl - 0.03);
    if (st.ov && st.clock >= st.ov.until) { st.ov = null; this.log('PLC', 'Interlock override expired'); }
    if (st.level < 20 && M.nH && !st.ov) {
      EQ.forEach((e) => { if (e.hlp && st.eq[e.id].on) this.setEq(e.id, { on: false }); });
      this.log('PLC', 'Clearwell low: high-lift pumps tripped');
    }
    if (st.level > 97 && M.vOpen && !st.eq['V-12'].man) {
      this.setEq('V-12', { sp: 0, on: false });
      this.log('PLC', 'Clearwell full: V-12 closed', 'V-12');
    }
    // In Auto the PLC undoes its own trips once the level is back in range, with a gap so it does not chatter.
    if (st.mode === 'auto' && !st.estop && !st.seq) {
      const V = st.eq['V-12'];
      if (st.level <= 90 && !V.on && !V.man && !V.loto) {
        this.setEq('V-12', { on: true, sp: 65 });
        this.log('PLC', 'Clearwell back to 90 %: V-12 reopened', 'V-12');
      }
      // Level control: trim the raw water pumps the PLC owns so production follows what goes to town, pulling the clearwell toward 75 %.
      const own = EQ.filter((e) => e.raw && st.eq[e.id].on && !st.eq[e.id].man && !st.eq[e.id].loto);
      if (own.length && M.raw > 0 && M.vOpen) {
        const want = M.out + 0.6 + Math.max(-15, Math.min(15, (LEVEL_SP - st.level) * 0.5));
        const f = want / M.raw;
        own.forEach((e) => {
          const L = st.eq[e.id], goal = Math.max(e.min ?? 40, Math.min(e.max ?? 100, L.sp * f));
          const sp = Math.round(L.sp + Math.max(-1, Math.min(1, goal - L.sp)));
          if (sp !== L.sp) this.setEq(e.id, { sp });
        });
      }
      const duty = EQ.filter((e) => e.hlp && !e.standby && !st.eq[e.id].on && !st.eq[e.id].man && !st.eq[e.id].loto);
      if (st.level >= 35 && duty.length && M.hypo) {
        duty.forEach((e) => this.setEq(e.id, { on: true }));
        this.log('PLC', 'Clearwell back to 35 %: restarted ' + duty.map((e) => e.id).join(' and '));
      }
    }
    this.syncMode();
    if (st.power === 'gen') st.diesel = Math.max(0, st.diesel - 3.6);
    this.emit();
  }

  /** After a stop, the plant reads Stopped only while nothing produces. Starting machines by hand makes it Manual. */
  private syncMode() {
    const st = this.state;
    if (st.mode !== 'stopped' || st.estop || st.seq) return;
    const M = model(st);
    if (M.raw > 0 || M.nH > 0) {
      st.mode = 'manual';
      this.log('PLC', 'Machines running again: plant mode set to Manual');
    }
  }

  /** Run a command on behalf of a signed-in user. */
  async run(c: Command, user: User): Promise<CommandResult> {
    if (ADMIN_ONLY.has(c.type) && user.role !== 'admin') return refuse('Only an admin can do this.');
    try {
      return await this.dispatch(c, user);
    } finally {
      this.emit();
    }
  }

  private async dispatch(c: Command, user: User): Promise<CommandResult> {
    const st = this.state, me = user.short;
    switch (c.type) {
      case 'reset': {
        this.epoch++;
        this.state = initialState();
        this.state.log = [[this.state.clock, me, 'Simulation reset to the start of the shift', ''] as [number, string, string, string], ...this.state.log];
        return ok();
      }
      case 'eq': return this.execEq(c.id, c.action, c.val, user);
      case 'eqAuto': {
        if (!st.eq[c.id]) return refuse('Unknown machine.');
        this.setEq(c.id, { man: false });
        this.log(me, c.id + ' handed back to Auto', c.id);
        return ok();
      }
      case 'stage': {
        const msg = this.stageToggle(c.u, c.on, me);
        return msg ? refuse(msg) : ok();
      }
      case 'estop': {
        if (st.estop) return ok();
        EQ.forEach((e) => { if (e.type !== 'filter' && e.type !== 'valve' && e.type !== 'clar') this.setEq(e.id, { on: false }); });
        Object.assign(st, { estop: true, mode: 'estop', seq: null });
        this.log(me, 'EMERGENCY STOP: every pump and drive stopped');
        return ok();
      }
      case 'estopReset': {
        if (!st.estop) return ok();
        Object.assign(st, { estop: false, mode: 'stopped' });
        this.log(me, 'Emergency stop reset');
        return ok();
      }
      case 'seq': {
        const M = model(st);
        if (st.seq || st.estop) return refuse('Another sequence is running, or the emergency stop is active.');
        if (c.kind === 'up' && st.mode === 'auto' && M.raw > 0) return refuse('The plant is already running in Auto.');
        if (c.kind === 'down' && M.raw === 0) return refuse('Production is already stopped.');
        this.plantSeq(c.kind, me);
        return ok();
      }
      case 'mode': {
        if (st.estop || st.seq || st.mode === 'stopped') return refuse('The plant mode cannot change right now.');
        if (st.mode === c.mode) return ok();
        st.mode = c.mode;
        if (c.mode === 'auto') EQ.forEach((x) => this.setEq(x.id, { man: false }));
        this.log(me, 'Plant mode set to ' + (c.mode === 'auto' ? 'Auto' : 'Manual'));
        return ok();
      }
      case 'allAuto': {
        if (st.estop) return refuse('Reset the emergency stop first.');
        EQ.forEach((x) => this.setEq(x.id, { man: false }));
        st.mode = 'auto';
        this.log(me, 'All machines handed back to Auto');
        return ok();
      }
      case 'target': {
        if (!(c.tgt >= 20 && c.tgt <= 47.5)) return refuse('The target must be between 20 and 47.5 ML/d.');
        if (st.estop) return refuse('Reset the emergency stop first.');
        const run = EQ.filter((x) => x.raw && st.eq[x.id].on);
        if (!run.length) return refuse('Start a raw water pump first.');
        const each = (c.tgt + 0.6) / run.length;
        run.forEach((x) => this.setEq(x.id, { sp: Math.max(40, Math.min(100, Math.round(((x.sp ?? 0) * each) / (x.q ?? 1)))) }));
        st.tgtSet = c.tgt;
        this.log(me, 'Production target set to ' + c.tgt.toFixed(1) + ' ML/d');
        return ok();
      }
      case 'confirm': {
        st.confirmOn = c.on;
        this.log(me, 'Command confirmations ' + (c.on ? 'on' : 'off'));
        return ok();
      }
      case 'override': {
        if (!c.on) {
          if (st.ov) { st.ov = null; this.log(me, 'Interlock override ended'); }
          return ok();
        }
        const reason = (c.reason ?? '').trim();
        if (reason.length < 5) return refuse('Give a reason of at least 5 characters.');
        st.ov = { until: st.clock + 1800, by: me, reason };
        this.log(me, 'Interlock override on: ' + reason);
        return ok();
      }
      case 'ack': { st.acked[c.id] = me; return ok(); }
      case 'order': {
        const ch = CHEM.find((x) => x.k === c.k);
        if (!ch) return refuse('Unknown chemical.');
        if (st.ordered[c.k]) return ok();
        st.ordered[c.k] = true;
        this.log(me, 'Ordered ' + nf(ch.cap * 0.7) + ' ' + ch.unit + ' of ' + ch.name.toLowerCase());
        return ok();
      }
      case 'snPing':
      case 'snRestart': {
        const s = SNB[c.id];
        if (!s) return refuse('Unknown sensor.');
        const ep = this.epoch;
        await delay(c.type === 'snPing' ? 1000 : 1800);
        if (ep !== this.epoch) return refuse('The simulation was reset.');
        const L = st.sn[c.id];
        if (L.status === 'offline') {
          return ok(c.type === 'snPing' ? ['No answer after 3 tries. The battery needs replacing (WO-1188).', true] : ['It cannot restart with a flat battery. Replace it first (WO-1188).', true]);
        }
        st.sn[c.id] = { ...L, seen: '1 s ago', status: 'online' };
        return ok(c.type === 'snPing' ? ['Fresh reading: ' + s.v(model(st), st).toFixed(s.dp) + ' ' + s.unit + '.', false] : [c.id + ' restarted and is reporting.', false]);
      }
      case 'snCal': {
        if (!st.sn[c.id]) return refuse('Unknown sensor.');
        st.sn[c.id] = { ...st.sn[c.id], due: 30 };
        this.log(me, 'Calibrated ' + c.id, c.id);
        return ok();
      }
      case 'woNew': {
        const e = EQB[c.eqId];
        if (!e) return refuse('Unknown machine.');
        const id = this.nextWoId();
        const w = makeWo({ id, title: 'Check ' + e.name.toLowerCase(), asset: e.id, type: 'Corrective', pri: 'Medium', status: 'open', who: user.role === 'admin' ? 'RM' : user.id, due: 'Tomorrow', today: false, est: '1 h', raised: 'now',
          desc: 'Raised from the Equipment page for ' + e.id + '. Describe what you saw in the notes.', steps: ['Inspect ' + e.id + ' on site', 'Record what you found in the notes', 'Hand back to Auto when done'] });
        st.wos.push(w);
        st.wo[id] = { status: 'open', who: w.who, done: {}, iso: {}, vals: {}, notes: [['now', me, 'Raised from Equipment.']] };
        this.log(me, 'Raised ' + id + ' for ' + e.id, e.id);
        return ok(id);
      }
      case 'woLeak': {
        const z = ZONES.find((x) => x.id === c.zone);
        if (!z || !z.leak) return refuse('No leak is suspected in that zone.');
        if (st.leakWo) return refuse('A leak crew has already been sent (' + st.leakWo + ').');
        const id = this.nextWoId();
        st.wos.push(makeWo({ id, title: 'Find and repair the leak in ' + z.name, asset: 'Zone ' + z.name, type: 'Corrective', pri: 'High', status: 'open', who: 'TB', due: 'Tomorrow 10:00', today: false, est: '6 h', raised: 'now',
          desc: 'Night flow in ' + z.name + ' has been ' + z.night + ' L/s against ' + z.exp + ' L/s expected for three nights. Step-test the district meters, then listen along the mains to find the leak.',
          steps: ['Close the boundary valves one at a time and watch the zone meter', 'Listen along the main in the section with the biggest drop', 'Mark the leak and book the excavation', 'Repair and re-open the valves', 'Check night flow is back to normal the next night'],
          reads: [['Night flow after repair', 'L/s', null, z.exp * 1.2]] }));
        st.wo[id] = { status: 'open', who: 'TB', done: {}, iso: {}, vals: {}, notes: [['now', me, 'Raised from the Network page.']] };
        st.leakWo = id;
        this.log(me, 'Sent a leak crew to ' + z.name + ' (' + id + ')');
        return ok(id);
      }
      case 'woStatus': return this.woStatus(c.id, c.action, user);
      case 'woIso':
      case 'woStep':
      case 'woVal': {
        const w = st.wos.find((x) => x.id === c.id), L = st.wo[c.id];
        if (!w || !L) return refuse('Unknown work order.');
        if (L.status !== 'progress') return refuse('Start work first.');
        if (c.type === 'woIso') {
          if (!w.iso[c.i]) return refuse('Unknown isolation point.');
          const m = { ...L.iso };
          if (m[c.i]) delete m[c.i]; else m[c.i] = me + ' ' + hhmm(st.clock);
          st.wo[c.id] = { ...L, iso: m };
        } else if (c.type === 'woStep') {
          if (!w.steps[c.i]) return refuse('Unknown step.');
          const isoAll = w.iso.every((_x, i) => L.iso[i]);
          if (!isoAll && !L.done[c.i]) return refuse('Make it safe first.');
          const m = { ...L.done };
          if (m[c.i]) delete m[c.i]; else m[c.i] = 1;
          st.wo[c.id] = { ...L, done: m };
        } else {
          if (!w.reads[c.i]) return refuse('Unknown reading.');
          st.wo[c.id] = { ...L, vals: { ...L.vals, [c.i]: String(c.value).slice(0, 20) } };
        }
        return ok();
      }
      case 'woNote': {
        const L = st.wo[c.id], text = c.text.trim().slice(0, 500);
        if (!L) return refuse('Unknown work order.');
        if (!text) return refuse('Write a note first.');
        this.woNote(c.id, text, me);
        return ok();
      }
      case 'wqSample': {
        if (!Number.isFinite(c.cl) || !Number.isFinite(c.tu)) return refuse('Enter both field readings.');
        const id = 'S-' + (2215 + st.wqSamples.length - 5);
        st.wqSamples = [{ id, pt: c.pt, t: hhmm(st.clock), by: me, cl: c.cl.toFixed(2), tu: c.tu.toFixed(2), bact: 'Pending at lab', ok: true }, ...st.wqSamples];
        this.log(me, 'Logged sample ' + id + ' at ' + c.pt);
        return ok(id);
      }
      case 'power': {
        if (st.pwBusy) return refuse('A transfer is already in progress.');
        const toGen = st.power === 'grid';
        st.pwBusy = true;
        this.emit();
        const ep = this.epoch;
        await delay(2200);
        if (ep !== this.epoch) return refuse('The simulation was reset.');
        Object.assign(st, { power: toGen ? 'gen' : 'grid', pwBusy: false, pwSince: toGen ? st.clock : null });
        this.log(me, toGen ? 'Plant transferred to generator G-1' : 'Plant transferred back to grid');
        return ok();
      }
      case 'hoCheck': {
        if (st.hoSigned) return refuse('The handover is signed off. Reopen it first.');
        if (!HO_CHECKS[c.i]) return refuse('Unknown check.');
        const m = { ...st.hoChecks };
        if (m[c.i]) delete m[c.i]; else m[c.i] = 1;
        st.hoChecks = m;
        return ok();
      }
      case 'hoSign': {
        if (st.hoSigned) return ok();
        if (HO_CHECKS.some((_c, i) => !st.hoChecks[i])) return refuse('Tick every round check to sign off.');
        if (c.note.trim().length < 10) return refuse('Write a short note for the night shift.');
        st.hoSigned = { by: me, t: hhmm(st.clock), note: c.note };
        this.log(me, 'Signed off the day shift handover');
        return ok();
      }
      case 'hoReopen': { st.hoSigned = null; return ok(); }
      case 'rpExport': {
        const name = 'Kestrel Bend · ' + (c.period === 'week' ? 'weekly report to 12 Dec' : 'last 30 days') + (c.kind === 'pdf' ? '.pdf' : '.csv');
        st.rpExports = [{ name, t: 'Today, ' + hhmm(st.clock), by: me }, ...st.rpExports].slice(0, 5);
        return ok(name);
      }
      case 'rpEmail': {
        this.log(me, 'Emailed the ' + (c.period === 'week' ? 'weekly' : 'monthly') + ' report');
        return ok();
      }
      case 'limits': {
        if (c.reason.trim().length < 5) return refuse('Add a short reason for the audit log.');
        const changed: string[] = [];
        for (const r of LIMS) {
          const v = c.lim[r[0]];
          if (!v) continue;
          const lo = parseFloat(v[0]), hi = parseFloat(v[1]);
          if ((v[0] !== '' && isNaN(lo)) || (v[1] !== '' && isNaN(hi)) || (!isNaN(lo) && !isNaN(hi) && lo >= hi)) return refuse(r[1] + ': low must be below high.');
          const sv = st.limSaved[r[0]];
          if (v[0] !== sv[0] || v[1] !== sv[1]) changed.push(r[0]);
        }
        if (!changed.length) return refuse('Nothing has changed.');
        if (user.role === 'admin') {
          changed.forEach((k) => { st.limSaved[k] = [c.lim[k][0], c.lim[k][1]]; delete st.pending[k]; });
          this.log(me, 'Changed alarm limits');
        } else {
          changed.forEach((k) => { st.pending[k] = 1; });
        }
        return ok();
      }
      case 'pref': {
        if (c.i < 0 || c.i >= st.prefs.length) return refuse('Unknown preference.');
        st.prefs = st.prefs.map((p, i) => (i === c.i ? c.on : p));
        return ok();
      }
      case 'esc': {
        if (!['5', '10', '15', '30'].includes(c.value)) return refuse('Pick 5, 10, 15 or 30 minutes.');
        st.esc = c.value;
        return ok();
      }
      default: return refuse('Unknown command.');
    }
  }

  private nextWoId() { return 'WO-' + (1194 + this.state.wos.length - WOS.length); }

  private woNote(id: string, text: string, me: string, patch: Partial<WoLive> = {}) {
    const L = this.state.wo[id];
    this.state.wo[id] = { ...L, ...patch, notes: [[hhmm(this.state.clock), me, text], ...L.notes] };
  }

  private woStatus(id: string, action: 'start' | 'finish' | 'pause' | 'parts' | 'reopen', user: User): CommandResult {
    const w = this.state.wos.find((x) => x.id === id), L = this.state.wo[id], me = user.short;
    if (!w || !L) return refuse('Unknown work order.');
    if (action === 'start' && L.status === 'open') { this.woNote(id, 'Started work.', me, { status: 'progress', who: user.id }); return ok(); }
    if (action === 'pause' && L.status === 'progress') { this.woNote(id, 'Paused.', me, { status: 'open' }); return ok(); }
    if (action === 'parts' && L.status === 'waiting') { this.woNote(id, 'Parts arrived. Resumed.', me, { status: 'progress', who: user.id }); return ok(); }
    if (action === 'reopen' && L.status === 'done') { this.woNote(id, 'Reopened.', me, { status: 'progress' }); return ok(); }
    if (action === 'finish' && L.status === 'progress') {
      const isoAll = w.iso.every((_x, i) => L.iso[i]);
      const stepsLeft = w.steps.some((_x, i) => !L.done[i]);
      let outOf = 0, missing = 0;
      w.reads.forEach((r, i) => {
        const raw = L.vals[i] ?? '', v = parseFloat(raw);
        if (raw === '' || isNaN(v)) { missing++; return; }
        if ((r[2] != null && v < r[2]) || (r[3] != null && v > r[3])) outOf++;
      });
      if (!isoAll || stepsLeft || missing) return refuse('Finish the isolation, steps and readings first.');
      this.woNote(id, outOf ? 'Finished with readings outside limits. Follow-up raised.' : 'Finished.', me, { status: 'done' });
      return ok();
    }
    return refuse('That cannot be done to a job that is ' + L.status + '.');
  }

  private async execEq(id: string, action: EqAction, val: number | undefined, user: User): Promise<CommandResult> {
    const st = this.state, e = EQB[id], me = user.short;
    if (!e) return refuse('Unknown machine.');
    const L = st.eq[id];
    const isF = e.type === 'filter';
    const valid = isF ? ['svc', 'svcoff', 'bw', 'lock', 'unlock'] : e.seqOnly ? [] : ['on', 'off', 'lock', 'unlock'].concat(e.sp != null ? ['sp'] : []);
    if (!valid.includes(action)) return refuse('That command does not apply to ' + id + '.');
    if (st.busy[id]) return refuse(id + ' is still carrying out the last command.');
    const msg = interlock(st, id, action);
    if (msg) return refuse(msg);
    if (action === 'unlock' && L.loto && L.loto.by !== me && user.role !== 'admin') return refuse('Only ' + L.loto.by + ' or an admin can remove this lock.');
    if (action === 'lock' && L.loto) return refuse(id + ' is already locked out.');
    let sp = 0;
    if (action === 'sp') {
      if (val == null || !Number.isFinite(val)) return refuse('Enter a setpoint.');
      sp = Math.max(e.min ?? 40, Math.min(e.max ?? 100, val));
    }

    st.busy[id] = 1;
    this.emit();
    if (action === 'bw') { void this.runBackwash(id, me); return ok(); }
    const ep = this.epoch;
    await delay(650);
    if (ep !== this.epoch) return refuse('The simulation was reset.');

    const patch: Partial<EqLive> = { man: true };
    let txt = '';
    if (action === 'on') { patch.on = true; txt = (e.type === 'valve' ? 'Opened ' : e.type === 'clar' ? 'Put in service ' : 'Started ') + id; if (e.type === 'valve' && !st.eq[id].sp) patch.sp = 65; }
    if (action === 'off') { patch.on = false; txt = (e.type === 'valve' ? 'Closed ' : e.type === 'clar' ? 'Took out ' : 'Stopped ') + id; if (e.type === 'valve') patch.sp = 0; }
    if (action === 'sp') { patch.sp = sp; txt = id + ' set to ' + fmtSp(e, sp) + ' ' + (e.type === 'vfd' ? '%' : e.unitS); if (e.type === 'valve') patch.on = sp > 0; }
    if (action === 'svcoff') { patch.st = 'off'; txt = id + ' taken out of service'; }
    if (action === 'svc') { patch.st = 'svc'; txt = id + ' returned to service'; }
    if (action === 'lock') { patch.loto = { by: me, wo: 'new work order', why: 'maintenance' }; if (isF) patch.st = 'off'; else if (e.type !== 'valve') patch.on = false; txt = 'Locked out ' + id; }
    if (action === 'unlock') { patch.loto = null; txt = 'Removed lockout on ' + id; }
    delete st.busy[id];
    if (st.mode === 'auto' && action !== 'unlock') st.mode = 'manual';
    this.log(me, txt, id);
    this.setEq(id, patch);
    this.syncMode();
    return ok();
  }

  private async runBackwash(id: string, me: string) {
    const st = this.state, ep = this.epoch;
    for (let k = 0; k < BW.length; k++) {
      st.bw[id] = k;
      this.setEq(id, { st: 'bw' });
      this.setEq('AB-401', { on: k === 1 || k === 2 });
      this.setEq('BWP-401', { on: k >= 2 && k <= 3 });
      if (k === 0) this.log(me, 'Started backwash on ' + id, id);
      this.emit();
      await delay(1500);
      if (ep !== this.epoch) return;
    }
    delete st.bw[id];
    this.setEq(id, { st: 'svc', hl: 0.38 });
    this.setEq('BWP-401', { on: false });
    this.setEq('AB-401', { on: false });
    delete st.busy[id];
    this.log('PLC', 'Backwash done, ' + id + ' back in service at 0.38 m', id);
    this.emit();
  }

  private plantSeq(kind: 'up' | 'down', me: string) {
    const st = this.state, ep = this.epoch;
    const turn = (ids: string[], v: boolean) => () => ids.forEach((i) => { if (!st.eq[i].loto) this.setEq(i, { on: v, man: false }); });
    const SEQ: [string, (() => void) | null][] = kind === 'down'
      ? [['Stop raw water pumps', turn(['P-101', 'P-102', 'P-103'], false)], ['Stop coagulant dosing and mixer', turn(['DP-201', 'DP-202', 'MX-201'], false)], ['Stop flocculators and sludge pump', turn(['FM-301', 'FM-302', 'FM-303', 'SP-301'], false)], ['Production stopped. Town is supplied from the clearwell', null]]
      : [['Start coagulant dosing and mixer', turn(['DP-201', 'MX-201'], true)], ['Start flocculators, clarifiers and sludge pump', turn(['FM-301', 'FM-302', 'FM-303', 'CL-1', 'CL-2', 'CL-3', 'SP-301'], true)],
        ['Put filters in service', () => ['F-401', 'F-402', 'F-404', 'F-405', 'F-406'].forEach((i) => { if (st.eq[i].st === 'off' && !st.eq[i].loto) this.setEq(i, { st: 'svc' }); })],
        ['Start raw water pumps P-101 and P-102', turn(['P-101', 'P-102', 'SCR-101'], true)], ['Start chlorine dosing and open V-12', () => { this.setEq('DP-501', { on: true }); this.setEq('V-12', { on: true, sp: 65 }); }],
        ['Start high-lift pumps 1 and 2. Plant in Auto', turn(['HLP-01', 'HLP-02'], true)]];
    st.seq = { kind, i: 0, steps: SEQ.map((s) => s[0]) };
    this.log(me, kind === 'down' ? 'Controlled shutdown started' : 'Start-up sequence started');
    void (async () => {
      await delay(300);
      if (ep !== this.epoch) return;
      for (let k = 0; k < SEQ.length; k++) {
        // An emergency stop cancels the sequence.
        if (!st.seq) return;
        SEQ[k][1]?.();
        st.seq = { ...st.seq, i: k };
        this.emit();
        await delay(1300);
        if (ep !== this.epoch) return;
      }
      if (!st.seq) return;
      st.seq = null;
      st.mode = kind === 'down' ? 'stopped' : 'auto';
      this.log('PLC', kind === 'down' ? 'Controlled shutdown complete' : 'Start-up complete, plant in Auto');
      this.emit();
    })();
  }

  /** Switch every duty machine in a stage on or off. Returns why not, or ''. */
  private stageToggle(u: UnitKey, turnOn: boolean, me: string): string {
    const st = this.state, M = model(st);
    if (!turnOn && u === 'dis' && M.nH && !st.ov) return 'Chlorine dosing cannot stop while water goes to town.';
    if (turnOn && u === 'intake' && !M.alum && !st.ov) return 'Start coagulation first.';
    if (turnOn && u === 'dist' && !M.hypo && !st.ov) return 'Start disinfection first.';
    if (st.estop && turnOn) return 'Reset the emergency stop first.';
    const DEF: Partial<Record<UnitKey, string[]>> = { intake: ['SCR-101', 'P-101', 'P-102'], coag: ['DP-201', 'MX-201'], settle: ['FM-301', 'FM-302', 'FM-303', 'CL-1', 'CL-2', 'CL-3', 'SP-301'], dis: ['DP-501'], dist: ['HLP-01', 'HLP-02'] };
    const ALL: Partial<Record<UnitKey, string[]>> = {};
    EQ.forEach((e: Equip) => { if (e.type !== 'filter' && !e.seqOnly) (ALL[e.u] = ALL[e.u] || []).push(e.id); });
    const set = (ids: string[], v: boolean) => ids.forEach((i) => { if (!st.eq[i].loto) this.setEq(i, { on: v, man: true }); });
    if (u === 'filt') FILTERS.forEach((i) => { if (!st.eq[i].loto) this.setEq(i, { st: turnOn ? 'svc' : 'off' }); });
    else if (u === 'cw') this.setEq('V-12', { on: turnOn, sp: turnOn ? 65 : 0, man: true });
    else set((turnOn ? DEF[u] : ALL[u]) ?? [], turnOn);
    if (st.mode === 'auto') st.mode = 'manual';
    this.log(me, STG[u] + ' switched ' + (turnOn ? 'on' : 'off'));
    this.syncMode();
    return '';
  }
}

