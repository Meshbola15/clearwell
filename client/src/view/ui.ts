// UI-only state: what this browser tab is looking at and editing. Plant state lives on the server.
import type { Command, CommandResult, EqAction, PlantState, UnitKey, User } from '../../../shared/types';

export type Page = 'ov' | 'sn' | 'al' | 'wo' | 'pc' | 'st' | 'tr' | 'wq' | 'nw' | 'mt' | 'en' | 'ch' | 'ho' | 'rp';
export const PAGES: Page[] = ['ov', 'sn', 'al', 'wo', 'pc', 'st', 'tr', 'wq', 'nw', 'mt', 'en', 'ch', 'ho', 'rp'];

/** A plant-control confirmation (or refusal) shown inline. */
export interface Pcf {
  title: string;
  impact: string;
  btn: string;
  btnCls: string;
  cls: string;
  needReason?: boolean;
  go: () => void;
}

export interface Pending { id: string; action: EqAction; val?: number }

export interface UiState {
  page: Page;
  /** Whether the browser is showing the app full screen. */
  fullscreen: boolean;
  // overview drawing
  zoom: UnitKey | null;
  item: string | null;
  // equipment commands
  pend: Pending | null;
  drafts: Record<string, number>;
  blocked: Record<string, string>;
  // plant control
  pcf: Pcf | null;
  ovReason: string;
  holding: boolean;
  tgt: number | null;
  // settings
  lim: Record<string, [string, string]> | null;
  reason: string;
  stToast: string | null;
  // pages
  alTab: 'open' | 'ack';
  mtOpen: string | null;
  mcTab: 'machine' | 'plant';
  eqSel: string;
  snStage: string;
  snSel: string;
  snBusy: { id: string; text: string } | null;
  snToast: { id: string; text: string; bad?: boolean } | null;
  calOpen: boolean;
  cal: { ref: string; found: string; left: string };
  techOpen: boolean;
  woTab: 'mine' | 'open' | 'waiting' | 'done';
  woSel: string;
  note: string;
  woToast: { id: string; text: string } | null;
  /** Readings typed into work orders, keyed `${woId}:${index}`, until the server echoes them. */
  woVals: Record<string, string>;
  trRange: '24h' | '7d';
  hv: { k: string; i: number } | null;
  wqLog: boolean;
  wqForm: { pt: string; cl: string; tu: string };
  nwSel: string;
  /** The zone the network map is zoomed into, and the street or building picked in it. */
  nwZoom: string | null;
  nwPick: string | null;
  /** The zone just zoomed out of, so the map can animate back from it. */
  nwOut: string | null;
  pwCf: boolean;
  chSel: string;
  hoNote: string;
  rpPeriod: 'week' | 'month';
  rpToast: string | null;
  /** A refused command that has no other place to show its reason. */
  err: string | null;
  // settings: account
  acct: { cur: string; next: string; again: string };
  acctBusy: boolean;
  acctMsg: { text: string; bad: boolean } | null;
  resetCf: boolean;
}

export const initialUi = (): UiState => ({
  page: 'ov', fullscreen: false, zoom: null, item: null, pend: null, drafts: {}, blocked: {}, pcf: null, ovReason: '', holding: false, tgt: null,
  lim: null, reason: '', stToast: null, alTab: 'open', mtOpen: null, mcTab: 'machine', eqSel: 'P-101', snStage: 'attn', snSel: 'AT-101', snBusy: null, snToast: null,
  calOpen: false, cal: { ref: '', found: '', left: '' }, techOpen: false, woTab: 'open', woSel: 'WO-1190', note: '', woToast: null, woVals: {},
  trRange: '24h', hv: null, wqLog: false, wqForm: { pt: 'Hill Road tap', cl: '', tu: '' }, nwSel: 'z2', nwZoom: null, nwPick: null, nwOut: null, pwCf: false, chSel: 'alum', hoNote: '',
  rpPeriod: 'week', rpToast: null, err: null,
  acct: { cur: '', next: '', again: '' }, acctBusy: false, acctMsg: null, resetCf: false,
});

export type UiPatch = Partial<UiState> | ((u: UiState) => Partial<UiState>);

/** Everything buildView needs from the app. */
export interface Ctx {
  /** Who is signed in. Decides what this tab offers; the server enforces it. */
  user: User;
  signOut: () => void;
  S: PlantState;
  U: UiState;
  set: (p: UiPatch) => void;
  cmd: (c: Command) => Promise<CommandResult>;
  /** Latest state, for closures that run later (timers, stored confirmations). */
  latest: () => { S: PlantState; U: UiState };
  hold: { timer: number | null; fired: boolean };
}

/** Scroll a detail panel into view on narrow screens, where it sits below the list. */
export const jump = (id: string) => {
  if (window.innerWidth < 1000) document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};
