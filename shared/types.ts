// Types shared by the Clearwell server and client.

export type Role = 'admin' | 'tech';

/** A person who can sign in. `id` is their initials, as used on work orders. */
export interface User { id: string; username: string; name: string; short: string; role: Role; title: string }
export type UnitKey = 'intake' | 'coag' | 'settle' | 'filt' | 'dis' | 'cw' | 'dist';
export type StageKey = UnitKey | 'site';
export type EqType = 'motor' | 'vfd' | 'dose' | 'clar' | 'filter' | 'valve';
export type FilterState = 'svc' | 'off' | 'bw';
export type EqAction = 'on' | 'off' | 'sp' | 'svc' | 'svcoff' | 'bw' | 'lock' | 'unlock';
export type PlantMode = 'auto' | 'manual' | 'stopped' | 'estop';
export type WoStatus = 'open' | 'progress' | 'waiting' | 'done';
export type Priority = 'High' | 'Medium' | 'Low';
export type Severity = 'High' | 'Medium' | 'Low';
export type PowerSource = 'grid' | 'gen';

export interface Loto { by: string; wo: string; why: string }

/** Live state of one machine. */
export interface EqLive {
  on: boolean;
  sp: number;
  st: FilterState;
  hl: number;
  man: boolean;
  loto: Loto | null;
}

export interface SnLive {
  status: 'online' | 'offline' | 'stale';
  due: number | null;
  fw?: string;
  fwNew?: string;
  seen: string;
}

/** [time, by, text] */
export type WoNote = [string, string, string];

export interface WoLive {
  status: WoStatus;
  who: string;
  done: Record<number, 1>;
  iso: Record<number, string>;
  vals: Record<number, string>;
  notes: WoNote[];
}

/** [label, unit, low limit, high limit] */
export type WoReading = [string, string, number | null, number | null];

export interface WorkOrder {
  id: string;
  title: string;
  asset: string;
  type: string;
  pri: Priority;
  status: WoStatus;
  who: string;
  due: string;
  today: boolean;
  est: string;
  raised: string;
  desc: string;
  iso: [string, string][];
  isoNone: string;
  steps: string[];
  reads: WoReading[];
  parts: [string, string, string, string, string][];
  notes: WoNote[];
  done: Record<number, 1>;
  isoDone: Record<number, string>;
  vals: Record<number, string>;
}

/** [clock seconds, by, text, equipment id] */
export type LogEntry = [number, string, string, string];

export interface Sample { id: string; pt: string; t: string; by: string; cl: string; tu: string; bact: string; ok: boolean }

export interface ReportExport { name: string; t: string; by: string }

export interface Sequence { kind: 'up' | 'down'; i: number; steps: string[] }

export interface Override { until: number; by: string; reason: string }

/** Everything the server owns. The client receives this over SSE. */
export interface PlantState {
  eq: Record<string, EqLive>;
  sn: Record<string, SnLive>;
  wo: Record<string, WoLive>;
  wos: WorkOrder[];
  limSaved: Record<string, [string, string]>;
  pending: Record<string, 1>;
  prefs: boolean[];
  esc: string;
  busy: Record<string, 1>;
  confirmOn: boolean;
  ov: Override | null;
  mode: PlantMode;
  estop: boolean;
  seq: Sequence | null;
  tgtSet: number;
  level: number;
  cl: number;
  today: number;
  clock: number;
  bw: Record<string, number>;
  log: LogEntry[];
  acked: Record<string, string>;
  ordered: Record<string, boolean>;
  wqSamples: Sample[];
  leakWo: string | null;
  power: PowerSource;
  pwBusy: boolean;
  pwSince: number | null;
  diesel: number;
  hoChecks: Record<number, 1>;
  hoSigned: { by: string; t: string; note: string } | null;
  rpExports: ReportExport[];
}

/** Commands the client can send. Every command carries the role of who is signed in. */
export type Command =
  | { type: 'eq'; id: string; action: EqAction; val?: number }
  | { type: 'eqAuto'; id: string }
  | { type: 'stage'; u: UnitKey; on: boolean }
  | { type: 'estop' }
  | { type: 'estopReset' }
  | { type: 'seq'; kind: 'up' | 'down' }
  | { type: 'mode'; mode: 'auto' | 'manual' }
  | { type: 'allAuto' }
  | { type: 'target'; tgt: number }
  | { type: 'confirm'; on: boolean }
  | { type: 'override'; on: boolean; reason?: string }
  | { type: 'ack'; id: string }
  | { type: 'order'; k: string }
  | { type: 'snPing'; id: string }
  | { type: 'snRestart'; id: string }
  | { type: 'snCal'; id: string }
  | { type: 'woNew'; eqId: string }
  | { type: 'woLeak'; zone: string }
  | { type: 'woStatus'; id: string; action: 'start' | 'finish' | 'pause' | 'parts' | 'reopen' }
  | { type: 'woIso'; id: string; i: number }
  | { type: 'woStep'; id: string; i: number }
  | { type: 'woVal'; id: string; i: number; value: string }
  | { type: 'woNote'; id: string; text: string }
  | { type: 'wqSample'; pt: string; cl: number; tu: number }
  | { type: 'power' }
  | { type: 'hoCheck'; i: number }
  | { type: 'hoSign'; note: string }
  | { type: 'hoReopen' }
  | { type: 'rpExport'; kind: 'pdf' | 'csv'; period: 'week' | 'month' }
  | { type: 'rpEmail'; period: 'week' | 'month' }
  | { type: 'limits'; lim: Record<string, [string, string]>; reason: string }
  | { type: 'pref'; i: number; on: boolean }
  | { type: 'esc'; value: string }
  | { type: 'reset' };

export interface CommandResult {
  ok: boolean;
  /** Why the command was refused (interlock, permission, validation). */
  error?: string;
  /** Command-specific result: a new work order id, or [message, isBad] for sensor actions. */
  result?: unknown;
}
