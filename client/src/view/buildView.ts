// Turns server plant state + this tab's UI state into the values and handlers the pages render.
import { BW, EQ, EQB, FILTERS, LIMS, PEO, PREFS, ROLES_TXT, SEVDOT, SN, STATIC_ALARMS, STG, STG_ORDER, UB, UNITS, type Alarm, type Equip } from '../../../shared/catalog';
import { f1, fmtSp, hhmm, interlock, model, nz, pad, pumpFlow } from '../../../shared/model';
import { changePassword } from '../api';
import type { EqAction, Severity, StageKey, UnitKey, WoStatus } from '../../../shared/types';
import { historyOf, metricOf, record, SPAN } from './history';
import { moreVals } from './more';
import { PAGES, jump, type Ctx, type Page, type Pcf, type UiState } from './ui';

const VW = 1500, VH = 640, Y0 = -50;
const pcy = (v: number) => (((v - Y0) / VH) * 100).toFixed(3) + '%';
const pcx = (v: number, t: number) => ((v / t) * 100).toFixed(3) + '%';
const pink = '#B81E45', grey = '#6B6B6B', blue = '#1F4DEB', amber = '#8A5300';

type InputEv = { target: { value: string } };
type CheckEv = { target: { checked: boolean } };
type KeyEv = { key: string; preventDefault: () => void };

export function buildView(ctx: Ctx) {
  const { S, U, set, cmd, latest, user } = ctx;
  const st = { ...S, ...U };
  record(st);
  const M = model(st), E = st.eq, admin = user.role === 'admin', me = user.short;
  const net = M.cwin - M.out;

  // ===== navigation and commands
  const go = (page: Page, extra: Partial<UiState> = {}) => {
    set({ page, pend: null, pcf: null, hv: null, ...extra });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const exec = (id: string, action: EqAction, val?: number) => {
    set({ pend: null });
    void cmd({ type: 'eq', id, action, val }).then((r) => {
      set((u) => {
        const drafts = { ...u.drafts }, blocked = { ...u.blocked };
        if (r.ok) delete drafts[id];
        else blocked[id] = r.error ?? 'The command was refused.';
        return { drafts, blocked };
      });
    });
  };
  /** Check interlocks, then ask to confirm (if confirmations are on) before acting. */
  const request = (id: string, action: EqAction, val?: number, alwaysAsk = false) => {
    const { S: s } = latest();
    const msg = interlock(s, id, action);
    const b = { ...U.blocked };
    if (msg) { b[id] = msg; set({ blocked: b, pend: null }); return; }
    delete b[id];
    if (s.confirmOn || alwaysAsk) set({ pend: { id, action, val }, blocked: b });
    else { set({ blocked: b }); exec(id, action, val); }
  };
  const confirmPend = () => { const p = latest().U.pend; if (p) exec(p.id, p.action, p.val); };
  const toAuto = (id: string) => () => { void cmd({ type: 'eqAuto', id }); };
  const refusedPcf = (msg: string): Pcf => ({ title: 'Not allowed', impact: msg, btn: 'OK', btnCls: 'cw-primary sm', cls: 'cw-confirm red', go: () => set({ pcf: null }) });
  /** Run a plant-control command; show a refusal in the confirmation slot. */
  const pcCmd = (c: Parameters<typeof cmd>[0]) => { set({ pcf: null }); void cmd(c).then((r) => { if (!r.ok) set({ pcf: refusedPcf(r.error ?? 'The command was refused.') }); }); };

  // ===== plant drawing
  const pcls: Record<string, string> = {}, fc: Record<string, string> = {}, zt: Record<string, string> = {};
  EQ.forEach((e) => {
    const L = E[e.id], busy = !!st.busy[e.id];
    if (e.type === 'filter') {
      fc[e.k] = 'cw-fcell' + (L.st === 'bw' ? ' bw' : L.st === 'off' ? ' off' + (L.loto ? ' lock' : '') : ' svc' + (L.hl > 2.2 ? ' al' : ''));
      zt[e.k] = L.st === 'svc' ? L.hl.toFixed(2) + ' m' : L.st === 'bw' ? 'washing' : L.loto ? 'LOTO' : 'off';
      return;
    }
    pcls[e.k] = (e.cls || 'cw-pmp') + (L.on ? ' on' : e.type === 'clar' ? ' off' : '') + (busy ? ' busy' : '') + ((e.warn && !L.on) || e.k === 'V12' ? ' al' : '');
    if (e.type === 'vfd') zt[e.k] = L.on ? L.sp + ' %' : e.standby ? 'standby' : 'off';
    else if (e.type === 'dose') zt[e.k] = L.on ? fmtSp(e, L.sp) + ' mg/L' : 'off';
    else if (e.type === 'valve') zt[e.k] = L.on ? L.sp + ' % open' : 'closed';
    else zt[e.k] = L.on ? (e.type === 'clar' ? 'in service' : 'running') : e.type === 'clar' ? 'out' : 'off';
  });
  zt.BWP = 'BWP-401 · ' + (E['BWP-401'].on ? 'running' : 'ready');
  zt.AB = 'AB-401 · ' + (E['AB-401'].on ? 'running' : 'ready');
  zt.CWNET = Math.abs(net) < 0.05 ? 'Steady' : (net > 0 ? 'Filling +' : 'Drawing −') + Math.abs(net).toFixed(1) + ' ML/d';
  const flowCls = (q: number, cap: number) => (q <= 0.05 ? 'cw-pf off' : 'cw-pf' + (q / cap < 0.35 ? ' f1' : q / cap > 0.8 ? ' f3' : ''));
  const po: Record<string, string> = {}, pf: Record<string, string> = {};
  const setP = (k: string, q: number, cap = 45) => { po[k] = q > 0.05 ? '' : 'off'; pf[k] = flowCls(q, cap); };
  setP('raw', M.raw); setP('mix', M.raw); setP('set', M.clar); setP('fil', M.fil); setP('cwin', M.cwin);
  const perF = M.nF ? M.clar / M.nF : 0;
  FILTERS.forEach((f, i) => { setP('si' + (i + 1), E[f].st === 'svc' ? perF : 0, 12); setP('fo' + (i + 1), E[f].st === 'svc' && M.fil > 0 ? perF : 0, 12); });
  ['HLP-01', 'HLP-02', 'HLP-03'].forEach((id, i) => setP('h' + (i + 1), E[id].on ? pumpFlow(EQB[id], E[id].sp) : 0, 25));
  setP('hin', M.out); setP('hman', M.out); setP('hout', M.out); setP('out', M.out); setP('sl', M.sl, 1.2); setP('bw', M.bwing ? 1.5 : 0, 1.5); setP('rc', M.rc, 2);
  const tg = { raw: f1(M.raw) + ' ML/d', set: f1(M.clar) + ' ML/d', fil: f1(M.fil) + ' ML/d', out: f1(M.out) + ' ML/d', sl: M.sl ? '0.6 ML/d' : 'Idle', bw: M.bwing ? M.bwing + ' wash' : 'Idle', rc: M.rc ? 'Recycled 1.1 ML/d' : 'Recycle idle' };
  const f4 = E['F-404'], f4due = f4.st === 'svc' && f4.hl > 2.2;
  const uv: Record<string, string> = {}, uc: Record<string, string> = {}, uf: Record<string, string> = {};
  uv.intake = M.raw > 0 ? '44 NTU · ' + M.nRaw + ' of 3' : 'No intake'; uc.intake = M.raw > 0 ? pink : grey; uf.intake = M.raw > 0 ? '#E5395C' : '#C4C4C4';
  uv.coag = M.alum ? fmtSp(EQB['DP-201'], E['DP-201'].on ? E['DP-201'].sp : E['DP-202'].sp) + ' mg/L alum' : 'No coagulant'; uc.coag = M.alum ? grey : pink; uf.coag = M.alum ? 'transparent' : '#E5395C';
  uv.flocc = M.nFm + ' of 3 mixing'; uc.flocc = M.nFm ? grey : pink;
  uv.clar = M.nClar + ' of 3 · 1.5 NTU'; uc.clar = M.nClar ? grey : pink;
  uv.filt = M.bwing ? M.bwing + ' backwashing' : f4due ? 'F4 2.43 m · backwash due' : M.nF + ' of 6 in service'; uc.filt = M.bwing ? blue : f4due ? pink : grey; uf.filt = M.bwing ? blue : f4due ? '#E5395C' : 'transparent';
  uv.dis = M.hypo ? st.cl.toFixed(2) + ' mg/L free Cl' : 'No chlorine'; uc.dis = M.hypo ? grey : pink; uf.dis = M.hypo ? 'transparent' : '#E5395C';
  uv.cw = M.out > 0 ? (((st.level * 0.12) / M.out) * 24).toFixed(1) + ' h of supply' : 'Not supplying'; uc.cw = st.level < 30 ? pink : grey;
  uv.dist = M.nH + ' of 3 running'; uc.dist = M.nH ? grey : pink; uf.dist = M.nH ? 'transparent' : '#E5395C';
  const zu = st.zoom ? UB[st.zoom] : null;
  let z = { txn: '0%', txw: '0%', ty: '0%', s: '1' };
  if (zu) {
    const b = zu.zoom, cx = b[0] + b[2] / 2, cy = b[1] + b[3] / 2, s = Math.min((0.62 * VW) / b[2], (0.9 * VH) / b[3], 3.2);
    z = { s: s.toFixed(3), txw: ((0.33 - (s * cx) / VW) * 100).toFixed(2) + '%', txn: ((0.5 - (s * cx) / VW) * 100).toFixed(2) + '%', ty: ((0.5 - (s * (cy - Y0)) / VH) * 100).toFixed(2) + '%' };
  }
  const dm: Record<string, string> = { pipes: zu ? 'dimp' : '' }, zv: Record<string, string> = {};
  UNITS.forEach((u) => { dm[u.u] = zu && zu.u !== u.u ? 'dim' : ''; zv[u.u] = zu && zu.u === u.u ? 'show' : ''; });
  const units = UNITS.flatMap((u) => u.boxes.map((bx) => ({
    cls: 'cw-unit' + (zu ? ' hide' : ''), l: pcx(bx[0], VW), t: pcy(bx[1]), w: pcx(bx[2], VW), h: pcx(bx[3], VH), aria: 'Zoom into ' + u.name, tab: zu ? -1 : 0,
    pick: () => set({ zoom: u.u, item: null, pend: null }),
  })));
  const hots = EQ.filter((e) => e.hot).map((e) => {
    const show = !!zu && zu.u === e.u, sel = st.item === e.id, h = e.hot!;
    return {
      cls: 'cw-hot' + (show ? ' show' : '') + (sel && show ? ' sel' : ''), l: pcx(h[0], VW), t: pcy(h[1]), w: pcx(h[2], VW), h: pcx(h[3], VH), aria: e.id + ' ' + e.name, tab: show ? 0 : -1,
      pick: () => {
        set({ item: e.id, pend: null });
        setTimeout(() => document.getElementById('it-' + e.k)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 60);
      },
    };
  });

  // ===== shared equipment helpers
  const stateText = (e: Equip) => {
    const L = E[e.id];
    if (st.busy[e.id] && e.type !== 'filter') return 'Sending command…';
    if (L.loto) return 'Locked out';
    if (e.type === 'filter') return L.st === 'svc' ? 'In service · ' + L.hl.toFixed(2) + ' m' : L.st === 'bw' ? 'Backwashing · step ' + ((st.bw[e.id] || 0) + 1) + ' of 6' : 'Out of service';
    if (e.type === 'vfd') return L.on ? 'Running · ' + L.sp + ' % · ' + f1(pumpFlow(e, L.sp)) + ' ML/d' : e.standby ? 'Standby' : 'Stopped';
    if (e.type === 'dose') return L.on ? 'Dosing · ' + fmtSp(e, L.sp) + ' mg/L' : e.standby ? 'Standby' : 'Stopped';
    if (e.type === 'valve') return L.on ? L.sp + ' % open' : 'Closed';
    if (e.type === 'clar') return L.on ? 'In service' : 'Out of service';
    return L.on ? 'Running' : e.seqOnly ? 'Ready, runs during backwash' : 'Stopped';
  };
  const isOn = (e: Equip) => { const L = E[e.id]; return e.type === 'filter' ? L.st === 'svc' || L.st === 'bw' : !!L.on; };
  const problem = (e: Equip) => {
    const L = E[e.id];
    if (e.type === 'filter' && L.st === 'svc' && L.hl > 2.2) return 'Past its backwash point';
    if (e.warn && !L.on) return 'Vibration was high on its last run';
    if (e.id === 'V-12') return 'Slow to close (14 s)';
    return '';
  };
  const dotOf = (e: Equip) => {
    const L = E[e.id];
    if (st.busy[e.id] && e.type !== 'filter') return '#9DB0F2';
    if (L.loto) return '#1C1C1E';
    if (problem(e)) return '#E5395C';
    return isOn(e) ? blue : '#C4C4C4';
  };
  const actLabel = (e: Equip, a: EqAction, v?: number) => {
    switch (a) {
      case 'on': return e.type === 'valve' ? 'Open' : e.type === 'clar' ? 'Put in service' : 'Start';
      case 'off': return e.type === 'valve' ? 'Close' : e.type === 'clar' ? 'Take out' : 'Stop';
      case 'sp': return 'Set ' + fmtSp(e, v ?? 0);
      case 'bw': return 'Start backwash';
      case 'svcoff': return 'Take out';
      case 'svc': return 'Return to service';
      case 'lock': return 'Lock out';
      default: return 'Remove lock';
    }
  };
  const impact = (e: Equip, a: EqAction, v?: number) => {
    const L = E[e.id];
    if (a === 'off' && e.raw) return 'Stop ' + e.id + '? Raw water drops by ' + f1(pumpFlow(e, L.sp)) + ' ML/d.';
    if (a === 'off' && e.hlp) return 'Stop ' + e.id + '? Supply to town drops by ' + f1(pumpFlow(e, L.sp)) + ' ML/d.';
    if (a === 'off' && e.type === 'valve') return 'Close V-12? Filtered water stops entering the clearwell.';
    if (a === 'on' && e.id === 'HLP-03') return 'Start HLP-03? Its vibration check (WO-1190) is still open.';
    if (a === 'sp') {
      const u = e.type === 'vfd' ? ' %' : ' ' + e.unitS, what = e.type === 'vfd' ? 'speed' : e.type === 'dose' ? 'dose' : 'position';
      return 'Change ' + e.id + ' ' + what + ' from ' + fmtSp(e, L.sp) + u + ' to ' + fmtSp(e, v ?? 0) + u + '? ' + spEffect(e, L.sp, v ?? 0);
    }
    if (a === 'bw') return 'Backwash ' + e.name + ' now? It takes about 23 minutes and the other filters carry its flow.';
    if (a === 'svcoff') return 'Take ' + e.name + ' out of service? Its flow moves to the other filters.';
    if (a === 'lock') return 'Lock out ' + e.id + '? It stops now and cannot be started until the lock is removed. Fit your padlock at the isolator.';
    if (a === 'unlock') return 'Remove the lock on ' + e.id + '? Confirm all locks and tags are off and the area is clear.';
    return actLabel(e, a, v) + ' ' + e.id + '?';
  };
  /** What a setpoint change does downstream, in one line. */
  const kwAt = (e: Equip, sp: number) => (e.hlp ? 240 : 170) * Math.pow(sp / 100, 2.6);
  const spEffect = (e: Equip, a: number, b: number) => {
    if (e.type === 'vfd') return 'Flow ' + f1(pumpFlow(e, a)) + ' → ' + f1(pumpFlow(e, b)) + ' ML/d · power ' + Math.round(kwAt(e, a)) + ' → ' + Math.round(kwAt(e, b)) + ' kW.' + (E[e.id].man ? '' : ' The pump goes to Manual.');
    if (e.type === 'dose') { const k = e.alum ? 1.17 : 12.6; return 'Pump rate ' + Math.round(a * k) + ' → ' + Math.round(b * k) + ' L/h.'; }
    if (e.type === 'valve') return b <= 0 ? 'The valve closes and the clearwell stops filling.' : b < 40 ? 'Below 40 % the valve throttles the filtered water.' : 'Filtered water keeps flowing into the clearwell.';
    return '';
  };
  const red = (a: EqAction) => a === 'off' || a === 'svcoff' || a === 'lock';
  const MOTOR_A: Record<string, string> = { 'SCR-101': '7.2 A', 'BWP-401': '88 A', 'AB-401': '61 A' };
  const readsOf = (e: Equip): { l: string; v: string }[] => {
    const L = E[e.id];
    if (e.type === 'vfd') return [{ l: 'Flow', v: L.on ? f1(pumpFlow(e, L.sp)) + ' ML/d' : '0 ML/d' }, { l: 'Motor frequency', v: L.on ? (L.sp / 2).toFixed(1) + ' Hz' : '0 Hz' }, { l: 'Motor current', v: L.on ? Math.round((e.hlp ? 2.6 : 1.23) * L.sp) + ' A' : '0 A' }, { l: 'Run hours', v: e.hlp ? '26,310 h' : '18,420 h' }];
    if (e.type === 'dose') return [{ l: 'Pump rate', v: L.on ? Math.round(L.sp * (e.alum ? 1.17 : 12.6)) + ' L/h' : '0 L/h' }, { l: 'Chemical left', v: e.alum ? '6.1 days' : '18 days' }];
    if (e.type === 'valve') return [{ l: 'Position', v: L.on ? L.sp + ' % open' : 'Closed' }, { l: 'Flow through', v: f1(M.cwin) + ' ML/d' }];
    if (e.type === 'filter') return [{ l: 'Headloss', v: L.st === 'svc' ? L.hl.toFixed(2) + ' m' : '—' }, { l: 'Flow', v: L.st === 'svc' ? f1(perF) + ' ML/d' : '0 ML/d' }, { l: 'Backwash at', v: '2.20 m' }, { l: 'Water out', v: '0.11 NTU' }];
    if (e.type === 'clar') return [{ l: 'Flow', v: L.on && M.nClar ? f1(M.clar / M.nClar) + ' ML/d' : '0 ML/d' }, { l: 'Settled water', v: L.on ? '1.5 NTU' : '—' }];
    return [{ l: 'Motor current', v: L.on ? MOTOR_A[e.id] ?? '3.9 A' : '0 A' }, { l: 'Run today', v: L.on ? '14 h 31 min' : '—' }];
  };
  const setDraft = (id: string) => (ev: InputEv) => { const v = parseFloat(ev.target.value); set((u) => ({ drafts: { ...u.drafts, [id]: v } })); };
  /** Setpoint controls shared by the overview drawer and the equipment detail. */
  const spOf = (e: Equip, busy: boolean, label: string) => {
    const L = E[e.id], draft = st.drafts[e.id] != null ? st.drafts[e.id] : L.sp, lock = !!L.loto;
    return {
      hasSp: e.type === 'vfd' || e.type === 'dose' || e.type === 'valve', spLabel: label,
      spNow: e.sp != null ? fmtSp(e, L.sp) + ' ' + (e.type === 'vfd' ? '%' : e.unitS) : '',
      spDraft: e.sp != null ? fmtSp(e, draft) : '', spCol: draft !== L.sp ? blue : '#262626',
      min: e.min ?? 40, max: e.max ?? 100, step: e.step ?? 1, unitS: e.type === 'vfd' ? '% of full speed' : e.unitS ?? '',
      spDis: busy || st.estop || lock, spApplyDis: busy || draft === L.sp || st.estop || lock || !(draft >= (e.min ?? 40) && draft <= (e.max ?? 100)),
      spInput: setDraft(e.id), spApply: () => request(e.id, 'sp', draft, true), draft,
      spStep: (dir: number) => () => {
        const st_ = e.step ?? 1, base = Number.isFinite(draft) ? draft : L.sp, v = Math.round((base + dir * st_) / st_) * st_;
        set((u) => ({ drafts: { ...u.drafts, [e.id]: Math.max(e.min ?? 40, Math.min(e.max ?? 100, Number(v.toFixed(2)))) } }));
      },
      spReset: () => set((u) => { const d = { ...u.drafts }; delete d[e.id]; return { drafts: d }; }),
      spChanged: draft !== L.sp, spBad: !(draft >= (e.min ?? 40) && draft <= (e.max ?? 100)),
      spRange: (e.min ?? 40) + '–' + (e.max ?? 100) + (e.type === 'vfd' ? ' %' : ' ' + (e.unitS ?? '')),
      spEffect: draft !== L.sp ? spEffect(e, L.sp, draft) : '',
      spFrom: fmtSp(e, L.sp), spTo: fmtSp(e, draft),
    };
  };
  const confirmOf = (e: Equip) => {
    const pend = st.pend && st.pend.id === e.id ? st.pend : null;
    return {
      pend,
      cfText: pend ? impact(e, pend.action, pend.val) : '', cfBtn: pend ? actLabel(e, pend.action, pend.val) : '',
      cfCls: pend && red(pend.action) ? 'cw-confirm red' : 'cw-confirm', cfBtnCls: pend && red(pend.action) ? 'cw-danger sm' : 'cw-primary sm',
      cancel: () => set({ pend: null }), confirm: confirmPend,
    };
  };

  // ===== overview drawer items
  const unitEq = zu ? EQ.filter((e) => e.u === zu.u) : [];
  const items = unitEq.map((e) => {
    const L = E[e.id], sel = st.item === e.id, busy = !!st.busy[e.id], isF = e.type === 'filter', bwi = st.bw[e.id];
    const cf = confirmOf(e), sp = spOf(e, busy, e.type === 'vfd' ? 'Speed' : e.type === 'dose' ? 'Target dose' : 'Position');
    const fbtns: { label: string; cls: string; dis: boolean; go: () => void }[] = [];
    if (isF) {
      if (L.st === 'svc') {
        fbtns.push({ label: 'Backwash now', cls: 'cw-primary sm', dis: busy, go: () => request(e.id, 'bw') });
        fbtns.push({ label: 'Take out of service', cls: 'cw-ghost sm', dis: busy, go: () => request(e.id, 'svcoff') });
      }
      if (L.st === 'off') fbtns.push({ label: 'Return to service', cls: 'cw-primary sm', dis: !!L.loto, go: () => request(e.id, 'svc') });
    }
    const msg = st.blocked[e.id] || (L.loto ? 'Locked out by ' + L.loto.by + ' for ' + L.loto.wo + '.' : e.warn && !L.on ? e.warn : '');
    return {
      id: e.id, dom: 'it-' + e.k, name: e.name, status: stateText(e), dot: dotOf(e), sel, cls: 'cw-it' + (sel ? ' sel' : ''),
      pick: () => set({ item: sel ? null : e.id, pend: null }),
      hasSw: !isF, on: !!(L.on || (cf.pend && cf.pend.action === 'on')), swDis: busy || !!e.seqOnly || !!L.loto || (st.estop && !L.on), swCls: 'cw-sw lg' + (busy || cf.pend ? ' wait' : ''), swAria: (L.on ? 'Turn off ' : 'Turn on ') + e.id,
      toggle: () => { set({ item: e.id }); request(e.id, L.on ? 'off' : 'on'); },
      isFilter: isF, chip: L.st === 'svc' ? (L.hl > 2.2 ? 'Backwash due' : 'In service') : L.st === 'bw' ? 'Washing' : L.loto ? 'LOTO' : 'Out',
      chipCls: 'cw-chip ' + (L.st === 'svc' ? (L.hl > 2.2 ? 'cw-cp' : 'cw-cg') : L.st === 'bw' ? 'cw-cb' : L.loto ? 'cw-cd' : 'cw-cg'),
      hasMsg: !!msg, msg, msgCol: st.blocked[e.id] ? pink : L.loto ? '#4A4A4A' : pink,
      hasConfirm: !!cf.pend, ...cf, ...sp, spDraftNum: sp.draft,
      fbtns, bwOn: L.st === 'bw', bwText: L.st === 'bw' && bwi != null ? 'Step ' + (bwi + 1) + ' of 6 · ' + BW[bwi] : '', bwBars: BW.map((_x, i) => (bwi != null && i <= bwi ? blue : '#E4E4E4')),
      reads: readsOf(e).slice(0, 2), isManual: !!L.man, modeText: L.man ? 'Manual · a person is in control' : e.seqOnly ? 'Auto · runs with the backwash' : 'Auto · the PLC is in control',
      toAuto: toAuto(e.id),
    };
  });
  const sumTxt: Record<UnitKey, string> = {
    intake: M.nRaw + ' of 3 pumps · ' + f1(M.raw) + ' ML/d', coag: (M.alum ? 'Dosing alum' : 'No dosing') + ' · mixer ' + (E['MX-201'].on ? 'on' : 'off'),
    settle: M.nFm + ' of 3 flocculators · ' + M.nClar + ' of 3 clarifiers', filt: M.nF + ' of 6 filters in service · ' + f1(M.fil) + ' ML/d',
    dis: (M.hypo ? 'Dosing' : 'Not dosing') + ' · ' + st.cl.toFixed(2) + ' mg/L free chlorine', cw: Math.round(st.level) + ' % · ' + (st.level * 0.12).toFixed(1) + ' of 12.0 ML',
    dist: M.nH + ' of 3 pumps · ' + f1(M.out) + ' ML/d to town',
  };
  let drWarn = '';
  if (zu) {
    if (zu.u === 'intake' && M.raw > 0 && !M.alum) drWarn = 'Raw water is flowing with no coagulant.';
    if (zu.u === 'coag' && !M.alum) drWarn = 'No coagulant dosing.';
    if (zu.u === 'dis' && !M.hypo && M.out > 0) drWarn = 'Water is going to town without chlorine.';
    if (zu.u === 'cw' && st.level < 30) drWarn = 'The clearwell is low.';
    if (zu.u === 'dist' && !M.nH) drWarn = 'Nothing is going to town.';
  }
  const drFlow = (u: UnitKey) => f1(u === 'intake' || u === 'coag' ? M.raw : u === 'settle' ? M.clar : u === 'filt' || u === 'dis' ? M.fil : M.cwin) + ' ML/d through';
  const dr = zu
    ? { num: zu.num, name: zu.name, count: unitEq.length, summary: sumTxt[zu.u], hasWarn: !!drWarn, warn: drWarn, flow: zu.u === 'dist' ? 'Town ' + (M.out > 0 ? (3.6 + M.out / 41.8).toFixed(1) : '0') + ' bar' : drFlow(zu.u) }
    : { num: '', name: '', count: 0, summary: '', hasWarn: false, warn: '', flow: '' };

  // ===== alarms (computed + static)
  const dyn: Alarm[] = [];
  const add = (id: string, sev: Severity, title: string, stage: StageKey) => dyn.push({ id, sev, title, stage, when: hhmm(st.clock), open: true });
  if (st.estop) add('d-es', 'High', 'Emergency stop is active', 'intake');
  if (f4due) dyn.push({ id: 'a1', sev: 'High', title: 'Filter 4 is past its backwash point (2.43 m)', stage: 'filt', when: '13:35', open: true });
  if (M.raw > 0 && !M.alum) add('d-coag', 'High', 'Raw water is flowing with no coagulant', 'coag');
  if (M.out > 0 && !M.hypo) add('d-cl', 'High', 'Water is going to town without chlorine', 'dis');
  if (!M.nH && !st.estop) add('d-sup', 'High', 'Nothing is going to town', 'dist');
  if (st.level < 30) add('d-low', 'High', 'Clearwell is low (' + Math.round(st.level) + ' %)', 'cw');
  if (st.ov) add('d-ov', 'Medium', 'Interlock override is on', 'dist');
  const ALLA = dyn.concat(STATIC_ALARMS);
  const aOpen = (a: Alarm) => a.open && !st.acked[a.id];
  const openCount = ALLA.filter(aOpen).length;

  // ===== sensors
  const snv_ = SN.map((s) => {
    const L = st.sn[s.id], v = s.v(M, st), out = (s.hi != null && v > s.hi) || (s.lo != null && v < s.lo);
    const cal = L.due != null && L.due <= 7;
    const status = L.status === 'offline' ? 'off' : L.status === 'stale' ? 'late' : out ? 'out' : cal ? 'cal' : 'ok';
    return { s, L, v, out, status } as const;
  });
  const snAttn = snv_.filter((x) => x.status !== 'ok');

  // ===== work orders
  const wosAll = st.wos, meIni = user.id;
  const myOpen = wosAll.filter((w) => { const L = st.wo[w.id]; return L.who === meIni && L.status !== 'done'; }).length;
  const allOpenWo = wosAll.filter((w) => { const s = st.wo[w.id].status; return s === 'open' || s === 'progress'; }).length;

  // ===== attention list (overview)
  interface Att { dot: string; title: string; why: string; btn: string; btnCls: string; dis?: boolean; go: () => void }
  let att: Att[] = [];
  if (st.estop) att.push({ dot: '#E5395C', title: 'Emergency stop is active', why: 'Everything is stopped. Check the plant is safe, then reset.', btn: 'Go to plant control', btnCls: 'cw-primary sm', go: () => go('pc') });
  if (f4due) att.push({ dot: '#E5395C', title: 'Filter 4 needs a backwash', why: 'Headloss is 2.43 m, past the 2.20 m point. The auto backwash was held because Filter 3 is out.', btn: 'Backwash now', btnCls: 'cw-primary sm', dis: !!st.busy['F-404'], go: () => { set({ zoom: 'filt', item: 'F-404' }); request('F-404', 'bw'); } });
  if (M.bwing) { const bw = M.bwing; att.push({ dot: blue, title: bw + ' is backwashing', why: 'Step ' + ((st.bw[bw] || 0) + 1) + ' of 6 · ' + BW[st.bw[bw] || 0] + '. It returns to service by itself.', btn: 'Watch it', btnCls: 'cw-ghost sm', go: () => set({ zoom: 'filt', item: bw }) }); }
  if (M.raw > 0 && !M.alum) att.push({ dot: '#E5395C', title: 'No coagulant is being dosed', why: 'Raw water is flowing without alum. Settled water will turn cloudy.', btn: 'Start DP-201', btnCls: 'cw-primary sm', go: () => { set({ zoom: 'coag', item: 'DP-201' }); request('DP-201', 'on'); } });
  if (!M.nH && !st.estop) att.push({ dot: '#E5395C', title: 'Nothing is going to town', why: 'All high-lift pumps are stopped.', btn: 'Start HLP-01', btnCls: 'cw-primary sm', go: () => { set({ zoom: 'dist', item: 'HLP-01' }); request('HLP-01', 'on'); } });
  if (st.level < 30) att.push({ dot: '#E5395C', title: 'Clearwell is getting low', why: Math.round(st.level) + ' % left. Pumps trip at 20 %.', btn: 'Show clearwell', btnCls: 'cw-ghost sm', go: () => set({ zoom: 'cw', item: null }) });
  if (!st.ordered.alum) att.push({ dot: '#E8A33B', title: 'Alum stock is low', why: '6.1 days left at today’s higher dose. Minimum cover is 7 days.', btn: 'Reorder alum', btnCls: 'cw-ghost sm', go: () => { void cmd({ type: 'order', k: 'alum' }); } });
  else att.push({ dot: '#C4C4C4', title: 'Alum is on order', why: 'Arrives Monday. 6.1 days left in the tank.', btn: 'Ordered', btnCls: 'cw-ghost sm', dis: true, go: () => {} });
  if (st.wo['WO-1190'].status !== 'done') att.push({ dot: '#E8A33B', title: 'High-lift pump 3 is held for a vibration check', why: 'Only 2 of 3 town pumps are available until WO-1190 is done.', btn: 'Open WO-1190', btnCls: 'cw-ghost sm', go: () => go('wo', { woSel: 'WO-1190', woTab: 'open' }) });
  const quiet = snAttn.filter((x) => x.status === 'off' || x.status === 'late');
  if (quiet.length) att.push({ dot: '#E8A33B', title: quiet.length + ' sensors are not reporting properly', why: 'The sludge lagoon sensor has a flat battery and the Hill Road pressure logger is late.', btn: 'See sensors', btnCls: 'cw-ghost sm', go: () => go('sn', { snStage: 'attn' }) });
  att = att.slice(0, 6).map((a) => ({ ...a, dis: !!a.dis }));
  const urgent = att.filter((a) => a.dot === '#E5395C').length;
  const ovStatus = st.estop ? 'Emergency stop: the plant is stopped' : urgent ? 'Running, but ' + urgent + (urgent === 1 ? ' thing needs' : ' things need') + ' you now' : M.out > 0 ? 'Running normally' : 'Production stopped';

  // ===== equipment page
  /** The graph in a machine's panel: its main value over the last 30 minutes. */
  const chartOf = (e: Equip) => {
    const W = 400, H = 120, m = metricOf(e), pts = historyOf(e, st);
    const L = E[e.id], t0 = st.clock - SPAN;
    // Fit the scale to the data and the setpoint, so small changes are visible.
    const ref = e.type === 'filter' ? 2.2 : e.type === 'vfd' || e.type === 'dose' || e.type === 'valve' ? (L.on ? L.sp : null) : null;
    const vals = [...pts.map((p) => p.v), ...(ref != null ? [ref] : [])];
    const vMin = Math.min(...vals), vMax = Math.max(...vals), pad = Math.max((vMax - vMin) * 0.25, m.max * 0.05);
    const bot = Math.max(0, vMin - pad), top = Math.min(Math.max(m.max, vMax), vMax + pad) || 1;
    const x = (t: number) => ((t - t0) / SPAN) * W, y = (v: number) => H - ((v - bot) / (top - bot || 1)) * H;
    const line = pts.map((p, i) => (i ? 'L' : 'M') + x(p.t).toFixed(1) + ' ' + y(p.v).toFixed(1)).join('');
    const spLine = e.type === 'vfd' || e.type === 'dose' || e.type === 'valve' ? (L.on ? y(L.sp) : null) : e.type === 'filter' ? y(2.2) : null;
    const dp = e.type === 'filter' ? 2 : m.unit === 'kW' || e.type === 'dose' ? 1 : 1;
    const nowV = pts.length ? pts[pts.length - 1].v : 0;
    return {
      W, H, label: m.label, unit: m.unit, now: nowV.toFixed(dp),
      line, area: line ? line + `L${W} ${H}L${x(pts[0].t).toFixed(1)} ${H}Z` : '',
      spY: spLine, spLabel: e.type === 'filter' ? 'Backwash 2.20 m' : 'Setpoint',
      grid: [0.25, 0.5, 0.75].map((f) => (H * f).toFixed(1)), top: (Math.round(top * 10) / 10).toString(), bot: (Math.round(bot * 10) / 10).toString(),
      ticks: [0, 10, 20, 30].map((mAgo) => ({ x: x(st.clock - mAgo * 60), label: mAgo ? hhmm(st.clock - mAgo * 60) : 'Now' })),
      pts: pts.map((p) => ({ x: x(p.t), y: y(p.v), t: hhmm(p.t), v: p.v.toFixed(dp) })),
    };
  };

  // equipment detail
  const se = EQB[st.eqSel] ?? EQ[0];
  const eqd = (() => {
    const SL = E[se.id], sbusy = !!st.busy[se.id], isF2 = se.type === 'filter', sbwi = st.bw[se.id];
    const onLbl = se.type === 'valve' ? 'Open' : se.type === 'clar' || isF2 ? 'In service' : 'Running';
    const offLbl = se.type === 'valve' ? 'Closed' : se.type === 'clar' || isF2 ? 'Out of service' : 'Stopped';
    const running = isOn(se), frozen = sbusy || !!SL.loto || !!se.seqOnly || (isF2 && SL.st === 'bw');
    const btns = [
      { label: running ? onLbl : se.type === 'valve' ? 'Open' : isF2 || se.type === 'clar' ? 'Put in service' : 'Start', on: running, cls: 'cw-bigb' + (running ? ' cur' : ''), dis: running || frozen, go: () => request(se.id, isF2 ? 'svc' : 'on') },
      { label: !running ? offLbl : se.type === 'valve' ? 'Close' : isF2 || se.type === 'clar' ? 'Take out' : 'Stop', on: !running, cls: 'cw-bigb off' + (!running ? ' cur' : ''), dis: !running || frozen, go: () => request(se.id, isF2 ? 'svcoff' : 'off') },
    ];
    const lg = st.log.filter((l) => l[3] === se.id).slice(0, 4).map((l) => ({ t: hhmm(l[0]), by: l[1], text: l[2] }));
    const sprob = problem(se), cf = confirmOf(se), sp = spOf(se, sbusy, se.type === 'vfd' ? 'Speed' : se.type === 'dose' ? 'Target dose' : 'How far open');
    return {
      has: true, id: se.id, stage: STG[se.u], name: se.name, dot: dotOf(se), state: stateText(se),
      hasNote: !!(sprob || SL.loto || (se.warn && !SL.on) || se.seqOnly),
      note: SL.loto ? 'Locked out by ' + SL.loto.by + ' for ' + SL.loto.wo + ' (' + SL.loto.why + ').' : se.warn && !SL.on ? se.warn : se.seqOnly ? 'This runs by itself during a filter backwash. You do not need to start it.' : sprob + '.',
      noteBg: SL.loto || se.seqOnly ? '#F4F4F4' : '#FDF1F4', noteFg: SL.loto || se.seqOnly ? '#4A4A4A' : '#8F1736',
      btns, hasExtra: isF2 && SL.st === 'svc', extraLabel: 'Backwash now', extraDis: sbusy, extraGo: () => request(se.id, 'bw'),
      hasMsg: !!st.blocked[se.id], msg: st.blocked[se.id] || '',
      hasCf: !!cf.pend, ...cf,
      busy: sbusy && !isF2, hasBw: SL.st === 'bw', bwBars: BW.map((_x, i) => (sbwi != null && i <= sbwi ? blue : '#E4E4E4')), bwText: SL.st === 'bw' && sbwi != null ? 'Step ' + (sbwi + 1) + ' of 6 · ' + BW[sbwi] : '',
      ...sp, spNum: sp.draft,
      reads: readsOf(se), isManual: !!SL.man, modeText: SL.man ? 'Manual: a person is in control' : 'Auto: the PLC is in control', toAuto: toAuto(se.id),
      lotoLabel: SL.loto ? 'Remove lockout' : 'Lock out for maintenance', lotoDis: sbusy || !!se.seqOnly || (!!SL.loto && SL.loto.by !== me && !admin),
      lotoGo: () => request(se.id, SL.loto ? 'unlock' : 'lock'),
      newWo: () => {
        void cmd({ type: 'woNew', eqId: se.id }).then((r) => {
          if (!r.ok) { set({ err: r.error ?? 'Could not raise a work order.' }); return; }
          const id = String(r.result);
          go('wo', { woSel: id, woTab: 'open', woToast: { id, text: id + ' created for ' + se.id + '.' } });
        });
      },
      log: lg, noLog: !lg.length,
      chart: chartOf(se),
      events: (st.mcTab === 'plant' ? st.log : st.log.filter((l) => l[3] === se.id)).slice(0, 8).map((l) => ({
        t: hhmm(l[0]), by: l[1], text: l[2], plc: l[1] === 'PLC', mine: l[3] === se.id,
      })),
      evTab: st.mcTab, evTabs: ([['machine', 'This machine'], ['plant', 'Whole plant']] as const).map(([k, label]) => ({ k, label, on: st.mcTab === k, pick: () => set({ mcTab: k }) })),
      act: (() => {
        const b = running ? btns[1] : btns[0];
        return { label: b.label, danger: running, dis: frozen, go: b.go, state: stateText(se), dot: dotOf(se) };
      })(),
      mode: SL.man ? 'Manual' : 'Auto',
    };
  })();

  // ===== sensors page
  const SN_STAGES: [string, string][] = [['attn', 'Needs attention'], ['all', 'All'], ...STG_ORDER.map((u): [string, string] => [u, STG[u]])];
  /** Most urgent first, so the list can be headed by what is wrong. */
  const SN_RANK = { out: 0, off: 1, late: 2, cal: 3, ok: 4 } as const;
  const snWorst = [...snAttn].sort((a, b) => SN_RANK[a.status] - SN_RANK[b.status]);
  const snFilter = (k: string) => (k === 'attn' ? snWorst : k === 'all' ? snv_ : snv_.filter((x) => x.s.u === k || (k === 'dist' && x.s.u === 'site')));
  const pillOf = { ok: ['OK', 'cw-chip cw-cg'], out: ['Outside limit', 'cw-chip cw-cp'], cal: ['Calibrate soon', 'cw-chip cw-ca'], late: ['Reporting late', 'cw-chip cw-ca'], off: ['Not reporting', 'cw-chip cw-cp'] } as const;
  const dotS = { ok: blue, out: '#E5395C', cal: '#E8A33B', late: '#E8A33B', off: '#E5395C' } as const;
  const snStages = SN_STAGES.map((s) => {
    const l = snFilter(s[0]), on = st.snStage === s[0];
    return {
      label: s[1], on, count: l.length, cls: 'cw-pill' + (on ? ' on' : ''), cCls: 'c' + (s[0] === 'attn' ? (l.length ? ' warn' : '') : s[0] === 'all' ? '' : ' hide'),
      pick: () => set((u) => ({ snStage: s[0], snSel: l.length ? l[0].s.id : u.snSel, calOpen: false, snToast: null })),
    };
  });
  type SnX = (typeof snv_)[number];
  /** The last 2 hours in 24 steps; null where nothing arrived. The last step is the live reading. */
  const snTrace = ({ s, L, v }: SnX) => ({
    id: s.id, lo: s.lo, hi: s.hi, dp: s.dp, unit: s.unit,
    pts: Array.from({ length: 24 }, (_, i) => {
      if (L.status === 'offline' || (L.status === 'stale' && (i === 9 || i === 16 || i > 20))) return null;
      if (i === 23) return v;
      return Math.max(0, s.id === 'AT-101' ? 9 + 35 * Math.min(1, i / 14) + nz(i, 3) * 1.5 : v * (0.97 + (0.03 * i) / 23) + nz(i, s.id.length) * Math.min(s.max * 0.015, v * 0.03));
    }),
  });
  const snWhy = ({ s, L, v, status }: SnX) =>
    status === 'out' ? (s.hi != null && v > s.hi ? 'Above ' + s.hi : 'Below ' + s.lo) : status === 'cal' ? (L.due! <= 0 ? 'Calibrate today' : 'Calibrate in ' + L.due + (L.due === 1 ? ' day' : ' days')) : pillOf[status][0];
  const snRow = (x: SnX) => {
    const on = st.snSel === x.s.id;
    return {
      id: x.s.id, name: x.s.name, where: x.s.id + ' · ' + STG[x.s.u], dot: dotS[x.status], val: x.v.toFixed(x.s.dp), unit: x.s.unit, trace: snTrace(x),
      valCol: x.out ? pink : x.status === 'off' ? grey : '#1C1C1E', ok: x.status === 'ok', why: snWhy(x), whyCls: pillOf[x.status][1], on,
      pick: () => { set({ snSel: x.s.id, calOpen: false, snToast: null, techOpen: false }); jump('sdetail'); },
    };
  };
  const snList = snFilter(st.snStage);
  const snGroups: { name: string; rows: ReturnType<typeof snRow>[] }[] = [];
  snList.forEach((x) => {
    const name = st.snStage === 'attn' ? pillOf[x.status][0] : STG[x.s.u];
    let g = snGroups.find((q) => q.name === name);
    if (!g) snGroups.push((g = { name, rows: [] }));
    g.rows.push(snRow(x));
  });
  const nOk = snv_.filter((x) => x.L.status === 'online').length;
  const snv = {
    sub: nOk + ' of ' + SN.length + ' sensors reporting. ' + (snAttn.length ? snAttn.length + ' need a look.' : 'All fine.'), stages: snStages, groups: snGroups, none: !snList.length,
  };
  const sx = snv_.find((x) => x.s.id === st.snSel) ?? snv_[0];
  const snd = (() => {
    const s0 = sx.s, SL2 = sx.L;
    const limTxt = s0.hi != null && s0.lo != null ? 'Should stay between ' + s0.lo + ' and ' + s0.hi + ' ' + s0.unit : s0.hi != null ? 'Alarm above ' + s0.hi + ' ' + s0.unit : s0.lo != null ? 'Alarm below ' + s0.lo + ' ' + s0.unit : 'No alarm limit set';
    const sentence = sx.status === 'off' ? 'No reading for ' + SL2.seen.replace(' ago', '') + '. The battery is flat, so this value is old.'
      : sx.status === 'late' ? 'Readings are arriving late (last ' + SL2.seen + '). The radio signal at this site is weak.'
      : sx.out ? 'This is outside its limit. ' + limTxt + '.'
      : limTxt + '. ' + (sx.status === 'cal' ? 'Calibration is due ' + (SL2.due === 0 ? 'today' : 'in ' + SL2.due + ' days') + '.' : 'Reading looks normal.');
    const C = st.cal, ref = parseFloat(C.ref), fd = parseFloat(C.found), lf = parseFloat(C.left);
    const have = !isNaN(ref) && !isNaN(fd) && !isNaN(lf) && ref !== 0;
    const eF = have ? ((fd - ref) / ref) * 100 : 0, eL = have ? ((lf - ref) / ref) * 100 : 0, tolBad = have && Math.abs(eL) > 2;
    const setC = (k: 'ref' | 'found' | 'left') => (ev: InputEv) => set((u) => ({ cal: { ...u.cal, [k]: ev.target.value } }));
    const snBusy = st.snBusy && st.snBusy.id === s0.id ? st.snBusy : null;
    const snAct = (busyText: string, type: 'snPing' | 'snRestart') => {
      set({ snBusy: { id: s0.id, text: busyText }, snToast: null });
      void cmd({ type, id: s0.id }).then((r) => {
        const [text, bad] = r.ok ? (r.result as [string, boolean]) : [r.error ?? 'No answer.', true];
        set({ snBusy: null, snToast: { id: s0.id, text, bad } });
      });
    };
    const toast = st.snToast;
    return {
      has: true, id: s0.id, stage: STG[s0.u], name: s0.name, pill: snWhy(sx), pillCls: pillOf[sx.status][1], calDue: sx.L.due != null && sx.L.due <= 7, val: sx.v.toFixed(s0.dp), unit: s0.unit,
      valCol: sx.out ? pink : sx.status === 'off' ? '#9A9A9A' : '#262626', sentence, trace: snTrace(sx), sparkAria: s0.name + ' over the last 2 hours',
      hasToast: !!(toast && toast.id === s0.id) && !snBusy, toast: toast ? toast.text : '', toastBg: toast?.bad ? '#FDF1F4' : '#EEF8F1', toastFg: toast?.bad ? '#8F1736' : '#17642F',
      busy: !!snBusy, busyText: snBusy ? snBusy.text : '', actDis: !!snBusy,
      ping: () => snAct('Asking ' + s0.id + ' for a reading…', 'snPing'),
      restart: () => snAct('Restarting ' + s0.id + '…', 'snRestart'),
      canCal: s0.due != null, calBtnDis: st.calOpen || !!snBusy || SL2.status === 'offline', calOpen: st.calOpen,
      openCal: () => set({ calOpen: true, snToast: null, cal: { ref: '', found: '', left: '' } }), closeCal: () => set({ calOpen: false }),
      setRef: setC('ref'), setFound: setC('found'), setLeft: setC('left'),
      refHint: s0.unit === 'NTU' ? (sx.v > 5 ? '40.0' : '0.50') : s0.unit === 'mg/L' ? '0.80' : s0.unit === 'pH' ? '7.00' : sx.v.toFixed(s0.dp),
      leftCls: tolBad ? 'cw-in bad' : 'cw-in',
      calMsg: !have ? 'Enter the standard and both readings. After adjusting it must be within ±2 %.' : 'Before: ' + (eF >= 0 ? '+' : '') + eF.toFixed(1) + ' %. After: ' + (eL >= 0 ? '+' : '') + eL.toFixed(1) + ' %. ' + (tolBad ? 'Still more than 2 % out. Adjust again before saving.' : 'Good.'),
      calMsgCol: tolBad ? pink : have ? '#17642F' : grey, calSaveDis: !have || tolBad,
      saveCal: () => { set({ calOpen: false, snToast: { id: s0.id, text: 'Calibration saved. Next one due in 30 days.' } }); void cmd({ type: 'snCal', id: s0.id }); },
      facts: [
        { l: 'Last reading', v: SL2.seen, col: SL2.status === 'online' ? '#1C1C1E' : pink },
        { l: 'Calibration', v: s0.due == null ? 'Not scheduled' : (SL2.due ?? 0) <= 0 ? 'Due today' : 'In ' + SL2.due + ' days', col: SL2.due != null && SL2.due <= 7 ? amber : '#1C1C1E' },
        { l: 'Power', v: s0.battery ? 'Battery ' + s0.battery : 'Mains', col: s0.battery === '0 %' ? pink : '#1C1C1E' },
      ],
      techOpen: st.techOpen, techLabel: st.techOpen ? 'Hide technical details' : 'Show technical details', toggleTech: () => set((u) => ({ techOpen: !u.techOpen })),
      tech: [
        { l: 'Type', v: s0.model }, { l: 'Connected through', v: s0.via },
        { l: 'Firmware', v: (SL2.fw || '—') + (SL2.fwNew ? ' · ' + SL2.fwNew + ' available' : '') },
        { l: 'Signal', v: s0.via.includes('LoRa') ? (s0.stale ? '−112 dBm, weak' : '−84 dBm') : 'Wired' },
      ],
    };
  })();

  // ===== alarms page
  const alRows = ALLA.filter((a) => (st.alTab === 'open' ? aOpen(a) : !aOpen(a))).map((a) => {
    const o = aOpen(a);
    return {
      title: a.title, sev: a.sev === 'High' ? 'High priority' : a.sev, dot: SEVDOT[a.sev], where: STG[a.stage], when: a.when, isOpen: o, isAck: !o,
      ackBy: st.acked[a.id] ? 'Acknowledged by ' + st.acked[a.id] : a.by || '',
      show: () => go('ov', { zoom: a.stage === 'site' ? null : a.stage, item: null }),
      ack: () => { void cmd({ type: 'ack', id: a.id }); },
    };
  });
  const alv = {
    sub: openCount + ' open. Acknowledge an alarm to show you are on it.',
    tabs: ([['open', 'Open', openCount], ['ack', 'Acknowledged', ALLA.length - openCount]] as const).map((t) => ({ label: t[1], count: t[2], on: st.alTab === t[0], cls: 'cw-segb' + (st.alTab === t[0] ? ' on' : ''), pick: () => set({ alTab: t[0] }) })),
    rows: alRows, none: !alRows.length, empty: st.alTab === 'open' ? 'No open alarms. Every stage is inside its limits.' : 'Nothing acknowledged yet.',
  };

  // ===== work orders page
  const inTab = (id: string, t: UiState['woTab']) => {
    const L = st.wo[id];
    if (t === 'mine') return L.who === meIni && L.status !== 'done';
    if (t === 'open') return L.status === 'open' || L.status === 'progress';
    if (t === 'waiting') return L.status === 'waiting';
    return L.status === 'done';
  };
  const STL: Record<WoStatus, string> = { open: 'Not started', progress: 'In progress', waiting: 'Waiting for parts', done: 'Done' };
  const SDOT: Record<WoStatus, string> = { open: '#C4C4C4', progress: blue, waiting: '#E8A33B', done: '#17803D' };
  const PDOT = { High: '#E5395C', Medium: '#8A8A8A', Low: '#D4D4D4' };
  const woTabs = ([['mine', 'Mine'], ['open', 'Open'], ['waiting', 'Waiting'], ['done', 'Done']] as const).map((t) => {
    const on = st.woTab === t[0], l = wosAll.filter((w) => inTab(w.id, t[0]));
    return { label: t[1], count: l.length, on, cls: 'cw-pill' + (on ? ' on' : ''), cCls: 'c', pick: () => set((u) => ({ woTab: t[0], woSel: l.length ? l[0].id : u.woSel, woToast: null })) };
  });
  const rank = { High: 0, Medium: 1, Low: 2 };
  const woRows = wosAll.filter((w) => inTab(w.id, st.woTab)).sort((a, b) => rank[a.pri] - rank[b.pri]).map((w) => {
    const L = st.wo[w.id], p = PEO[L.who], on = st.woSel === w.id;
    return {
      id: w.id, title: w.title, statusLabel: STL[L.status], due: L.status === 'done' ? 'closed' : w.due, pri: w.pri, pdot: PDOT[w.pri], ini: p[0], who: p[1], avBg: p[2], avFg: p[3], on, cls: 'cw-row' + (on ? ' on' : ''),
      pick: () => { set({ woSel: w.id, woToast: null, note: '' }); jump('wdetail'); },
    };
  });
  const ww = wosAll.find((w) => w.id === st.woSel) ?? wosAll[0];
  const wod = (() => {
    const WL = st.wo[ww.id], working = WL.status === 'progress', wDone = WL.status === 'done';
    const isoAll = ww.iso.length === 0 || ww.iso.every((_x, i) => WL.iso[i]);
    const iso = ww.iso.map((x, i) => {
      const on = !!WL.iso[i];
      return { text: x[0], who: on ? 'Done · ' + WL.iso[i] : x[1], on, dis: !working, toggle: () => { void cmd({ type: 'woIso', id: ww.id, i }); } };
    });
    let sd = 0;
    const steps = ww.steps.map((x, i) => {
      const on = !!WL.done[i];
      if (on) sd++;
      return { text: x, on, dis: !working || (ww.iso.length > 0 && !isoAll && !on), cls: 'cw-check' + (on ? ' done' : ''), toggle: () => { void cmd({ type: 'woStep', id: ww.id, i }); } };
    });
    let filled = 0, outOf = 0;
    const reads = ww.reads.map((r, i) => {
      const key = ww.id + ':' + i, raw = st.woVals[key] ?? WL.vals[i] ?? '', v = parseFloat(raw), has = raw !== '' && !isNaN(v);
      if (has) filled++;
      const lo = r[2], hi = r[3], bad = has && ((lo != null && v < lo) || (hi != null && v > hi));
      if (bad) outOf++;
      const lim = lo != null && hi != null ? lo + '–' + hi + ' ' + r[1] : hi != null ? 'Limit ' + hi + ' ' + r[1] : lo != null ? 'At least ' + lo + ' ' + r[1] : '';
      return {
        label: r[0], unit: r[1], val: raw, dis: !working, cls: 'cw-in' + (bad ? ' bad' : ''), msg: bad ? 'Outside the limit (' + lim + '). A follow-up job will be raised.' : lim, msgCol: bad ? pink : grey,
        set: (ev: InputEv) => { const value = ev.target.value; set((u) => ({ woVals: { ...u.woVals, [key]: value } })); void cmd({ type: 'woVal', id: ww.id, i, value }); },
      };
    });
    const leftS = ww.steps.length - sd, leftR = ww.reads.length - filled, canDone = working && !leftS && !leftR && isoAll;
    const bits: string[] = [];
    if (working && !canDone) { if (!isoAll) bits.push('make it safe'); if (leftS) bits.push(leftS + (leftS === 1 ? ' step' : ' steps')); if (leftR) bits.push(leftR + (leftR === 1 ? ' reading' : ' readings')); }
    const woAct = (action: 'start' | 'finish' | 'pause' | 'parts' | 'reopen', toast?: string) => () => {
      void cmd({ type: 'woStatus', id: ww.id, action }).then((r) => set({ woToast: r.ok ? (toast ? { id: ww.id, text: toast } : null) : { id: ww.id, text: r.error ?? 'Refused.' } }));
    };
    const acts: { label: string; cls: string; dis: boolean; go: () => void }[] = [];
    if (WL.status === 'open') acts.push({ label: 'Start work', cls: 'cw-primary sm', dis: false, go: woAct('start', 'Started. Tick things off as you go.') });
    if (working) {
      acts.push({ label: outOf ? 'Finish and raise follow-up' : 'Finish job', cls: 'cw-primary sm', dis: !canDone, go: woAct('finish', 'Job finished and signed off.') });
      acts.push({ label: 'Pause', cls: 'cw-ghost sm', dis: false, go: woAct('pause') });
    }
    if (WL.status === 'waiting') acts.push({ label: 'Parts arrived', cls: 'cw-primary sm', dis: false, go: woAct('parts') });
    if (wDone) acts.push({ label: 'Reopen', cls: 'cw-ghost sm', dis: false, go: woAct('reopen') });
    const addNote = () => {
      const t = latest().U.note.trim();
      if (!t) return;
      set({ note: '' });
      void cmd({ type: 'woNote', id: ww.id, text: t });
    };
    return {
      has: true, id: ww.id, type: ww.type, asset: ww.asset, title: ww.title, statusLabel: STL[WL.status], sdot: SDOT[WL.status], who: PEO[WL.who][1], due: ww.due, desc: ww.desc, acts,
      hasToast: !!(st.woToast && st.woToast.id === ww.id), toast: st.woToast ? st.woToast.text : '', hasBlock: bits.length > 0, block: 'Left to do: ' + bits.join(', ') + '.',
      hasIso: ww.iso.length > 0, iso, isoProg: Object.keys(WL.iso).length + ' of ' + ww.iso.length, stepsTitle: (ww.iso.length ? '2' : '1') + ' · Do the work', steps, stepProg: sd + ' of ' + ww.steps.length,
      hasReads: ww.reads.length > 0, readsTitle: (ww.iso.length ? '3' : '2') + ' · Record readings', reads, readNote: working ? 'Saved as you type' : wDone ? 'Recorded' : 'Start work to fill these in',
      notes: WL.notes.map((n) => ({ t: n[0], by: n[1], text: n[2] })), noteDraft: st.note, setNote: (ev: InputEv) => set({ note: ev.target.value }), noteDis: !st.note.trim(),
      addNote, noteKey: (ev: KeyEv) => { if (ev.key === 'Enter') addNote(); },
    };
  })();
  const wov = { sub: (admin ? allOpenWo + ' open on site.' : myOpen + ' assigned to you.') + ' Make it safe, do the steps, record readings, finish.', tabs: woTabs, rows: woRows, none: !woRows.length };

  // ===== plant control
  const stgDefs: [UnitKey, string, boolean, string][] = [['intake', 'Intake', M.nRaw > 0, f1(M.raw) + ' ML/d'], ['coag', 'Coagulation', M.alum, M.alum ? 'Dosing' : 'Off'], ['settle', 'Settling', M.nClar > 0, M.nClar + ' clarifiers'], ['filt', 'Filtration', M.nF > 0, M.nF + ' of 6 filters'], ['dis', 'Disinfection', M.hypo, M.hypo ? st.cl.toFixed(2) + ' mg/L' : 'Off'], ['cw', 'Clearwell', M.vOpen, Math.round(st.level) + ' %'], ['dist', 'Pumping', M.nH > 0, f1(M.out) + ' ML/d']];
  const stg = stgDefs.map((g) => ({
    name: g[1], on: g[2], text: g[3], col: g[2] ? grey : pink,
    toggle: () => {
      if (!admin) return;
      const turnOn = !g[2];
      const run = () => pcCmd({ type: 'stage', u: g[0], on: turnOn });
      if (st.confirmOn) set({ pcf: { title: (turnOn ? 'Switch on ' : 'Switch off ') + g[1] + '?', impact: turnOn ? 'Starts the duty machines for this stage.' : 'Stops every machine in this stage.', btn: turnOn ? 'Switch on' : 'Switch off', btnCls: turnOn ? 'cw-primary sm' : 'cw-danger sm', cls: turnOn ? 'cw-confirm' : 'cw-confirm red', go: run } });
      else run();
    },
  }));
  const pmodes = ([['auto', 'Auto'], ['manual', 'Manual']] as const).map((m) => {
    const on = st.mode === m[0];
    return { label: m[1], on, cls: 'cw-segb' + (on ? ' on' : ''), dis: !admin || st.estop || !!st.seq || st.mode === 'stopped', pick: () => { if (!on) pcCmd({ type: 'mode', mode: m[0] }); } };
  });
  const anyMan = EQ.some((x) => E[x.id].man);
  const tgt = st.tgt ?? st.tgtSet, tgtDiff = Math.abs(tgt - st.tgtSet) > 0.01, ovLeft = st.ov ? Math.max(0, st.ov.until - st.clock) : 0;
  const seqSteps = st.seq ? st.seq.steps.map((s, i) => { const done = i < st.seq!.i, now = i === st.seq!.i; return { n: pad(i + 1), text: s, bg: now ? blue : done ? '#E6ECFE' : '#FFFFFF', fg: now ? '#FFFFFF' : done ? blue : '#4A4A4A' }; }) : [];
  const pcf = st.pcf;
  const doEstop = () => { set({ holding: false, pcf: null, pend: null }); void cmd({ type: 'estop' }); };
  const holdStart = () => {
    if (st.estop) return;
    ctx.hold.fired = false;
    set({ holding: true });
    ctx.hold.timer = window.setTimeout(() => { ctx.hold.timer = null; ctx.hold.fired = true; doEstop(); }, 1500);
  };
  const holdEnd = () => {
    if (ctx.hold.timer != null) { clearTimeout(ctx.hold.timer); ctx.hold.timer = null; }
    if (latest().U.holding) set({ holding: false });
  };

  // ===== settings
  const setAcct = (k: 'cur' | 'next' | 'again') => (ev: InputEv) => { const value = ev.target.value; set((u) => ({ acct: { ...u.acct, [k]: value }, acctMsg: null })); };
  const acctBad = (st.acct.next.length > 0 && st.acct.next.length < 8) || (st.acct.again.length > 0 && st.acct.again !== st.acct.next);
  const acctHint = st.acct.next.length > 0 && st.acct.next.length < 8 ? 'At least 8 characters.'
    : st.acct.again.length > 0 && st.acct.again !== st.acct.next ? 'The two new passwords do not match.'
    : st.acct.next && st.acct.again === st.acct.next ? 'Ready to save.' : 'Use at least 8 characters.';
  const lim = st.lim ?? st.limSaved;
  const limRows = LIMS.map((r) => {
    const cur = lim[r[0]], sv = st.limSaved[r[0]], lo = parseFloat(cur[0]), hi = parseFloat(cur[1]);
    const bad = (cur[0] !== '' && isNaN(lo)) || (cur[1] !== '' && isNaN(hi)) || (!isNaN(lo) && !isNaN(hi) && lo >= hi);
    const setK = (k: 0 | 1) => (ev: InputEv) => {
      const value = ev.target.value.trim();
      set((u) => {
        const base = u.lim ?? latest().S.limSaved;
        const row = base[r[0]].slice() as [string, string];
        row[k] = value;
        return { lim: { ...base, [r[0]]: row }, stToast: null };
      });
    };
    return {
      name: r[1], sub: bad ? 'Low must be below high' : st.pending[r[0]] ? 'Waiting for approval' : r[0] + ' · ' + r[2], subCol: bad ? pink : st.pending[r[0]] ? amber : grey,
      lo: cur[0], hi: cur[1], bad, loCls: 'cw-in' + (bad ? ' bad' : cur[0] !== sv[0] ? ' dirty' : ''), hiCls: 'cw-in' + (bad ? ' bad' : cur[1] !== sv[1] ? ' dirty' : ''),
      setLo: setK(0), setHi: setK(1), changed: cur[0] !== sv[0] || cur[1] !== sv[1],
    };
  });
  const limDirty = limRows.filter((r) => r.changed).length, limBad = limRows.some((r) => r.bad), hasReason = st.reason.trim().length >= 5;
  const stv = {
    hasToast: !!st.stToast, toast: st.stToast ?? '',
    prefs: PREFS.map((p, i) => ({
      label: p[0], note: p[1], on: st.prefs[i],
      toggle: (ev: CheckEv) => { const on = ev.target.checked; set({ stToast: 'Saved. ' + p[0] + (on ? ' on.' : ' off.') }); void cmd({ type: 'pref', i, on }); },
    })),
    esc: st.esc, setEsc: (ev: InputEv) => { const value = ev.target.value; set({ stToast: 'Saved. Your backup is called after ' + value + ' minutes.' }); void cmd({ type: 'esc', value }); },
    limNote: admin ? 'Changes apply as soon as you save.' : 'You can propose changes. Lena Fischer (supervisor) approves them.', lims: limRows, dirty: limDirty > 0, reason: st.reason,
    setReason: (ev: InputEv) => set({ reason: ev.target.value }),
    barMsg: limBad ? 'Fix the values marked in red first.' : !hasReason ? limDirty + (limDirty === 1 ? ' change. ' : ' changes. ') + 'Add a short reason for the audit log.' : limDirty + (limDirty === 1 ? ' change' : ' changes') + ' ready.',
    barCol: limBad ? pink : grey, saveDis: limBad || !hasReason, saveLabel: admin ? 'Save' : 'Send for approval',
    save: () => {
      void cmd({ type: 'limits', lim, reason: st.reason }).then((r) => {
        if (!r.ok) { set({ stToast: r.error ?? 'Not saved.' }); return; }
        set({ lim: null, reason: '', stToast: admin ? 'Alarm limits saved and logged.' : 'Sent to Lena Fischer for approval.' });
      });
    },
    discard: () => set({ lim: null, reason: '' }),
    roles: ROLES_TXT.map((r) => ({ name: r[0], can: r[1] })),
    // account
    acctName: user.name + ' · ' + user.username, acctTitle: user.title,
    cur: st.acct.cur, next: st.acct.next, again: st.acct.again,
    setCur: setAcct('cur'), setNext: setAcct('next'), setAgain: setAcct('again'),
    acctHint: acctHint, acctHintCol: acctBad ? pink : grey,
    acctDis: acctBad || !st.acct.cur || st.acct.next.length < 8 || st.acct.again !== st.acct.next || st.acctBusy, acctLabel: st.acctBusy ? 'Saving…' : 'Change password',
    hasAcctMsg: !!st.acctMsg, acctMsg: st.acctMsg?.text ?? '', acctMsgBg: st.acctMsg?.bad ? '#FDF1F4' : '#EEF8F1', acctMsgFg: st.acctMsg?.bad ? '#8F1736' : '#17642F',
    savePw: () => {
      const { cur, next } = latest().U.acct;
      set({ acctBusy: true, acctMsg: null });
      void changePassword(cur, next).then((err) => set(err
        ? { acctBusy: false, acctMsg: { text: err, bad: true } }
        : { acctBusy: false, acct: { cur: '', next: '', again: '' }, acctMsg: { text: 'Password changed. You stay signed in here; other devices are signed out.', bad: false } }));
    },
    signOut: ctx.signOut,
    // simulation reset (admins)
    canReset: admin, resetCf: st.resetCf, askReset: () => set({ resetCf: true }), cancelReset: () => set({ resetCf: false }),
    doReset: () => {
      set({ resetCf: false });
      void cmd({ type: 'reset' }).then((r) => { if (r.ok) set({ stToast: 'Simulation reset to 14:31 on the day shift.', lim: null, reason: '', drafts: {}, blocked: {}, pend: null, woVals: {} }); });
    },
  };

  // ===== shell
  const flag = (k: Page) => st.page === k;
  const pg = Object.fromEntries(PAGES.map((k) => [k, flag(k)])) as Record<Page, boolean>;
  const nav = Object.fromEntries(PAGES.map((k) => [k, 'cw-sni' + (flag(k) ? ' on' : '')])) as Record<Page, string>;
  const navc = Object.fromEntries(PAGES.map((k) => [k, flag(k) ? 'page' : 'false'])) as Record<Page, 'page' | 'false'>;
  const goTo = Object.fromEntries(PAGES.map((k) => [k, () => go(k)])) as Record<Page, () => void>;
  const MV = moreVals(ctx, st, M, { openCount, openWo: allOpenWo, att, go, admin, name: user.name });

  return {
    ...MV,
    pg, nav, navc, go: goTo,
    cnt: { al: openCount, alOn: openCount > 0, sn: snAttn.length, snOn: snAttn.length > 0, wo: admin ? allOpenWo : myOpen, woOn: (admin ? allOpenWo : myOpen) > 0 },
    clock: hhmm(st.clock), isTech: !admin,
    me: { ini: user.id, name: user.name, role: user.title, bg: PEO[user.id]?.[2] ?? '#F1F1F1', fg: PEO[user.id]?.[3] ?? '#4A4A4A' },
    signOut: ctx.signOut,
    fsCan: typeof document !== 'undefined' && !!document.fullscreenEnabled, fsOn: st.fullscreen, fsLabel: st.fullscreen ? 'Exit full screen' : 'Full screen',
    toggleFs: () => {
      if (document.fullscreenElement) void document.exitFullscreen();
      else void document.documentElement.requestFullscreen().catch(() => set({ err: 'This browser did not allow full screen.' }));
    },
    ov: { dot: st.estop ? '#E5395C' : urgent ? '#E8A33B' : '#2BB8E0', status: ovStatus },
    kf: {
      out: f1(M.out), outBg: M.out > 0 ? blue : '#8A8A8A', outSub: Math.round((M.out / 47.5) * 100) + ' % of capacity · ' + st.today.toFixed(1) + ' ML today', prod: f1(M.cwin), prodSub: f1(M.raw) + ' ML/d raw water coming in',
      store: (st.level * 0.12).toFixed(1), storeSub: Math.round(st.level) + ' % · ' + (net > 0.05 ? 'filling' : net < -0.05 ? 'going down' : 'steady'), storeCol: st.level < 30 ? pink : grey,
      cl: st.cl.toFixed(2), clCol: st.cl < 0.5 ? pink : '#262626', clSub: st.cl < 0.5 ? 'Too low: target 0.5–1.0' : 'Target 0.5–1.0', clSubCol: st.cl < 0.5 ? pink : grey,
    },
    att: { items: att, none: !att.length, sub: att.length ? 'Most urgent first. Each has the one thing to do next.' : 'All clear' },
    procSub: zu ? zu.name + ' · ' + sumTxt[zu.u] : 'Live flow through each stage of the plant',
    cwY: (((100 - st.level) / 100) * 150).toFixed(1), cwPct: Math.round(st.level), cwVol: (st.level * 0.12).toFixed(1), townP: M.out > 0 ? (3.6 + M.out / 41.8).toFixed(1) + ' bar' : '0 bar',
    pc: pcls, fc, zt, po, pf, tg, uv, uc, uf, dm, zv, z,
    an: { intake: M.raw > 0 ? 'run' : '', alum: M.alum ? 'run' : '', clar: M.clar > 0 ? 'run' : '', filt: M.clar > 0 ? 'run' : '', dis: M.fil > 0 ? 'run' : '', hypo: M.hypo ? 'run' : '', cw: M.cwin > 0 ? 'run' : '' },
    zwCls: 'cw-zw' + (zu ? ' z' : ''), units, hots, backCls: 'cw-back' + (zu ? ' show' : ''), backTab: zu ? 0 : -1, hintCls: 'cw-hint' + (zu ? ' hide' : ''),
    zoomOut: () => set({ zoom: null, item: null, pend: null }),
    toEq: () => { const u = st.zoom || 'intake', l = EQ.filter((e) => e.u === u), id = st.item || (l[0] && l[0].id); go('mt', { eqSel: id, mtOpen: id, pend: null }); },
    drawerCls: 'cw-drawer' + (zu ? ' open' : ''), dr, items,
    mimicAria: 'Plant diagram. Raw water ' + f1(M.raw) + ' ML/d, supplied ' + f1(M.out) + ' ML/d. Clearwell ' + Math.round(st.level) + ' percent.',
    eqd, snv, snd, cal: st.cal, alv, wov, wod, stv,
    adminCls: admin ? '' : 'cw-locked',
    pcSub: st.estop ? 'Emergency stop is active' : st.seq ? (st.seq.kind === 'down' ? 'Controlled shutdown in progress' : 'Start-up in progress') : { auto: 'Plant in Auto', manual: 'Plant in Manual', stopped: 'Production stopped', estop: 'Emergency stop' }[st.mode] + ' · producing ' + f1(M.cwin) + ' ML/d, supplying ' + f1(M.out) + ' ML/d',
    estopCls: 'cw-estop' + (st.holding ? ' hold' : '') + (st.estop ? ' active' : ''), estopLabel: st.estop ? 'Reset emergency stop' : st.holding ? 'Keep holding…' : 'Emergency stop',
    estopHint: st.estop ? 'Check the plant is safe first' : 'Press and hold for 1.5 s', estopAria: st.estop ? 'Reset emergency stop' : 'Emergency stop. Press and hold, or press Enter to confirm.',
    estopDown: holdStart, estopUp: holdEnd,
    estopKey: (ev: KeyEv) => {
      if ((ev.key === 'Enter' || ev.key === ' ') && !st.estop) {
        ev.preventDefault();
        set({ pcf: { title: 'Stop the whole plant?', impact: 'Every pump and drive stops at once. Supply to town stops.', btn: 'Stop the plant', btnCls: 'cw-danger sm', cls: 'cw-confirm red', go: doEstop } });
      }
    },
    estopClick: () => {
      // The click that ends a press-and-hold must not immediately offer a reset.
      if (ctx.hold.fired) { ctx.hold.fired = false; return; }
      if (latest().S.estop) set({ pcf: { title: 'Reset the emergency stop?', impact: 'Nothing restarts by itself. Use the start-up sequence or start machines by hand.', btn: 'Reset', btnCls: 'cw-primary sm', cls: 'cw-confirm', go: () => pcCmd({ type: 'estopReset' }) } });
    },
    hasPcConfirm: !!pcf, hasSideCf: !!pcf && st.page !== 'pc',
    pcf: pcf ? { needReason: false, ...pcf, dis: pcf.needReason ? st.ovReason.trim().length < 5 : false } : { title: '', impact: '', btn: '', btnCls: '', cls: '', needReason: false, dis: false, go: () => {} },
    pcCancel: () => set({ pcf: null }), pcGo: () => { latest().U.pcf?.go(); },
    ovReason: st.ovReason, setOvReason: (ev: InputEv) => set({ ovReason: ev.target.value }),
    hasSeq: !!st.seq, seqTitle: st.seq ? (st.seq.kind === 'down' ? 'Controlled shutdown' : 'Start-up sequence') + ' · step ' + (st.seq.i + 1) + ' of ' + st.seq.steps.length : '', seqSteps,
    pmodes, pmodeNote: { auto: 'The PLCs run every stage. Any single command puts that machine in Manual.', manual: 'Some machines are under manual control. Hand them back to Auto when done.', stopped: 'Production is stopped. The town is supplied from the clearwell.', estop: 'Emergency stop. Everything is stopped until it is reset.' }[st.mode],
    seqUpDis: !admin || !!st.seq || st.estop || (st.mode === 'auto' && M.raw > 0), seqDownDis: !admin || !!st.seq || st.estop || M.raw === 0, allAutoDis: !admin || !anyMan || st.estop,
    askStartup: () => set({ pcf: { title: 'Run the start-up sequence?', impact: 'Starts dosing, settling, filters, raw water, chlorine and pumping in order.', btn: 'Start up', btnCls: 'cw-primary sm', cls: 'cw-confirm', go: () => pcCmd({ type: 'seq', kind: 'up' }) } }),
    askShutdown: () => set({ pcf: { title: 'Run a controlled shutdown?', impact: 'Stops intake, dosing and mixing in order. Town keeps getting water from the clearwell (' + (st.level * 0.12).toFixed(1) + ' ML).', btn: 'Shut down', btnCls: 'cw-danger sm', cls: 'cw-confirm red', go: () => pcCmd({ type: 'seq', kind: 'down' }) } }),
    allAuto: () => pcCmd({ type: 'allAuto' }),
    kfp: { prod: f1(M.cwin) },
    tgt, tgtTxt: tgt.toFixed(1), tgtCol: tgtDiff ? blue : '#262626', tgtDis: !admin || !tgtDiff || st.estop || M.nRaw === 0,
    tgtNote: M.nRaw === 0 ? 'Start a raw water pump first' : tgtDiff ? 'Sets the speed of the running raw water pumps' : 'Current target',
    setTgt: (ev: InputEv) => set({ tgt: parseFloat(ev.target.value) }),
    applyTgt: () => { void cmd({ type: 'target', tgt }).then((r) => { if (r.ok) set({ tgt: null }); else set({ pcf: refusedPcf(r.error ?? 'Refused.') }); }); },
    confirmOn: st.confirmOn, toggleConfirm: (ev: CheckEv) => pcCmd({ type: 'confirm', on: ev.target.checked }),
    ovOn: !!st.ov, ovCol: st.ov ? amber : grey, ovNote: st.ov ? 'On · ' + Math.floor(ovLeft / 60) + ' min ' + pad(ovLeft % 60) + ' s left · ' + st.ov.reason : 'Off · interlocks protect the plant',
    toggleOv: (ev: CheckEv) => {
      if (!ev.target.checked) { pcCmd({ type: 'override', on: false }); return; }
      set({
        ovReason: '',
        pcf: {
          needReason: true, title: 'Turn on the interlock override for 30 minutes?', impact: 'Lets you run machines the interlocks would block. It is logged and alarms stay on.', btn: 'Turn on override', btnCls: 'cw-danger sm', cls: 'cw-confirm red',
          go: () => { set({ blocked: {} }); pcCmd({ type: 'override', on: true, reason: latest().U.ovReason.trim() }); },
        },
      });
    },
    stg, plog: st.log.slice(0, 6).map((l) => ({ t: hhmm(l[0]), by: l[1], text: l[2] })),
  };
}

export type View = ReturnType<typeof buildView>;
