// Static description of Kestrel Bend WTW: machines, stages, sensors, work orders, zones and chemicals.
import type { EqType, PlantState, Severity, StageKey, UnitKey, WorkOrder } from './types';
import { plantPower, type Model } from './model';

export interface Equip {
  u: UnitKey;
  id: string;
  /** Short key used by the plant drawing. */
  k: string;
  name: string;
  type: EqType;
  on?: boolean;
  sp?: number;
  /** Design flow at setpoint `sp` (ML/d), for pumps. */
  q?: number;
  min?: number;
  max?: number;
  step?: number;
  unitS?: string;
  /** Hotspot on the plant drawing: [x, y, w, h] in drawing units. */
  hot?: [number, number, number, number];
  cls?: string;
  raw?: 1;
  alum?: 1;
  hypo?: 1;
  hlp?: 1;
  standby?: boolean;
  seqOnly?: boolean;
  st?: 'svc' | 'off';
  hl?: number;
  lock?: string;
  warn?: string;
}

export const EQ: Equip[] = [
  { u: 'intake', id: 'SCR-101', k: 'SCR', name: 'Intake band screen', type: 'motor', on: true, hot: [140, 196, 20, 128], cls: 'cw-scr' },
  { u: 'intake', id: 'P-101', k: 'P101', name: 'Raw water pump 1', type: 'vfd', on: true, sp: 78, q: 20.4, hot: [139, 160, 24, 26], raw: 1 },
  { u: 'intake', id: 'P-102', k: 'P102', name: 'Raw water pump 2', type: 'vfd', on: true, sp: 76, q: 19.8, hot: [164, 160, 24, 26], raw: 1 },
  { u: 'intake', id: 'P-103', k: 'P103', name: 'Raw water pump 3', type: 'vfd', on: false, sp: 70, q: 20.0, hot: [189, 160, 24, 26], raw: 1, standby: true },
  { u: 'coag', id: 'DP-201', k: 'DP201', name: 'Alum dosing pump A', type: 'dose', on: true, sp: 35, min: 10, max: 45, step: 0.5, unitS: 'mg/L', hot: [325, 154, 22, 22], alum: 1 },
  { u: 'coag', id: 'DP-202', k: 'DP202', name: 'Alum dosing pump B', type: 'dose', on: false, sp: 35, min: 10, max: 45, step: 0.5, unitS: 'mg/L', alum: 1, standby: true },
  { u: 'coag', id: 'MX-201', k: 'MX201', name: 'Rapid mixer', type: 'motor', on: true, hot: [282, 162, 30, 146], cls: 'cw-mix' },
  { u: 'settle', id: 'FM-301', k: 'FM1', name: 'Flocculator 1', type: 'motor', on: true, hot: [405, 255, 26, 26], cls: 'cw-pad' },
  { u: 'settle', id: 'FM-302', k: 'FM2', name: 'Flocculator 2', type: 'motor', on: true, hot: [432, 255, 26, 26], cls: 'cw-pad' },
  { u: 'settle', id: 'FM-303', k: 'FM3', name: 'Flocculator 3', type: 'motor', on: true, hot: [459, 255, 26, 26], cls: 'cw-pad' },
  { u: 'settle', id: 'CL-1', k: 'CL1', name: 'Clarifier 1', type: 'clar', on: true, hot: [544, 190, 48, 140], cls: 'cw-clar' },
  { u: 'settle', id: 'CL-2', k: 'CL2', name: 'Clarifier 2', type: 'clar', on: true, hot: [598, 190, 48, 140], cls: 'cw-clar' },
  { u: 'settle', id: 'CL-3', k: 'CL3', name: 'Clarifier 3', type: 'clar', on: true, hot: [652, 190, 48, 140], cls: 'cw-clar' },
  { u: 'settle', id: 'SP-301', k: 'SP', name: 'Clarifier sludge pump', type: 'motor', on: true, hot: [670, 380, 24, 24] },
  { u: 'filt', id: 'F-401', k: 'F1', name: 'Filter 1', type: 'filter', st: 'svc', hl: 0.98, hot: [776, 190, 30, 140] },
  { u: 'filt', id: 'F-402', k: 'F2', name: 'Filter 2', type: 'filter', st: 'svc', hl: 1.31, hot: [812, 190, 30, 140] },
  { u: 'filt', id: 'F-403', k: 'F3', name: 'Filter 3', type: 'filter', st: 'off', hl: 0, lock: 'Locked out by T. Bello for WO-1182 (media top-up)', hot: [848, 190, 30, 140] },
  { u: 'filt', id: 'F-404', k: 'F4', name: 'Filter 4', type: 'filter', st: 'svc', hl: 2.43, hot: [884, 190, 30, 140] },
  { u: 'filt', id: 'F-405', k: 'F5', name: 'Filter 5', type: 'filter', st: 'svc', hl: 1.12, hot: [920, 190, 30, 140] },
  { u: 'filt', id: 'F-406', k: 'F6', name: 'Filter 6', type: 'filter', st: 'svc', hl: 0.74, hot: [956, 190, 30, 140] },
  { u: 'filt', id: 'BWP-401', k: 'BWP', name: 'Backwash pump', type: 'motor', on: false, seqOnly: true, hot: [800, 426, 150, 12] },
  { u: 'filt', id: 'AB-401', k: 'AB', name: 'Air scour blower', type: 'motor', on: false, seqOnly: true, hot: [800, 438, 150, 12] },
  { u: 'dis', id: 'DP-501', k: 'DP501', name: 'Hypochlorite pump A', type: 'dose', on: true, sp: 1.9, min: 0.5, max: 4, step: 0.1, unitS: 'mg/L', hot: [1109, 154, 22, 22], hypo: 1 },
  { u: 'dis', id: 'DP-502', k: 'DP502', name: 'Hypochlorite pump B', type: 'dose', on: false, sp: 1.9, min: 0.5, max: 4, step: 0.1, unitS: 'mg/L', hypo: 1, standby: true },
  { u: 'cw', id: 'V-12', k: 'V12', name: 'Clearwell inlet valve', type: 'valve', on: true, sp: 65, min: 0, max: 100, step: 5, unitS: '% open', hot: [1156, 232, 28, 34], cls: 'cw-vlv' },
  { u: 'dist', id: 'HLP-01', k: 'H1', name: 'High-lift pump 1', type: 'vfd', on: true, sp: 82, q: 21.2, hot: [1373, 199, 24, 28], hlp: 1 },
  { u: 'dist', id: 'HLP-02', k: 'H2', name: 'High-lift pump 2', type: 'vfd', on: true, sp: 80, q: 20.6, hot: [1373, 239, 24, 28], hlp: 1 },
  { u: 'dist', id: 'HLP-03', k: 'H3', name: 'High-lift pump 3', type: 'vfd', on: false, sp: 75, q: 19.5, hot: [1373, 279, 24, 28], hlp: 1, standby: true, warn: 'Vibration 4.1 mm/s on its last run. WO-1190 open.' },
];
export const EQB: Record<string, Equip> = Object.fromEntries(EQ.map((e) => [e.id, e]));
export const FILTERS = ['F-401', 'F-402', 'F-403', 'F-404', 'F-405', 'F-406'];

export interface Unit { u: UnitKey; num: string; name: string; zoom: [number, number, number, number]; boxes: [number, number, number, number][] }
export const UNITS: Unit[] = [
  { u: 'intake', num: '01', name: 'Intake', zoom: [96, 140, 150, 250], boxes: [[100, 150, 132, 242]] },
  { u: 'coag', num: '02', name: 'Coagulation', zoom: [250, 56, 180, 330], boxes: [[262, 150, 98, 242], [292, 52, 130, 98]] },
  { u: 'settle', num: '03', name: 'Flocculation and settling', zoom: [380, 175, 340, 250], boxes: [[382, 160, 324, 232], [540, 400, 170, 122]] },
  { u: 'filt', num: '04', name: 'Filtration', zoom: [756, 140, 250, 270], boxes: [[762, 140, 244, 252], [780, 410, 190, 112]] },
  { u: 'dis', num: '05', name: 'Disinfection', zoom: [1040, 56, 190, 330], boxes: [[1052, 150, 106, 242], [1082, 52, 124, 98]] },
  { u: 'cw', num: '06', name: 'Clearwell', zoom: [1150, 165, 200, 230], boxes: [[1150, 160, 198, 232]] },
  { u: 'dist', num: '07', name: 'High-lift pumping', zoom: [1336, 185, 164, 210], boxes: [[1350, 190, 148, 202]] },
];
export const UB: Record<string, Unit> = Object.fromEntries(UNITS.map((u) => [u.u, u]));

/** The six backwash steps. */
export const BW = ['Isolate and drain', 'Air scour', 'Air and water', 'Water rinse', 'Refill', 'Return to service'];

export const STG: Record<StageKey, string> = { intake: 'Intake', coag: 'Coagulation', settle: 'Settling', filt: 'Filtration', dis: 'Disinfection', cw: 'Clearwell', dist: 'Town pumps', site: 'Site' };
export const STG_ORDER: UnitKey[] = ['intake', 'coag', 'settle', 'filt', 'dis', 'cw', 'dist'];

// ---------- trends
/** Headings on the Trends page, in order. */
export const TREND_GROUPS = ['Flow and storage', 'Water quality', 'Treatment', 'Town and energy'] as const;
export interface TrendDef {
  k: string; group: (typeof TREND_GROUPS)[number]; name: string; unit: string; dp: number; min: number; max: number; hi?: number; lo?: number;
  live: (M: Model, st: PlantState) => number;
  /** Past value at hour `h` of the day, `d` days back, `ago` hours before now. */
  base: (h: number, d: number, ago: number) => number;
}
/** How far the river had turned `ago` hours back: 1 now, 0 nine hours ago. Settled water and alum dose follow it. */
const murk = (ago: number) => Math.max(0, 1 - ago / 9);
export const TREND_DEF: TrendDef[] = [
  { k: 'flow', group: 'Flow and storage', name: 'Flow to town', unit: 'ML/d', dp: 1, min: 0, max: 50, live: (M) => M.out, base: (h, d) => 34 + 7 * Math.sin((h - 7) / 24 * 2 * Math.PI) + 4 * Math.exp(-Math.pow(h - 19, 2) / 4) + d * 0.6 },
  { k: 'rawQ', group: 'Flow and storage', name: 'Raw water flow', unit: 'ML/d', dp: 1, min: 0, max: 50, live: (M) => M.raw, base: (h) => 41.6 + 0.9 * Math.sin((h - 6) / 24 * 2 * Math.PI) },
  { k: 'lvl', group: 'Flow and storage', name: 'Clearwell level', unit: '%', dp: 0, min: 0, max: 100, lo: 40, live: (_M, st) => st.level, base: (h) => 74 + 12 * Math.sin((h - 3) / 24 * 2 * Math.PI) },

  { k: 'rawT', group: 'Water quality', name: 'Raw water turbidity', unit: 'NTU', dp: 0, min: 0, max: 60, hi: 40, live: () => 44, base: (h, _d, ago) => (ago < 9 ? 44 - ago * 3.9 + 1 : 9 + 2 * Math.sin(h / 3)) },
  { k: 'setT', group: 'Water quality', name: 'Settled water turbidity', unit: 'NTU', dp: 1, min: 0, max: 4, hi: 2, live: (M) => (M.alum || M.raw === 0 ? 1.5 : 3.4), base: (h, _d, ago) => 1.1 + 0.08 * Math.sin(h / 3) + 0.35 * murk(ago) },
  { k: 'filT', group: 'Water quality', name: 'Filtered water turbidity', unit: 'NTU', dp: 2, min: 0, max: 0.4, hi: 0.2, live: () => 0.11, base: (h) => 0.1 + 0.01 * Math.sin(h / 2.5) },
  { k: 'finT', group: 'Water quality', name: 'Final water turbidity', unit: 'NTU', dp: 2, min: 0, max: 0.4, hi: 0.3, live: () => 0.14, base: (h) => 0.12 + 0.02 * Math.sin(h / 2) },
  { k: 'cl', group: 'Water quality', name: 'Free chlorine leaving the plant', unit: 'mg/L', dp: 2, min: 0, max: 1.2, lo: 0.5, hi: 1.0, live: (_M, st) => st.cl, base: (h) => 0.82 + 0.03 * Math.sin(h / 4) },
  { k: 'pH', group: 'Water quality', name: 'Raw water pH', unit: 'pH', dp: 1, min: 6, max: 8, live: () => 7.1, base: (h, _d, ago) => 7.25 + 0.06 * Math.sin((h - 9) / 24 * 2 * Math.PI) - 0.13 * murk(ago) },

  // Headloss climbs as a filter clogs and drops back each time it is washed.
  { k: 'dp4', group: 'Treatment', name: 'Filter 4 headloss', unit: 'm', dp: 2, min: 0, max: 3, hi: 2.2, live: (_M, st) => (st.eq['F-404'].st === 'svc' ? st.eq['F-404'].hl : 0), base: (_h, _d, ago) => (ago < 55 ? 2.43 - ago * 0.035 : 2.1 - ((ago - 55) % 46) * 0.035) },
  { k: 'alum', group: 'Treatment', name: 'Alum dose flow', unit: 'L/h', dp: 0, min: 0, max: 60, live: (_M, st) => (st.eq['DP-201'].on ? st.eq['DP-201'].sp : st.eq['DP-202'].on ? st.eq['DP-202'].sp : 0) * 1.17, base: (h, _d, ago) => 26 + Math.sin(h / 4) + 15 * murk(ago) },
  { k: 'hypo', group: 'Treatment', name: 'Hypochlorite dose flow', unit: 'L/h', dp: 0, min: 0, max: 80, live: (_M, st) => (st.eq['DP-501'].on ? st.eq['DP-501'].sp : st.eq['DP-502'].on ? st.eq['DP-502'].sp : 0) * 21, base: (h) => 39 + 1.5 * Math.sin(h / 4) },

  { k: 'prs', group: 'Town and energy', name: 'Town pressure, Hill Road', unit: 'bar', dp: 1, min: 0, max: 8, lo: 3, live: (M) => (M.out > 0 ? 3.6 + M.out / 41.8 : 1.2), base: (h) => 4.5 - 0.5 * Math.exp(-Math.pow(h - 7.5, 2) / 3) - 0.4 * Math.exp(-Math.pow(h - 19, 2) / 3) },
  { k: 'tap', group: 'Town and energy', name: 'Free chlorine at the tap', unit: 'mg/L', dp: 2, min: 0, max: 0.8, lo: 0.2, live: (M, st) => (M.out > 0 ? Math.max(0, st.cl - 0.42) : 0), base: (h) => 0.37 + 0.03 * Math.sin(h / 4) },
  { k: 'kw', group: 'Town and energy', name: 'Plant power use', unit: 'kW', dp: 0, min: 0, max: 800, live: (_M, st) => plantPower(st), base: (h) => 535 + 35 * Math.sin((h - 7) / 24 * 2 * Math.PI) },
];

// ---------- network
export interface Zone { id: string; name: string; res: string; cust: number; sup: number; bill: number; prsOff: number; night: number; exp: number; leak?: boolean; box: [number, number, number, number] }
export const ZONES: Zone[] = [
  { id: 'z1', name: 'Hill Road', res: 'r1', cust: 9800, sup: 7.9, bill: 6.1, prsOff: -0.2, night: 14, exp: 13, box: [500, 40, 225, 140] },
  { id: 'z5', name: 'New Layout', res: 'r1', cust: 6400, sup: 5.2, bill: 4.2, prsOff: -0.5, night: 9, exp: 9, box: [745, 40, 245, 140] },
  { id: 'z2', name: 'Old Town', res: 'r2', cust: 14200, sup: 11.3, bill: 6.3, prsOff: 0.1, night: 38, exp: 21, leak: true, box: [500, 270, 225, 140] },
  { id: 'z3', name: 'Market', res: 'r2', cust: 11100, sup: 9.6, bill: 7.4, prsOff: 0.3, night: 17, exp: 16, box: [745, 270, 245, 140] },
  { id: 'z4', name: 'Riverside', res: 'r3', cust: 8900, sup: 7.8, bill: 5.6, prsOff: -0.1, night: 15, exp: 14, box: [500, 500, 490, 140] },
];
/** A street in a supply zone: its distribution main and the homes on it. `w` is its share of the zone's homes. */
export interface Street { name: string; w: number; pipe: string }
export type PlaceKind = 'hospital' | 'school' | 'church' | 'fire' | 'care' | 'sport' | 'health' | 'market' | 'industry' | 'station';
/** A large or critical user, at the end of a street. `ls` is its normal use in L/s. */
export interface Place { name: string; kind: PlaceKind; street: number; ls: number; note: string }
export interface District { streets: Street[]; places: Place[]; leakStreet?: number }

/** What each zone looks like at street level, for the zoomed-in network view. */
export const DISTRICTS: Record<string, District> = {
  z1: {
    streets: [
      { name: 'Hill Road', w: 3, pipe: '200 mm ductile iron, 1996' }, { name: 'Orchard Close', w: 2, pipe: '100 mm PE, 2008' },
      { name: 'Beacon Lane', w: 2, pipe: '150 mm ductile iron, 1996' }, { name: 'Quarry Rise', w: 1.5, pipe: '100 mm PE, 2011' },
      { name: 'Windmill Way', w: 2, pipe: '125 mm PE, 2004' }, { name: 'Highfield Drive', w: 1.5, pipe: '100 mm PE, 2015' },
    ],
    places: [
      { name: 'Kestrel Bend Hospital', kind: 'hospital', street: 2, ls: 2.6, note: 'Priority customer. The control room is called if its pressure drops below 2.5 bar.' },
      { name: 'Hill Road Primary School', kind: 'school', street: 1, ls: 0.4, note: '420 pupils. Use peaks at lunchtime on school days.' },
    ],
  },
  z5: {
    streets: [
      { name: 'Linden Avenue', w: 3, pipe: '150 mm PE, 2019' }, { name: 'Aspen Court', w: 1.5, pipe: '90 mm PE, 2019' },
      { name: 'Maple Crescent', w: 2, pipe: '110 mm PE, 2020' }, { name: 'Juniper Walk', w: 1.5, pipe: '90 mm PE, 2021' },
      { name: 'Rowan Way', w: 2, pipe: '110 mm PE, 2021' },
    ],
    places: [
      { name: 'Linden Sports Centre', kind: 'sport', street: 0, ls: 1.2, note: '25 m pool. Refilled after the monthly drain-down.' },
      { name: 'New Layout Health Centre', kind: 'health', street: 3, ls: 0.2, note: 'GP surgery and pharmacy.' },
    ],
  },
  z2: {
    streets: [
      { name: 'Church Street', w: 2, pipe: '150 mm cast iron, 1931' }, { name: 'Mill Lane', w: 2.5, pipe: '100 mm cast iron, 1904' },
      { name: 'Castle Street', w: 2, pipe: '150 mm ductile iron, 1988' }, { name: 'Bridge Street', w: 2, pipe: '125 mm cast iron, 1926' },
      { name: 'Tanners Row', w: 1.5, pipe: '100 mm cast iron, 1912' }, { name: 'Abbey Walk', w: 1.5, pipe: '100 mm PE, 2006' },
      { name: 'Well Street', w: 2, pipe: '125 mm ductile iron, 1979' },
    ],
    places: [
      { name: 'St Mary’s Church', kind: 'church', street: 0, ls: 0.1, note: 'Listed building. Supply comes off a 1931 cast iron main.' },
      { name: 'Old Town Fire Station', kind: 'fire', street: 2, ls: 0.3, note: 'Fills its tenders here. Hydrant pressure must stay above 1.5 bar.' },
      { name: 'Abbey Care Home', kind: 'care', street: 5, ls: 0.6, note: 'Priority customer. 64 residents.' },
    ],
    leakStreet: 1,
  },
  z3: {
    streets: [
      { name: 'Market Square', w: 1.5, pipe: '200 mm ductile iron, 1992' }, { name: 'Station Road', w: 2.5, pipe: '150 mm ductile iron, 1992' },
      { name: 'Corn Exchange Street', w: 1.5, pipe: '125 mm cast iron, 1948' }, { name: 'Guild Street', w: 2, pipe: '125 mm PE, 2002' },
      { name: 'Weavers Lane', w: 2, pipe: '100 mm PE, 2009' }, { name: 'Canal Street', w: 2, pipe: '150 mm ductile iron, 1985' },
    ],
    places: [
      { name: 'Market Hall', kind: 'market', street: 0, ls: 0.5, note: 'Food stalls and cafés, open six days a week.' },
      { name: 'Kestrel Bend Station', kind: 'station', street: 1, ls: 0.3, note: 'Toilets and the station café.' },
      { name: 'Kestrel Brewery', kind: 'industry', street: 5, ls: 3.1, note: 'Largest user in the zone. Billed by its own meter, read hourly.' },
    ],
  },
  z4: {
    streets: [
      { name: 'River Walk', w: 2, pipe: '150 mm ductile iron, 1994' }, { name: 'Ferry Lane', w: 1.5, pipe: '100 mm cast iron, 1938' },
      { name: 'Willow Bank', w: 2, pipe: '125 mm PE, 2003' }, { name: 'Boatyard Road', w: 1.5, pipe: '150 mm ductile iron, 1994' },
      { name: 'Meadow Close', w: 2, pipe: '90 mm PE, 2012' }, { name: 'Lock Street', w: 2, pipe: '125 mm PE, 2007' },
    ],
    places: [
      { name: 'Riverside Care Home', kind: 'care', street: 0, ls: 0.5, note: 'Priority customer. 48 residents.' },
      { name: 'Calder Paper Mill', kind: 'industry', street: 3, ls: 4.2, note: 'Takes process water on a contract that allows it to be cut back first in a shortage.' },
      { name: 'Riverside Academy', kind: 'school', street: 4, ls: 0.5, note: '900 pupils.' },
    ],
  },
};

export const RES: Record<string, { name: string; lvl: number; cap: number }> = { r1: { name: 'Hilltop', lvl: 68, cap: 9.0 }, r2: { name: 'Market', lvl: 81, cap: 12.0 }, r3: { name: 'Riverside', lvl: 54, cap: 6.0 } };

// ---------- chemicals
export interface Chem { k: string; name: string; short: string; form: string; cap: number; unit: string; lvl: number; use: number; dose: (st: PlantState) => boolean; dueOrder: string; price: number; supplier: string }
export const CHEM: Chem[] = [
  { k: 'alum', name: 'Aluminium sulphate', short: 'Alum', form: 'Liquid, 48 %', cap: 30000, unit: 'L', lvl: 20, use: 980, dose: (st) => st.eq['DP-201'].on || st.eq['DP-202'].on, dueOrder: 'Mon 14 Dec', price: 0.34, supplier: 'Northfield Chemicals' },
  { k: 'hypo', name: 'Sodium hypochlorite', short: 'Hypo', form: '12.5 % solution', cap: 20000, unit: 'L', lvl: 62, use: 680, dose: (st) => st.eq['DP-501'].on || st.eq['DP-502'].on, dueOrder: 'Thu 17 Dec', price: 0.29, supplier: 'Aquachem Supplies' },
  { k: 'lime', name: 'Hydrated lime', short: 'Lime', form: 'Powder silo', cap: 12000, unit: 'kg', lvl: 48, use: 310, dose: (st) => st.eq['DP-201'].on || st.eq['DP-202'].on, dueOrder: 'Tue 22 Dec', price: 0.21, supplier: 'Calder Lime Works' },
  { k: 'poly', name: 'Polymer coagulant aid', short: 'Polymer', form: 'Powder bags', cap: 2000, unit: 'kg', lvl: 71, use: 40, dose: (st) => st.eq['MX-201'].on, dueOrder: 'Mon 4 Jan', price: 3.8, supplier: 'Aquachem Supplies' },
];

export const HO_CHECKS = ['Walked the chlorine room: no smell, leak detector green', 'Checked generator: diesel level, oil and battery', 'Looked at every filter in the gallery', 'Took the 14:00 final water sample', 'Read the alum and hypo tank gauges', 'Gate, fence and intake screen secure'];

// ---------- people and work orders
/** [initials, name, avatar background, avatar foreground] */
export type Person = [string, string, string, string];
export const PEOPLE: Person[] = [['KA', 'Kemi Adeyemi', '#E6ECFE', '#1F4DEB'], ['RM', 'Ravi Menon', '#EFE7FA', '#5A3A99'], ['TB', 'Tunde Bello', '#E2F5EA', '#17642F'], ['LF', 'Lena Fischer', '#F7ECDD', '#7A4413']];
export const PEO: Record<string, Person> = { KA: PEOPLE[0], RM: PEOPLE[1], TB: PEOPLE[2], LF: PEOPLE[3], DO: ['DO', 'Daniel Osei', '#F1F1F1', '#4A4A4A'] };

type WoInput = Partial<WorkOrder> & Pick<WorkOrder, 'id' | 'title' | 'asset' | 'type' | 'pri' | 'status' | 'who' | 'due' | 'today' | 'est' | 'raised' | 'desc'>;
export const makeWo = (o: WoInput): WorkOrder => ({ iso: [], isoNone: 'No isolation needed for this job.', steps: [], reads: [], parts: [], notes: [], done: {}, isoDone: {}, vals: {}, ...o });

export const WOS: WorkOrder[] = [
  makeWo({ id: 'WO-1190', title: 'Check high-lift pump 3 vibration', asset: 'HLP-03', type: 'Corrective', pri: 'High', status: 'open', who: 'KA', due: 'Today 18:00', today: true, est: '2 h', raised: '07:58 by R. Menon',
    desc: 'Vibration on HLP-03 reached 4.1 mm/s on its last run, against a 4.5 mm/s alarm and 7.1 mm/s trip. The pump is held in Manual as standby cover is thin while F3 is out. Find the cause before it goes back to Auto.',
    iso: [['Isolate HLP-03 at MCC-2, breaker Q12', 'Lock and tag'], ['Close suction valve V-31', 'Chain and tag'], ['Close discharge valve V-32', 'Chain and tag'], ['Prove dead with a start attempt at the local station', 'Must not start']],
    steps: ['Apply all isolation points and prove dead', 'Check coupling alignment with the laser tool', 'Inspect drive-end and non-drive-end bearings for noise, heat and grease', 'Check foundation bolt torque (210 Nm)', 'Remove isolation, run 15 min in Manual at 75 %', 'Record readings below'],
    reads: [['Vibration, drive end', 'mm/s', null, 4.5], ['Vibration, non-drive end', 'mm/s', null, 4.5], ['Bearing temperature, drive end', '°C', null, 80]],
    parts: [['Coupling element, size 5', 'CP-5-220', '1', 'In stock · bin B-14', 'ok']],
    notes: [['07:58', 'R. Menon', 'Raised after the 07:50 pre-alarm. Pump stopped and held in Manual.'], ['08:15', 'Supervisor', 'Reassigned to Kemi for this afternoon.']] }),
  makeWo({ id: 'WO-1191', title: 'Backwash Filter 4 and inspect the media', asset: 'F-404', type: 'Corrective', pri: 'High', status: 'open', who: 'KA', due: 'Today 16:00', today: true, est: '1 h', raised: '13:40 by PLC alarm',
    desc: 'F4 passed its 2.20 m backwash point at 13:30 and the automatic backwash was held because F3 is out. Run the backwash from the Equipment screen, then inspect the bed.', isoNone: 'No isolation needed. The PLC isolates the filter during the backwash sequence.',
    steps: ['Start the backwash from the Equipment screen and watch all 6 steps', 'Look for mudballs, cracking or media loss on the surface', 'Check media depth at 3 points', 'Confirm F4 is back in service in Auto'],
    reads: [['Headloss after backwash', 'm', null, 0.6], ['Media depth, centre', 'mm', 680, 760], ['Turbidity 15 min after return', 'NTU', null, 0.2]],
    notes: [['13:40', 'PLC', 'Raised automatically from the headloss alarm.']] }),
  makeWo({ id: 'WO-1186', title: 'Calibrate raw water turbidity analyser AT-101', asset: 'AT-101', type: 'Calibration', pri: 'Medium', status: 'open', who: 'KA', due: 'Today', today: true, est: '45 min', raised: 'Planned, 30-day cycle',
    desc: 'Monthly calibration. Raw water is running high after the rain, so clean the cell well before checking against the standard.', isoNone: 'Analyser only. No isolation needed. Expect a 20-minute gap in raw turbidity data.',
    steps: ['Clean the measuring cell and lens', 'Check against the 40 NTU standard', 'Adjust if the error is over ±2 %', 'Log the calibration on the Devices screen'],
    reads: [['As found at 40 NTU', 'NTU', 39.2, 40.8], ['As left at 40 NTU', 'NTU', 39.2, 40.8]],
    parts: [['Formazin standard 40 NTU', 'STD-40', '1', 'In stock · lab', 'ok']] }),
  makeWo({ id: 'WO-1182', title: 'Filter 3 media top-up', asset: 'F-403', type: 'Planned', pri: 'High', status: 'progress', who: 'TB', due: 'Today 17:00', today: true, est: '8 h', raised: '2 Dec by L. Fischer',
    desc: 'Media depth on F3 is 610 mm against 700 mm design after two years of backwash losses. Top up with 0.6–1.2 mm sand and run two conditioning backwashes before return.',
    iso: [['Close and lock F3 inlet valve FV-431', 'Lock and tag'], ['Close and lock F3 outlet valve FV-432', 'Lock and tag'], ['Isolate backwash valves at panel FP-3', 'Lock and tag']],
    isoDone: { 0: 'T. Bello · 08:10', 1: 'T. Bello · 08:12', 2: 'T. Bello · 08:15' },
    steps: ['Drain F3 and confirm isolation', 'Measure media depth at 5 points', 'Place sand in 200 mm lifts', 'Level the surface', 'Run 2 conditioning backwashes', 'Return to service and check turbidity'],
    done: { 0: 1, 1: 1, 2: 1 },
    reads: [['Media depth after top-up', 'mm', 690, 720]],
    parts: [['Filter sand 0.6–1.2 mm', 'SND-0612', '2.4 t', 'Delivered to filter hall', 'ok']],
    notes: [['08:15', 'T. Bello', 'Isolation applied, F3 drained.'], ['11:40', 'T. Bello', 'Depth before top-up 600–620 mm. First 1.2 t placed.']] }),
  makeWo({ id: 'WO-1188', title: 'Replace battery on sludge lagoon level LT-702', asset: 'LT-702', type: 'Corrective', pri: 'Medium', status: 'open', who: 'RM', due: 'Tomorrow', today: false, est: '30 min', raised: '11:05 by K. Adeyemi',
    desc: 'LT-702 stopped reporting at 11:19 with a flat battery. The lagoon is at 82 %, so check the level by eye until the sensor is back.',
    steps: ['Collect battery pack from stores', 'Replace the pack and reseal the housing', 'Confirm it joins the LoRaWAN gateway LNS-1', 'Compare its reading with the staff gauge'],
    reads: [['Staff gauge level', '%', null, null]],
    parts: [['Lithium battery pack 3.6 V', 'BAT-36-19', '1', 'In stock · bin E-03', 'ok']] }),
  makeWo({ id: 'WO-1175', title: 'Service clearwell inlet valve V-12 actuator', asset: 'V-12', type: 'Corrective', pri: 'Low', status: 'waiting', who: 'LF', due: 'Fri 18 Dec', today: false, est: '3 h', raised: '27 Nov by PLC alarm',
    desc: 'V-12 takes 14 s to close against an 8 s spec. The gearbox seal is weeping. Replace the seal kit and re-stroke the valve.',
    iso: [['Isolate actuator supply at DB-4, way 7', 'Lock and tag'], ['Set V-12 to Manual and hold at 65 % with the handwheel', 'Tag']],
    steps: ['Apply isolation', 'Replace gearbox seal kit', 'Refill gearbox oil', 'Stroke test open and close', 'Record close time'],
    reads: [['Close time after service', 's', null, 8]],
    parts: [['Actuator gearbox seal kit', 'SK-AUMA-12', '1', 'Ordered · due 16 Dec', 'wait']],
    notes: [['27 Nov', 'L. Fischer', 'Seal kit ordered. Valve still works, monitor close time.']] }),
  makeWo({ id: 'WO-1170', title: 'Calibrate chlorine analyser CL-2', asset: 'AT-502', type: 'Calibration', pri: 'Medium', status: 'done', who: 'LF', due: 'Done 06:40', today: true, est: '40 min', raised: 'Planned, 30-day cycle',
    desc: 'Drift alarm on CL-2 at 06:05. Recalibrated against a DPD grab sample.', steps: ['Take DPD grab sample', 'Compare with CL-2', 'Adjust and log'], done: { 0: 1, 1: 1, 2: 1 },
    reads: [['DPD grab sample', 'mg/L', null, null], ['CL-2 as left', 'mg/L', null, null]], vals: { 0: '0.81', 1: '0.81' },
    notes: [['06:40', 'L. Fischer', 'Drift −0.08 mg/L corrected. Closed.']] }),
  makeWo({ id: 'WO-1168', title: 'Weekly chemical store inspection', asset: 'Site', type: 'Inspection', pri: 'Low', status: 'done', who: 'TB', due: 'Done Thu', today: false, est: '1 h', raised: 'Planned, weekly',
    desc: 'Bunds, eyewash stations, spill kits and tank labels.', steps: ['Check bunds are dry', 'Test eyewash stations', 'Check spill kits', 'Check tank labels'], done: { 0: 1, 1: 1, 2: 1, 3: 1 },
    notes: [['Thu 10:20', 'T. Bello', 'All fine. Spill kit 2 restocked.']] }),
];

// ---------- alarms
export interface Alarm { id: string; sev: Severity; title: string; stage: StageKey; when: string; open: boolean; by?: string }
export const STATIC_ALARMS: Alarm[] = [
  { id: 'a2', sev: 'High', title: 'Raw water turbidity is high (52 NTU peak)', stage: 'intake', when: '10:10', open: true },
  { id: 'a3', sev: 'Medium', title: 'Alum stock is under 7 days', stage: 'coag', when: '11:40', open: true },
  { id: 'a4', sev: 'Low', title: 'High-lift pump 3 vibration rising', stage: 'dist', when: '07:55', open: true },
  { id: 'a5', sev: 'Low', title: 'Clearwell inlet valve V-12 is slow to close', stage: 'cw', when: 'Yesterday', open: true },
  { id: 'b1', sev: 'Medium', title: 'Chlorine analyser CL-2 drifted', stage: 'dis', when: '06:20', open: false, by: 'Fixed by L. Fischer' },
  { id: 'b2', sev: 'Low', title: 'Sludge lagoon 2 is 82 % full', stage: 'settle', when: 'Yesterday', open: false, by: 'Seen by L. Fischer' },
];
export const SEVDOT: Record<Severity, string> = { High: '#E5395C', Medium: '#E8A33B', Low: '#C4C4C4' };

// ---------- sensors: live values come from the plant model
export interface Sensor {
  id: string; name: string; u: StageKey; unit: string; dp: number; hi?: number; lo?: number; due: number | null;
  fw?: string; fwNew?: string; via: string; model: string; v: (M: Model, st: PlantState) => number; max: number;
  offline?: boolean; stale?: boolean; battery?: string;
}
export const SN: Sensor[] = [
  { id: 'AT-101', name: 'Raw water turbidity', u: 'intake', unit: 'NTU', dp: 0, hi: 40, due: 0, fw: '2.8.1', fwNew: '2.9.0', via: 'GW-1 · Modbus TCP', model: 'Laser turbidimeter', v: () => 44, max: 60 },
  { id: 'FT-101', name: 'Raw water flow', u: 'intake', unit: 'ML/d', dp: 1, due: 64, via: 'RTU-1 · 4–20 mA', model: 'Magnetic flow meter DN600', v: (M) => M.raw, max: 50 },
  { id: 'LT-101', name: 'Intake wet-well level', u: 'intake', unit: 'm', dp: 1, lo: 1.2, due: 120, via: 'RTU-1 · 4–20 mA', model: 'Radar level sensor', v: (M) => (M.raw > 0 ? 2.8 : 3.4), max: 4 },
  { id: 'AT-201', name: 'Raw water pH', u: 'coag', unit: 'pH', dp: 1, due: 5, via: 'GW-2 · Modbus TCP', model: 'pH electrode', v: () => 7.1, max: 14 },
  { id: 'FT-201', name: 'Alum dose flow', u: 'coag', unit: 'L/h', dp: 0, due: 40, via: 'GW-2 · Modbus TCP', model: 'Magnetic flow meter DN15', v: (_M, st) => (st.eq['DP-201'].on ? st.eq['DP-201'].sp : st.eq['DP-202'].on ? st.eq['DP-202'].sp : 0) * 1.17, max: 60 },
  { id: 'LT-202', name: 'Alum tank level', u: 'coag', unit: '%', dp: 0, lo: 25, due: 90, via: 'GW-2 · Modbus TCP', model: 'Ultrasonic level sensor', v: () => 20, max: 100 },
  { id: 'AT-302', name: 'Settled water turbidity', u: 'settle', unit: 'NTU', dp: 1, hi: 2, due: 3, fw: '2.8.1', fwNew: '2.9.0', via: 'GW-1 · Modbus TCP', model: 'Laser turbidimeter', v: (M) => (M.alum || M.raw === 0 ? 1.5 : 3.4), max: 4 },
  { id: 'LT-702', name: 'Sludge lagoon level', u: 'settle', unit: '%', dp: 0, due: 200, offline: true, battery: '0 %', via: 'LNS-1 · LoRaWAN', model: 'Battery radar sensor', v: () => 82, max: 100 },
  { id: 'DPT-404', name: 'Filter 4 headloss', u: 'filt', unit: 'm', dp: 2, hi: 2.2, due: 30, via: 'GW-1 · Modbus TCP', model: 'Differential pressure sensor', v: (_M, st) => (st.eq['F-404'].st === 'svc' ? st.eq['F-404'].hl : 0), max: 3 },
  { id: 'AT-401', name: 'Filtered water turbidity', u: 'filt', unit: 'NTU', dp: 2, hi: 0.2, due: 6, fw: '2.8.1', fwNew: '2.9.0', via: 'GW-1 · Modbus TCP', model: 'Low-range turbidimeter', v: () => 0.11, max: 0.4 },
  { id: 'AT-501', name: 'Free chlorine, analyser 1', u: 'dis', unit: 'mg/L', dp: 2, lo: 0.5, hi: 1.0, due: 21, via: 'GW-1 · Modbus TCP', model: 'Chlorine sensor', v: (_M, st) => st.cl, max: 1.2 },
  { id: 'AT-502', name: 'Free chlorine, analyser 2', u: 'dis', unit: 'mg/L', dp: 2, lo: 0.5, hi: 1.0, due: 30, via: 'GW-1 · Modbus TCP', model: 'Chlorine sensor', v: (_M, st) => Math.max(0, st.cl - 0.01), max: 1.2 },
  { id: 'AT-503', name: 'Final water turbidity', u: 'dis', unit: 'NTU', dp: 2, hi: 0.3, due: 12, via: 'GW-1 · Modbus TCP', model: 'Low-range turbidimeter', v: () => 0.14, max: 0.4 },
  { id: 'LT-601', name: 'Clearwell level', u: 'cw', unit: '%', dp: 0, lo: 40, due: 150, via: 'GW-1 · Modbus TCP', model: 'Radar level sensor', v: (_M, st) => st.level, max: 100 },
  { id: 'FT-601', name: 'Flow to town', u: 'dist', unit: 'ML/d', dp: 1, due: 64, via: 'GW-1 · Modbus TCP', model: 'Magnetic flow meter DN800', v: (M) => M.out, max: 50 },
  { id: 'PT-602', name: 'Town pressure, Hill Road', u: 'dist', unit: 'bar', dp: 1, lo: 3, due: 80, stale: true, battery: '64 %', via: 'LNS-1 · LoRaWAN', model: 'Battery pressure logger', v: (M) => (M.out > 0 ? 3.6 + M.out / 41.8 : 1.2), max: 8 },
  { id: 'VT-603', name: 'High-lift pump 3 vibration', u: 'dist', unit: 'mm/s', dp: 1, hi: 4.5, due: null, battery: '88 %', via: 'LNS-1 · LoRaWAN', model: 'Wireless vibration sensor', v: (_M, st) => (st.eq['HLP-03'].on ? 4.3 : 0), max: 7.1 },
  { id: 'EM-001', name: 'Site power use', u: 'site', unit: 'kW', dp: 0, due: null, via: 'GW-1 · Modbus TCP', model: 'Power meter', v: (M) => 90 + M.raw * 6 + M.out * 7, max: 900 },
];
export const SNB: Record<string, Sensor> = Object.fromEntries(SN.map((s) => [s.id, s]));

/** Alarm limits: [key, name, unit, low, high] */
export const LIMS: [string, string, string, string, string][] = [['AT-101', 'Raw water turbidity', 'NTU', '', '40'], ['DPT-40x', 'Filter headloss', 'm', '', '2.20'], ['AT-503', 'Final water turbidity', 'NTU', '', '0.30'], ['AT-50x', 'Free chlorine', 'mg/L', '0.50', '1.00'], ['LT-601', 'Clearwell level', '%', '40', '95'], ['PT-602', 'Town pressure', 'bar', '3.0', '6.5']];
/** Notification preferences: [label, note, default] */
export const PREFS: [string, string, boolean][] = [['High-priority alarms by text message', 'To my phone ending 0142, when I am on call', true], ['Medium alarms as phone notifications', 'Only during my shift', true], ['Work orders assigned to me', 'Phone notification', true], ['Calibrations due this week', 'Monday morning email', true], ['End-of-shift summary', 'Email at 18:30', false]];
export const ROLES_TXT: [string, string][] = [['Operator', 'Sees everything, acknowledges alarms, starts and stops single machines.'], ['Technician', 'Everything an operator does, plus setpoints, lockouts, calibration and work orders. Proposes alarm limit changes.'], ['Supervisor', 'Everything a technician does, plus approves alarm limits.'], ['Admin', 'Everything, including plant-wide control, the interlock override and users.']];
