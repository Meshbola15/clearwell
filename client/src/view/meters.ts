// The Meters page: every live reading in the plant on one screen.
// Pipe flows along the process line, a dial for every motor, drive and valve,
// levels in every vessel, and the analysers against their limits.
import { EQ, FILTERS, RES, SN, UB, ZONES } from '../../../shared/catalog';
import { f1, nz, type Model } from '../../../shared/model';
import type { PlantState } from '../../../shared/types';

const DRIVE_KW: Record<string, number> = { 'SCR-101': 5.5, 'MX-201': 15, 'BWP-401': 75, 'AB-401': 55, 'SP-301': 7.5, 'FM-301': 2.2, 'FM-302': 2.2, 'FM-303': 2.2, 'CL-1': 0.75, 'CL-2': 0.75, 'CL-3': 0.75 };
const RATED_RPM: Record<string, number> = { 'SCR-101': 6, 'MX-201': 120, 'FM-301': 4, 'FM-302': 4, 'FM-303': 4, 'CL-1': 0.05, 'CL-2': 0.05, 'CL-3': 0.05, 'SP-301': 960, 'BWP-401': 1480, 'AB-401': 2950 };
const BLUE = '#1F4DEB', AMBER = '#E8A33B', RED = '#E5395C', GREY = '#9AA3B5';

/** A dial sweeps 240°, from -120° (empty) to +120° (full). */
const ang = (frac: number) => -120 + 240 * Math.max(0, Math.min(1, frac));
const polar = (deg: number, r: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [Math.cos(a) * r, Math.sin(a) * r] as const;
};
export const arc = (from: number, to: number, r: number) => {
  const [x0, y0] = polar(from, r), [x1, y1] = polar(to, r);
  return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
};
export const ticks = (r0: number, r1: number, n = 10) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const d = ang(i / n), [a, b] = polar(d, r0), [c, e] = polar(d, i % 5 === 0 ? r1 - 3 : r1);
    return { d: `M${a.toFixed(2)} ${b.toFixed(2)}L${c.toFixed(2)} ${e.toFixed(2)}`, major: i % 5 === 0 };
  });

export function metersOf(st: PlantState, M: Model, zoneSup: Record<string, number>, go: (id: string) => void) {
  const E = st.eq, t = Math.floor(st.clock / 2);
  /** Small live wobble, so running readings look like readings. */
  const wob = (k: number, amp: number) => nz(t, k) * amp;

  // ---------- pipe flows, in process order
  const alumLh = (E['DP-201'].on ? E['DP-201'].sp : E['DP-202'].on ? E['DP-202'].sp : 0) * 1.17;
  const hypoLh = (E['DP-501'].on ? E['DP-501'].sp : E['DP-502'].on ? E['DP-502'].sp : 0) * 21;
  const byRes = (k: string) => ZONES.filter((z) => z.res === k).reduce((a, z) => a + (zoneSup[z.id] ?? 0), 0);
  const pipe = (id: string, name: string, from: string, v: number, max: number, unit = 'ML/d', dn = '', note = '') => {
    const live = v > 0.05 ? v + wob(id.length * 7 + v, Math.max(0.05, v * 0.006)) : 0;
    return {
      id, name, from, dn, note, unit,
      v: unit === 'ML/d' ? f1(live) : live.toFixed(unit === 'L/h' ? 1 : 0),
      ls: unit === 'ML/d' && live > 0 ? ((live * 1e6) / 86400).toFixed(0) + ' L/s' : '',
      pct: Math.min(100, (live / max) * 100).toFixed(1) + '%',
      flowing: live > 0, dur: live > 0 ? Math.max(0.35, Math.min(3, 1.6 / Math.sqrt(live / max + 0.02))).toFixed(2) + 's' : '0s',
    };
  };
  const line = [
    pipe('FT-101', 'Raw water main', 'Intake to mixer', M.raw, 65, 'ML/d', 'DN600'),
    pipe('FT-102', 'Washwater recycle', 'Recovery tank to mixer', M.rc, 3, 'ML/d', 'DN150'),
    pipe('FT-301', 'Clarified water', 'Clarifiers to filters', M.clar, 65, 'ML/d', 'DN600'),
    pipe('FT-302', 'Sludge draw-off', 'Clarifiers to lagoon', M.sl, 3, 'ML/d', 'DN150'),
    pipe('FT-401', 'Filtered water', 'Filters to clearwell', M.fil, 65, 'ML/d', 'DN600', M.backed ? 'Backing up behind V-12' : ''),
    pipe('FT-501', 'Clearwell inlet', 'Through V-12', M.cwin, 65, 'ML/d', 'DN600'),
    pipe('FT-601', 'Flow to town', 'High-lift pumps out', M.out, 65, 'ML/d', 'DN800'),
  ];
  const trunks = (['r1', 'r2', 'r3'] as const).map((k, i) => pipe('FT-7' + i, RES[k].name + ' trunk main', 'Works to ' + RES[k].name + ' reservoir', byRes(k), 30, 'ML/d', 'DN500'));
  const zonesF = ZONES.map((z, i) => pipe('FT-8' + i, z.name, 'From ' + RES[z.res].name + ' reservoir', zoneSup[z.id] ?? 0, 16, 'ML/d', 'DN400'));
  const dosing = [
    pipe('FT-201', 'Alum dose', 'DP-201 / DP-202', alumLh, 60, 'L/h', 'DN15'),
    pipe('FT-502', 'Hypochlorite dose', 'DP-501 / DP-502', hypoLh, 80, 'L/h', 'DN15'),
  ];

  // ---------- machines
  const machines = EQ.filter((e) => e.type !== 'filter').map((e, i) => {
    const L = E[e.id];
    const running = !!L.on && (e.type !== 'valve' || L.sp > 0);
    const state = L.loto ? 'Locked out' : running ? (e.type === 'valve' ? 'Open' : 'Running') : e.standby ? 'Standby' : e.type === 'valve' ? 'Closed' : 'Stopped';
    const col = L.loto ? RED : running ? BLUE : GREY;
    let frac: number, big: string, unit: string, rows: [string, string][];
    if (e.type === 'vfd') {
      const sp = running ? L.sp + wob(i, 0.4) : 0, kw = running ? (e.hlp ? 240 : 170) * Math.pow(L.sp / 100, 2.6) : 0;
      frac = sp / 100; big = sp.toFixed(1); unit = '% speed';
      rows = [['Speed', running ? Math.round(1485 * (sp / 100)) + ' rpm' : '0 rpm'], ['Flow', running ? f1(((e.q ?? 0) * L.sp) / (e.sp ?? 1)) + ' ML/d' : '—'], ['Power', kw.toFixed(0) + ' kW'], ['Drive', running ? (sp / 2).toFixed(1) + ' Hz' : '0 Hz']];
    } else if (e.type === 'dose') {
      const max = e.max ?? 1, sp = running ? L.sp : 0;
      frac = sp / max; big = sp.toFixed(e.step && e.step < 1 ? 1 : 0); unit = e.unitS ?? '';
      rows = [['Stroke rate', running ? Math.round((L.sp / max) * 120) + ' /min' : '0 /min'], ['Dose flow', running ? (e.alum ? L.sp * 1.17 : L.sp * 21).toFixed(1) + ' L/h' : '0 L/h'], ['Power', running ? '1.1 kW' : '0 kW'], ['Range', (e.min ?? 0) + '–' + max + ' ' + (e.unitS ?? '')]];
    } else if (e.type === 'valve') {
      const sp = L.on ? L.sp : 0;
      frac = sp / 100; big = String(Math.round(sp)); unit = '% open';
      rows = [['Through it', f1(M.cwin) + ' ML/d'], ['Mode', L.man ? 'Manual' : 'Auto'], ['Actuator', running ? 'Holding' : 'Shut'], ['Setpoint', L.sp + ' %']];
    } else {
      const rpm = RATED_RPM[e.id] ?? 1460, kw = DRIVE_KW[e.id] ?? 4;
      const r = running ? rpm * (1 + wob(i, 0.004)) : 0;
      frac = running ? 0.96 + wob(i + 3, 0.01) : 0;
      big = !running ? '0' : r >= 100 ? String(Math.round(r)) : r >= 1 ? r.toFixed(1) : r.toFixed(2); unit = 'rpm';
      rows = [['Power', running ? (kw * (0.82 + wob(i, 0.04))).toFixed(1) + ' kW' : '0 kW'], ['Rated', kw + ' kW'], ['Current', running ? (kw * 1.9 + wob(i + 1, 0.3)).toFixed(1) + ' A' : '0 A'], ['Starter', e.type === 'clar' ? 'Bridge drive' : 'DOL']];
    }
    const warn = e.id === 'HLP-03' && running ? 'Vibration 4.3 mm/s' : e.warn && !running && !L.loto ? 'Held for vibration check' : '';
    return {
      id: e.id, name: e.name, unitName: UB[e.u].name, u: e.u, state, col, running, big, unit, rows, warn,
      man: L.man, trk: arc(-120, 120, 38), deg: ang(frac), fill: (ang(frac) + 120) / 240,
      /** Glint along the filled arc while a machine turns or doses: faster when it works harder. Valves hold still. */
      glint: running && e.type !== 'valve' && frac > 0 ? { d: arc(-120, ang(frac), 38), dur: (3.4 - 1.8 * Math.min(1, frac)).toFixed(1) + 's' } : null,
      open: () => go(e.id),
    };
  });
  const groups = Object.values(
    machines.reduce<Record<string, { name: string; items: typeof machines }>>((a, m) => {
      (a[m.u] ??= { name: m.unitName, items: [] }).items.push(m);
      return a;
    }, {}),
  );

  // ---------- levels
  const vessel = (id: string, name: string, pct: number, sub: string, lo?: number, hi?: number) => ({
    id, name, sub, v: Math.round(pct), h: Math.max(0, Math.min(100, pct)).toFixed(1) + '%',
    col: lo != null && pct < lo ? '#F4A3B6' : '#A9C0F7', lo: lo != null ? lo + '%' : null, hi: hi != null ? hi + '%' : null,
  });
  const levels = [
    vessel('LT-101', 'Intake wet well', ((M.raw > 0 ? 2.8 : 3.4) / 4) * 100, (M.raw > 0 ? 2.8 : 3.4).toFixed(1) + ' of 4.0 m', 30),
    vessel('LT-202', 'Alum tank', 20, '6.1 days left', 25),
    vessel('LT-601', 'Clearwell', st.level, f1(st.level * 0.12) + ' of 12.0 ML', 40, 95),
    ...(['r1', 'r2', 'r3'] as const).map((k) => {
      const r = RES[k], lv = M.out > 0 ? r.lvl : Math.max(10, r.lvl - 18);
      return vessel('LT-7' + k[1], r.name + ' reservoir', lv, f1((lv / 100) * r.cap) + ' of ' + r.cap.toFixed(1) + ' ML', 40);
    }),
    vessel('LT-702', 'Sludge lagoon', 82, 'Sensor offline · last 82 %'),
  ];
  const filters = FILTERS.map((id) => {
    const L = E[id], hl = L.st === 'svc' ? L.hl : 0;
    return {
      id, name: 'Filter ' + id.slice(-1), hl: L.st === 'svc' ? hl.toFixed(2) + ' m' : L.st === 'bw' ? 'Backwash' : 'Out',
      w: ((hl / 3) * 100).toFixed(1) + '%', col: hl >= 2.2 ? RED : hl >= 1.8 ? AMBER : BLUE,
      open: () => go(id),
      state: L.st === 'svc' ? 'In service' : L.st === 'bw' ? 'Backwashing' : L.loto ? 'Locked out' : 'Out of service',
    };
  });

  // ---------- analysers
  const analysers = SN.filter((s) => !['FT-101', 'FT-201', 'FT-601', 'LT-101', 'LT-202', 'LT-601', 'LT-702', 'DPT-404'].includes(s.id)).map((s, i) => {
    const raw = s.v(M, st as never), v = raw > 0 ? raw + wob(i + 40, raw * 0.01) : 0;
    const out = (s.hi != null && v > s.hi) || (s.lo != null && v < s.lo);
    const live = st.sn[s.id]?.status ?? 'online';
    return {
      id: s.id, name: s.name, unit: s.unit, v: v.toFixed(s.dp), stage: s.u === 'site' ? 'Site' : UB[s.u]?.name ?? '',
      w: Math.min(100, (v / s.max) * 100).toFixed(1) + '%', col: out ? RED : BLUE,
      lo: s.lo != null ? ((s.lo / s.max) * 100).toFixed(1) + '%' : null, hi: s.hi != null ? ((s.hi / s.max) * 100).toFixed(1) + '%' : null,
      limit: [s.lo != null ? 'min ' + s.lo : '', s.hi != null ? 'max ' + s.hi : ''].filter(Boolean).join(' · ') || '0–' + s.max + ' ' + s.unit,
      out, quiet: live !== 'online', liveTxt: live === 'offline' ? 'Offline' : live === 'stale' ? 'Late' : '',
    };
  });

  const running = machines.filter((m) => m.running && m.unit !== '% open').length;
  const kw = machines.reduce((a, m) => a + (m.running ? Number(m.rows.find((r) => r[0] === 'Power')?.[1].split(' ')[0] ?? 0) : 0), 0);
  return {
    line, trunks, zones: zonesF, dosing, groups, levels, filters, analysers,
    sum: [
      { k: 'Machines running', v: String(running), u: 'of ' + machines.filter((m) => m.unit !== '% open').length },
      { k: 'Drive power', v: Math.round(kw).toString(), u: 'kW' },
      { k: 'Flow to town', v: f1(M.out), u: 'ML/d' },
      { k: 'Readings out of range', v: String(analysers.filter((a) => a.out).length), u: analysers.length + ' analysers' },
    ],
    stamp: 'Live · updates every 2 s',
  };
}
