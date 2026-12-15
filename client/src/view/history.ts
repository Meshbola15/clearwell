// Recent history of each machine's main value, for the graph in its control panel.
// Every new plant tick is recorded as it arrives. The time before the app was opened is filled
// in from the command log (starts, stops and setpoint changes), so the graph is never empty.
import { EQ, EQB, type Equip } from '../../../shared/catalog';
import { nz } from '../../../shared/model';
import type { LogEntry, PlantState } from '../../../shared/types';

export const SPAN = 30 * 60; // seconds of plant time shown
const DRIVE_KW: Record<string, number> = { 'SCR-101': 5.5, 'MX-201': 15, 'BWP-401': 75, 'AB-401': 55, 'SP-301': 7.5, 'FM-301': 2.2, 'FM-302': 2.2, 'FM-303': 2.2, 'CL-1': 0.75, 'CL-2': 0.75, 'CL-3': 0.75 };

interface Live { on: boolean; sp: number; st?: string; hl?: number }
type Pt = { t: number; v: number };

/** What the graph shows for each kind of machine. */
export const metricOf = (e: Equip) =>
  e.type === 'vfd' ? { label: 'Speed', unit: '%', max: 100 }
  : e.type === 'dose' ? { label: 'Dose', unit: e.unitS ?? '', max: e.max ?? 1 }
  : e.type === 'valve' ? { label: 'Position', unit: '% open', max: 100 }
  : e.type === 'filter' ? { label: 'Headloss', unit: 'm', max: 3 }
  : { label: 'Power', unit: 'kW', max: Math.ceil((DRIVE_KW[e.id] ?? 4) * 1.2 * 10) / 10 };

const valueOf = (e: Equip, L: Live, t: number) => {
  if (e.type === 'filter') return L.st === 'svc' ? L.hl ?? 0 : 0;
  if (!L.on) return 0;
  if (e.type === 'vfd') return L.sp + nz(Math.floor(t / 10), e.id.length) * 0.5;
  if (e.type === 'dose' || e.type === 'valve') return L.sp;
  return (DRIVE_KW[e.id] ?? 4) * (0.82 + nz(Math.floor(t / 10), e.id.length + 3) * 0.04);
};

const rec = new Map<string, Pt[]>();
let last = -1;

/** Record the plant's current values once per tick. */
export function record(st: PlantState) {
  if (st.clock === last) return;
  if (st.clock < last) rec.clear(); // the simulation was reset
  last = st.clock;
  for (const e of EQ) {
    const L = st.eq[e.id], a = rec.get(e.id) ?? [];
    a.push({ t: st.clock, v: valueOf(e, L, st.clock) });
    while (a.length && a[0].t < st.clock - SPAN) a.shift();
    rec.set(e.id, a);
  }
}

/** The machine's state at time `t`, worked back from now through its logged commands. */
function stateAt(e: Equip, now: Live, log: LogEntry[], t: number): Live {
  const s = { ...now };
  const mine = log.filter((l) => l[3] === e.id).sort((a, b) => b[0] - a[0]);
  for (const [when, , text] of mine) {
    if (when <= t) break;
    if (/^(Started|Opened|Put in service|Removed lockout)/.test(text)) s.on = false;
    else if (/^(Stopped|Closed|Took out|Locked out)/.test(text)) s.on = true;
    else if (/ returned to service$/.test(text)) s.st = 'off';
    else if (/ taken out of service$/.test(text)) s.st = 'svc';
    else if (/ set to /.test(text)) {
      const older = mine.find((l) => l[0] < when && / set to /.test(l[2]));
      s.sp = older ? parseFloat(older[2].split(' set to ')[1]) : EQB[e.id].sp ?? s.sp;
    }
  }
  if (e.type === 'filter' && s.st === 'svc' && s.hl != null) s.hl = Math.max(0.3, s.hl - ((st0(now) - t) / 3600) * 0.04);
  return s;
}
const st0 = (L: Live & { _t?: number }) => L._t ?? 0;

/** Points for the last 30 minutes, oldest first. */
export function historyOf(e: Equip, st: PlantState): Pt[] {
  const L = st.eq[e.id], now: Live & { _t: number } = { on: !!L.on, sp: L.sp, st: L.st, hl: L.hl, _t: st.clock };
  const got = rec.get(e.id) ?? [];
  const from = st.clock - SPAN, firstRec = got.length ? got[0].t : st.clock;
  const pts: Pt[] = [];
  for (let t = from; t < firstRec; t += 20) pts.push({ t, v: valueOf(e, stateAt(e, now, st.log, t), t) });
  // keep the recorded part light: at most one point every 10 s
  let lastT = -Infinity;
  for (const p of got) if (p.t - lastT >= 10 || p === got[got.length - 1]) { pts.push(p); lastT = p.t; }
  return pts;
}
