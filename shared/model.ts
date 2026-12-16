// The plant flow model, interlock rules and small formatting helpers.
import { EQ, EQB, FILTERS, type Equip } from './catalog';
import type { EqAction, PlantState } from './types';

export interface Model {
  raw: number; nRaw: number; alum: boolean; hypo: boolean; nClar: number; nFm: number; nF: number;
  bwing: string | null; rc: number; sl: number; clar: number; fil: number; cwin: number; out: number;
  nH: number; vOpen: boolean; backed: boolean;
}

/** Design flow (ML/d) of a pump running at speed `sp`. */
export const pumpFlow = (e: Equip, sp: number) => ((e.q ?? 0) * sp) / (e.sp ?? 1);

/** Flows through each stage, worked out from which machines are running. */
export const model = (st: Pick<PlantState, 'eq'>): Model => {
  const E = st.eq;
  const on = (id: string) => !!E[id].on;
  let raw = 0, nRaw = 0, out = 0, nH = 0;
  EQ.forEach((e) => {
    if (e.raw && on(e.id)) { raw += pumpFlow(e, E[e.id].sp); nRaw++; }
    if (e.hlp && on(e.id)) { out += pumpFlow(e, E[e.id].sp); nH++; }
  });
  const alum = EQ.some((e) => e.alum && on(e.id));
  const hypo = EQ.some((e) => e.hypo && on(e.id));
  const nClar = ['CL-1', 'CL-2', 'CL-3'].filter(on).length;
  const nFm = ['FM-301', 'FM-302', 'FM-303'].filter(on).length;
  const nF = FILTERS.filter((f) => E[f].st === 'svc').length;
  const bwing = FILTERS.find((f) => E[f].st === 'bw') ?? null;
  const rc = raw > 0 ? 1.1 : 0;
  const sl = raw > 0 && on('SP-301') && nClar ? 0.6 : 0;
  const clar = nClar ? Math.max(0, raw + rc - sl) : 0;
  const fil = nF && clar > 0 ? Math.max(0, clar - 1.1) : 0;
  const vOpen = on('V-12') && E['V-12'].sp > 0;
  const cwin = vOpen ? fil * Math.min(1, E['V-12'].sp / 40) : 0;
  return { raw, nRaw, alum, hypo, nClar, nFm, nF, bwing, rc, sl, clar, fil, cwin, out, nH, vOpen, backed: fil - cwin > 0.5 };
};

/**
 * Safety interlocks. Returns why `action` on machine `id` is not allowed, or '' if it is.
 * The client uses this to explain a block before asking to confirm; the server enforces it.
 */
export const interlock = (st: Pick<PlantState, 'eq' | 'estop' | 'ov' | 'level'>, id: string, action: EqAction): string => {
  const e = EQB[id], E = st.eq, L = E[id], M = model(st);
  if (!e || !L) return 'Unknown machine ' + id + '.';
  if (L.loto && action !== 'unlock') return id + ' is locked out by ' + L.loto.by + ' for ' + L.loto.wo + '. Remove the lock on site first.';
  if (st.estop && (action === 'on' || action === 'svc' || action === 'bw')) return 'The emergency stop is active. Reset it first.';
  if (st.ov) return '';
  if (action === 'on' && e.raw && !M.alum) return 'Start coagulant dosing first. Raw water cannot flow without it.';
  if (action === 'on' && e.hlp && !M.hypo) return 'Start chlorine dosing first. Water cannot go to town undisinfected.';
  if (action === 'on' && e.hlp && st.level < 20) return 'The clearwell is too low to pump from.';
  if (action === 'off' && e.hypo && M.nH && EQ.filter((x) => x.hypo && E[x.id].on).length === 1) return 'Water is going to town, so chlorine dosing must keep running. Stop the high-lift pumps first.';
  if (action === 'bw' && M.nF < 5) return 'A backwash needs 4 other filters in service.';
  if (action === 'svcoff' && M.nF <= 3) return 'At least 3 filters must stay in service.';
  if (action === 'off' && e.type === 'clar' && M.nClar === 1 && M.raw > 0) return 'The last clarifier cannot stop while raw water is flowing.';
  return '';
};

export const pad = (n: number) => (n < 10 ? '0' : '') + n;
export const hhmm = (s: number) => pad(Math.floor(s / 3600) % 24) + ':' + pad(Math.floor(s / 60) % 60);
export const fmtSp = (e: Equip, v: number) => ((e.step ?? 1) < 0.1 ? v.toFixed(2) : (e.step ?? 1) < 1 ? v.toFixed(1) : String(Math.round(v)));
export const f1 = (x: number) => x.toFixed(1);
/** Whole number with thousands separators. */
export const nf = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
export const eur = (n: number) => '€' + (n >= 1e6 ? (n / 1e6).toFixed(2) + 'm' : nf(n));
/** Deterministic noise in [-0.5, 0.5), so charts look the same on every render. */
export const nz = (i: number, s: number) => {
  const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453;
  return x - Math.floor(x) - 0.5;
};

const DRIVE_KW: Record<string, number> = { 'SCR-101': 5.5, 'MX-201': 15, 'BWP-401': 75, 'AB-401': 55, 'SP-301': 7.5 };
/** Every running drive and the power it takes, largest first. */
export const drivesOf = (st: Pick<PlantState, 'eq'>) =>
  EQ.filter((e) => (e.type === 'vfd' || e.type === 'motor' || e.type === 'dose') && st.eq[e.id].on)
    .map((e) => ({ id: e.id, name: e.name, kw: e.type === 'vfd' ? (e.hlp ? 240 : 170) * Math.pow(st.eq[e.id].sp / 100, 2.6) : e.type === 'dose' ? 1.1 : DRIVE_KW[e.id] ?? 4 }))
    .sort((a, b) => b.kw - a.kw);
/** Power the whole plant is using, kW: the drives plus 60 kW for buildings and controls. */
export const plantPower = (st: Pick<PlantState, 'eq'>) => drivesOf(st).reduce((a, b) => a + b.kw, 60);
