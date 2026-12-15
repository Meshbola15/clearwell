// Moves the water in the plant drawing: tank surfaces, silt, pipe flow, the camera and the drop you can follow.
// React owns the drawing and its states. This only writes to elements marked data-*, one frame at a time.
import type { UnitKey } from '../../../shared/types';

/** Drawing units. The stage shows x 0–1500 and y -50–590. */
export const VW = 1500, VH = 640, Y0 = -50;

/** What the plant is doing now, as far as the water is concerned. Flows are ML/d. */
export interface Sim {
  raw: number; clar: number; fil: number; cwin: number; out: number; sl: number; rc: number;
  alum: boolean; hypo: boolean; mixer: boolean;
  fm: boolean[]; clarOn: boolean[]; filters: ('svc' | 'off' | 'bw')[]; hlp: boolean[];
  /** Clearwell level, %. */
  level: number;
  /** Free chlorine leaving the contact tank, mg/L. */
  cl: number;
  /** Turbidity of raw, settled and final water, NTU. */
  ntu: [number, number, number];
}

/** [x, y, w, h] of the unit to zoom into, or null for the whole plant. */
export type Focus = { u: UnitKey; box: [number, number, number, number]; drawer: boolean } | null;

export interface TourTick { stage: number; progress: number; ntu: number; cl: number | null }

type Pt = [number, number];
type Liquid = 'raw' | 'settled' | 'clean' | 'waste';

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => { const x = clamp(t, 0, 1); return x * x * (3 - 2 * x); };
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

// ---------- paths

/** A polyline with rounded corners, sampled so any distance along it can be looked up. */
class Route {
  readonly pts: Pt[] = [];
  readonly at: number[] = [0];
  readonly len: number;
  constructor(src: [number, number, number?][]) {
    src.forEach((p, i) => {
      const a = src[i - 1], b = src[i + 1], r = p[2] ?? 5;
      if (!a || !b || r <= 0) { this.pts.push([p[0], p[1]]); return; }
      const da = Math.hypot(a[0] - p[0], a[1] - p[1]), db = Math.hypot(b[0] - p[0], b[1] - p[1]);
      const ra = Math.min(r, da / 2) / (da || 1), rb = Math.min(r, db / 2) / (db || 1);
      const s: Pt = [mix(p[0], a[0], ra), mix(p[1], a[1], ra)], e: Pt = [mix(p[0], b[0], rb), mix(p[1], b[1], rb)];
      for (let k = 0; k <= 8; k++) {
        const t = k / 8, u = 1 - t;
        this.pts.push([u * u * s[0] + 2 * u * t * p[0] + t * t * e[0], u * u * s[1] + 2 * u * t * p[1] + t * t * e[1]]);
      }
    });
    for (let i = 1; i < this.pts.length; i++) this.at.push(this.at[i - 1] + Math.hypot(this.pts[i][0] - this.pts[i - 1][0], this.pts[i][1] - this.pts[i - 1][1]));
    this.len = this.at[this.at.length - 1];
  }
  /** [x, y, direction x, direction y] at distance s. */
  pos(s: number): [number, number, number, number] {
    const d = clamp(s, 0, this.len);
    let lo = 0, hi = this.at.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (this.at[m] <= d) lo = m; else hi = m; }
    const a = this.pts[lo], b = this.pts[hi], l = this.at[hi] - this.at[lo] || 1, t = (d - this.at[lo]) / l;
    return [mix(a[0], b[0], t), mix(a[1], b[1], t), (b[0] - a[0]) / l, (b[1] - a[1]) / l];
  }
}

// ---------- tank surfaces: a row of springs that pass waves to each other

const STEP = 4;

class Basin {
  readonly n: number;
  readonly h: Float32Array;
  readonly v: Float32Array;
  y: number;
  lift: number;
  fill: SVGPathElement | null = null;
  surf: SVGPathElement | null = null;
  clip: SVGPathElement | null = null;
  readonly u: UnitKey; readonly x0: number; readonly x1: number; rest: number; readonly bot: number; readonly calm: number;
  constructor(u: UnitKey, x0: number, x1: number, rest: number, bot: number, calm = 1) {
    this.u = u; this.x0 = x0; this.x1 = x1; this.rest = rest; this.bot = bot; this.calm = calm;
    this.n = Math.max(5, Math.round((x1 - x0) / STEP) + 1);
    this.h = new Float32Array(this.n);
    this.v = new Float32Array(this.n);
    this.y = rest;
    this.lift = 1;
  }
  col(x: number) { return clamp(Math.round(((x - this.x0) / (this.x1 - this.x0)) * (this.n - 1)), 0, this.n - 1); }
  has(x: number) { return x >= this.x0 && x <= this.x1; }
  top(x: number) { return this.y + this.h[this.col(x)]; }
  poke(x: number, force: number) {
    const c = this.col(x);
    for (let i = -2; i <= 2; i++) if (this.v[c + i] !== undefined) this.v[c + i] += force * (1 - Math.abs(i) * 0.3);
  }
  step() {
    const { h, v, n } = this;
    for (let i = 0; i < n; i++) v[i] += (h[Math.max(0, i - 1)] + h[Math.min(n - 1, i + 1)] - 2 * h[i]) * 0.16 - h[i] * 0.012 - v[i] * 0.03;
    for (let i = 0; i < n; i++) h[i] = clamp(h[i] + v[i], -9, 9);
  }
  draw(t: number) {
    const { n, x0, x1 } = this, w = (x1 - x0) / (n - 1);
    const y = (i: number) => {
      const x = x0 + i * w;
      return Math.min(this.bot, this.y + this.h[i] + (Math.sin(x * 0.11 + t * 1.5) * 0.7 + Math.sin(x * 0.23 - t * 2.1) * 0.4) * this.calm);
    };
    let d = `M${x0} ${y(0).toFixed(2)}`;
    for (let i = 1; i < n - 1; i++) {
      const a = y(i), b = y(i + 1), x = x0 + i * w;
      d += `Q${x.toFixed(1)} ${a.toFixed(2)} ${(x + w / 2).toFixed(1)} ${((a + b) / 2).toFixed(2)}`;
    }
    d += `L${x1} ${y(n - 1).toFixed(2)}`;
    this.surf?.setAttribute('d', d);
    const full = `${d}V${this.bot}H${x0}Z`;
    this.fill?.setAttribute('d', full);
    this.clip?.setAttribute('d', full);
  }
}

const CW_BOT = 330;
const basins = (): Record<string, Basin> => ({
  river: new Basin('intake', -40, 64, 240, 420),
  intake: new Basin('intake', 135, 215, 238, 329),
  alum: new Basin('coag', 304, 356, 122, 136, 0.5),
  coag: new Basin('coag', 275, 345, 216, 329),
  floc: new Basin('settle', 395, 495, 216, 329),
  cl1: new Basin('settle', 546, 590, 206, 330, 0.6),
  cl2: new Basin('settle', 600, 644, 206, 330, 0.6),
  cl3: new Basin('settle', 654, 698, 206, 330, 0.6),
  lagoon: new Basin('settle', 552, 692, 435, 490, 0.5),
  f1: new Basin('filt', 779, 803, 204, 262, 0.7),
  f2: new Basin('filt', 815, 839, 204, 262, 0.7),
  f3: new Basin('filt', 851, 875, 204, 262, 0.7),
  f4: new Basin('filt', 887, 911, 204, 262, 0.7),
  f5: new Basin('filt', 923, 947, 204, 262, 0.7),
  f6: new Basin('filt', 959, 983, 204, 262, 0.7),
  recov: new Basin('filt', 795, 955, 454, 488, 0.6),
  hypo: new Basin('dis', 1094, 1146, 94, 136, 0.5),
  contact: new Basin('dis', 1065, 1145, 214, 329),
  cw: new Basin('cw', 1196, 1334, 218, CW_BOT, 1.3),
});

// ---------- pipes

interface Pipe { r: Route; u: UnitKey; w: number; liquid: Liquid; q: (s: Sim) => number; bits: { s: number; o: number; l: number; a: number; k: number }[] }

const pipe = (pts: Pt[], u: UnitKey, liquid: Liquid, q: Pipe['q'], w = 7): Pipe => {
  const r = new Route(pts.map(([x, y]) => [x, y, 3]));
  const n = Math.max(2, Math.round(r.len / (liquid === 'raw' || liquid === 'waste' ? 5 : 11)));
  const bits = Array.from({ length: n }, () => ({ s: Math.random() * r.len, o: rnd(-0.36, 0.36), l: rnd(3, 11), a: rnd(0.35, 0.9), k: rnd(0.75, 1.25) }));
  return { r, u, w, liquid, q, bits };
};
const pipes = (): Pipe[] => {
  const perF = (i: number) => (s: Sim) => (s.filters[i] === 'svc' ? (s.clar / Math.max(1, s.filters.filter((f) => f === 'svc').length)) * 3 : 0);
  const hl = (i: number) => (s: Sim) => (s.hlp[i] ? s.out / Math.max(1, s.hlp.filter(Boolean).length) * 1.6 : 0);
  return [
    pipe([[62, 255], [130, 255]], 'intake', 'raw', (s) => s.raw),
    pipe([[220, 255], [270, 255]], 'coag', 'raw', (s) => s.raw),
    pipe([[350, 255], [390, 255]], 'settle', 'raw', (s) => s.raw),
    pipe([[500, 255], [544, 255]], 'settle', 'raw', (s) => s.raw),
    pipe([[700, 255], [735, 255], [735, 178], [971, 178]], 'filt', 'settled', (s) => s.clar),
    ...[0, 1, 2, 3, 4, 5].flatMap((i) => [
      pipe([[791 + i * 36, 178], [791 + i * 36, 192]], 'filt', 'settled', perF(i), 4),
      pipe([[791 + i * 36, 328], [791 + i * 36, 336]], 'filt', 'clean', perF(i), 4),
    ]),
    pipe([[791, 336], [1020, 336], [1020, 255], [1060, 255]], 'filt', 'clean', (s) => s.fil),
    pipe([[1150, 255], [1190, 255]], 'cw', 'clean', (s) => s.cwin),
    pipe([[1340, 255], [1356, 255]], 'dist', 'clean', (s) => s.out),
    ...[0, 1, 2].map((i) => pipe([[1356, 255], [1356, 215 + i * 40], [1374, 215 + i * 40]], 'dist', 'clean', hl(i), i === 1 ? 4 : 5)),
    ...[0, 1, 2].map((i) => pipe([[1396, 215 + i * 40], [1414, 215 + i * 40], [1414, 255]], 'dist', 'clean', hl(i), i === 1 ? 4 : 5)),
    pipe([[1414, 255], [1486, 255]], 'dist', 'clean', (s) => s.out),
    pipe([[568, 330], [568, 342], [682, 342], [682, 432]], 'settle', 'waste', (s) => s.sl * 30, 4),
    pipe([[944, 336], [944, 420]], 'filt', 'waste', (s) => (s.filters.includes('bw') ? 40 : 0), 4),
    pipe([[790, 470], [742, 470], [742, 530], [245, 530], [245, 262]], 'intake', 'waste', (s) => s.rc * 22, 4),
  ];
};

/** Where the river bed is at depth y, kept just inside the drawn bank. */
const bank = (y: number) => (y < 268 ? 59 : y < 372 ? 59 - Math.pow((y - 268) / 104, 1.35) * 38 : 21 - (y - 372) * 1.4);

// ---------- things carried by the water in a tank

type Kind = 'silt' | 'swirl' | 'floc' | 'settle' | 'sink' | 'filter' | 'serp' | 'mote';
interface Bit { kind: Kind; b: string; i: number; x: number; y: number; vx: number; vy: number; r: number; a: number; p: number; k: number }

const bits = (B: Record<string, Basin>): Bit[] => {
  const out: Bit[] = [];
  const add = (kind: Kind, b: string, n: number, i = 0, r: [number, number] = [0.6, 1.3]) => {
    for (let j = 0; j < n; j++) {
      const t = B[b];
      out.push({ kind, b, i, x: rnd(t.x0 + 2, t.x1 - 2), y: rnd(t.rest + 5, t.bot - 4), vx: 0, vy: 0, r: rnd(...r), a: rnd(0.35, 0.85), p: Math.random() * 6.283, k: Math.random() });
    }
  };
  add('silt', 'river', 70, 0, [0.6, 1.6]);
  add('silt', 'intake', 64);
  add('swirl', 'coag', 70, 0, [0.6, 1.2]);
  for (let w = 0; w < 3; w++) add('floc', 'floc', 26 - w * 7, w, [0.8 + w * 0.6, 1.2 + w * 0.8]);
  for (let c = 0; c < 3; c++) add('settle', 'cl' + (c + 1), 16, c, [1, 1.9]);
  add('sink', 'lagoon', 22);
  for (let f = 0; f < 6; f++) add('filter', 'f' + (f + 1), 13, f, [0.7, 1.2]);
  add('sink', 'recov', 14);
  add('serp', 'contact', 34, 0, [0.8, 1.4]);
  add('mote', 'cw', 30, 0, [0.6, 1.5]);
  for (const q of out) if (q.kind === 'serp') q.p = Math.random() * SERP.len;
  return out;
};

const SERP = new Route([[1065, 255, 0], [1074, 236, 8], [1074, 313, 9], [1094, 313, 9], [1094, 226, 9], [1116, 226, 9], [1116, 313, 9], [1137, 313, 9], [1137, 255, 8], [1145, 255, 0]]);
const WHEELS = [418, 445, 472];

// ---------- the drop's trip through the plant

/** Waypoints [x, y, corner radius] for each stage. `f` is the filter it goes through and `h` the pump. */
const tripPoints = (f: number, h: number): [number, number, number][][] => {
  const fx = 791 + f * 36, hy = 215 + h * 40;
  return [
    [[-10, 268, 0], [40, 255, 20], [130, 255, 6], [158, 288, 30], [196, 290, 30], [214, 255, 14], [220, 255, 2]],
    [[270, 255, 4], [284, 256, 12], [284, 300, 14], [326, 306, 16], [334, 270, 14], [290, 262, 14], [300, 288, 14], [338, 255, 14], [350, 255, 2]],
    [[390, 255, 4], [404, 292, 14], [431, 292, 14], [431, 238, 14], [458, 238, 14], [458, 294, 14], [486, 294, 14], [490, 255, 10], [544, 255, 6], [556, 290, 14], [576, 290, 14], [582, 210, 8], [684, 210, 8], [690, 255, 10], [700, 255, 2]],
    [[735, 255, 5], [735, 178, 5], [fx, 178, 4], [fx, 336, 4], [1020, 336, 5], [1020, 255, 5], [1060, 255, 2]],
    [[1074, 238, 8], [1074, 313, 9], [1094, 313, 9], [1094, 226, 9], [1116, 226, 9], [1116, 313, 9], [1137, 313, 9], [1137, 255, 8], [1150, 255, 2]],
    [[1190, 255, 4], [1216, 296, 26], [1266, 312, 30], [1320, 296, 26], [1334, 255, 10], [1342, 255, 2]],
    [[1356, 255, 4], [1356, hy, 4], [1414, hy, 4], [1414, 255, 4], [1500, 255, 0]],
  ];
};

const INK: Record<Liquid, string> = { raw: '#5E4A2B', settled: '#FFFFFF', clean: '#FFFFFF', waste: '#6B3F12' };
/** Colour of the drop from river silt to clean water, by turbidity step. */
const DROP: [number, number, number][] = [[142, 114, 68], [99, 162, 236], [31, 77, 235]];

/** The plant fills from empty the first time it is seen, and not again until the page is reloaded. */
let filledOnce = false;

export class PlantWater {
  private B = basins();
  private P = pipes();
  private Q = bits(this.B);
  private sim: Sim;
  private raf = 0;
  private last = 0;
  private t = 0;
  private W = 0;
  private H = 0;
  private dpr = 1;
  private seen = true;
  private ro: ResizeObserver;
  private io: IntersectionObserver;
  private ctx: CanvasRenderingContext2D | null;
  private views: SVGGElement[];
  private over: HTMLElement | null;
  private reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // camera: centre, log zoom, where the centre sits across the stage, and the speed of each
  private cam = { x: 750, y: 270, z: 0, f: 0.5 };
  private vel = { x: 0, y: 0, z: 0, f: 0 };
  private focus: Focus = null;
  private lit: UnitKey | null = null;
  private dim: Record<string, number> = {};
  private ptr = { x: -999, y: -999, vx: 0, vy: 0, on: false };
  private rise: number;
  private dose = [0, 0.4].map((p) => ({ p, y: 0 }));
  private trip: { r: Route; from: number[]; s: number; play: boolean; trail: Pt[] } | null = null;
  onTour: ((t: TourTick) => void) | null = null;
  onTourEnd: (() => void) | null = null;

  private stage: HTMLElement;
  private canvas: HTMLCanvasElement;

  constructor(stage: HTMLElement, canvas: HTMLCanvasElement, sim: Sim) {
    this.stage = stage;
    this.canvas = canvas;
    this.sim = sim;
    this.ctx = canvas.getContext('2d');
    this.views = [...stage.querySelectorAll<SVGGElement>('[data-view]')];
    this.over = stage.querySelector('[data-over]');
    for (const [id, b] of Object.entries(this.B)) {
      b.fill = stage.querySelector(`[data-fill="${id}"]`);
      b.surf = stage.querySelector(`[data-surf="${id}"]`);
      b.clip = stage.querySelector(`[data-clip="${id}"]`);
    }
    this.rise = filledOnce || this.reduced ? 9 : 0;
    this.B.cw.rest = CW_BOT - sim.level * 1.5;
    this.ro = new ResizeObserver(() => this.size());
    this.ro.observe(stage);
    this.io = new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; if (this.seen) this.run(); });
    this.io.observe(stage);
    this.size();
    this.run();
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.seen = false;
    this.ro.disconnect();
    this.io.disconnect();
  }

  set(sim: Sim) { this.sim = sim; }
  look(f: Focus) { this.focus = f; }
  light(u: UnitKey | null) { this.lit = u; }

  private size() {
    const r = this.stage.getBoundingClientRect();
    this.W = r.width; this.H = r.height;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(r.width * this.dpr);
    this.canvas.height = Math.round(r.height * this.dpr);
  }

  // ----- pointer

  private toWorld(cx: number, cy: number): Pt {
    const r = this.stage.getBoundingClientRect(), k = (this.W / VW) * Math.exp(this.cam.z);
    return [(cx - r.left - this.cam.f * this.W) / k + this.cam.x, (cy - r.top - this.H / 2) / k + this.cam.y];
  }
  move(cx: number, cy: number) {
    const [x, y] = this.toWorld(cx, cy), p = this.ptr;
    if (p.on) {
      p.vx = mix(p.vx, clamp(x - p.x, -14, 14), 0.6);
      p.vy = mix(p.vy, clamp(y - p.y, -14, 14), 0.6);
      for (const b of Object.values(this.B)) {
        if (!b.has(x)) continue;
        const s = b.top(x), crossed = (p.y - s) * (y - s) < 0, near = Math.exp(-Math.abs(y - s) / 16);
        b.poke(x, crossed ? clamp(p.vy * 0.22, -1.6, 1.6) : clamp(Math.abs(p.vx) * 0.05, 0, 0.45) * near * (y > s ? -1 : 0.4));
      }
    }
    p.x = x; p.y = y; p.on = true;
  }
  leave() { this.ptr.on = false; this.ptr.x = this.ptr.y = -999; }
  /** A splash in the tank under the pointer. */
  splash(cx: number, cy: number) {
    const [x, y] = this.toWorld(cx, cy);
    for (const b of Object.values(this.B)) if (b.has(x) && y > b.y - 40 && y < b.bot + 10) b.poke(x, 2.2);
  }

  // ----- following a drop

  /** Returns whether it plays by itself; with reduced motion the stages are stepped by hand. */
  startTour(): boolean {
    const s = this.sim;
    const svc = s.filters.map((f, i) => (f === 'svc' ? i : -1)).filter((i) => i >= 0), f = svc[Math.floor(svc.length / 2)] ?? 0;
    const groups = tripPoints(f, Math.max(0, s.hlp.indexOf(true)));
    const r = new Route(groups.flat());
    // Where each stage starts: the closest sampled point to its first waypoint, looking forwards only.
    let k = 0;
    const from = groups.map(([[x, y]]) => {
      let best = k, d = 1e9;
      for (let i = k; i < r.pts.length; i++) {
        const e = Math.hypot(r.pts[i][0] - x, r.pts[i][1] - y);
        if (e < d - 0.01) { d = e; best = i; }
        else if (d < 8 && e > d + 40) break;
      }
      k = best;
      return r.at[best];
    });
    this.trip = { r, from, s: 0, play: !this.reduced, trail: [] };
    return !this.reduced;
  }
  stopTour() { this.trip = null; }
  play(on: boolean) { if (this.trip) this.trip.play = on; }
  seek(stage: number) {
    const T = this.trip;
    if (!T) return;
    const a = T.from[stage], b = T.from[stage + 1] ?? T.r.len;
    T.s = this.reduced ? (a + b) / 2 : a;
    T.trail = [];
  }

  private stepTour(dt: number) {
    const T = this.trip;
    if (!T) return;
    let stage = 0;
    T.from.forEach((d, i) => { if (T.s >= d - 0.5) stage = i; });
    const a = T.from[stage], b = T.from[stage + 1] ?? T.r.len;
    if (T.play) T.s += dt * [62, 58, 66, 72, 66, 46, 50][stage];
    const [x, y] = this.dropAt();
    if (T.play) { T.trail.push([x, y]); if (T.trail.length > 46) T.trail.shift(); }
    this.onTour?.({ stage, progress: (stage + clamp((T.s - a) / (b - a), 0, 1)) / T.from.length, ntu: this.ntuAt(x, y), cl: stage > 4 || (stage === 4 && x > 1090) ? this.sim.cl : null });
    if (T.s >= T.r.len) { this.trip = null; this.onTourEnd?.(); }
  }
  private dropAt(): Pt {
    const T = this.trip!, [x, y] = T.r.pos(T.s);
    return [x, x > 1196 && x < 1334 ? Math.max(y, this.B.cw.y + 10) : y];
  }
  /** 0 at the river, 1 once settled, 2 once filtered. */
  private clean(x: number, y: number) {
    const settled = smooth((x - 552) / 130);
    const filtered = x < 776 ? 0 : x > 1000 ? 1 : smooth((y - 262) / 62);
    return settled + filtered;
  }
  private ntuAt(x: number, y: number) {
    const [a, b, c] = this.sim.ntu, q = this.clean(x, y);
    return q <= 1 ? a * Math.pow(b / a, q) : b * Math.pow(c / b, q - 1);
  }

  // ----- one frame

  private run() {
    if (this.raf || !this.seen) return;
    this.last = performance.now();
    const loop = (now: number) => {
      this.raf = this.seen ? requestAnimationFrame(loop) : 0;
      const dt = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;
      this.frame(dt);
    };
    this.raf = requestAnimationFrame(loop);
  }

  private frame(dt: number) {
    if (!this.reduced) this.t += dt;
    this.stepTour(dt);
    this.stepCamera(dt);
    this.stepBasins(dt);
    this.stepBits(this.reduced ? 0 : dt);
    this.paint(this.reduced ? 0 : dt);
    this.ptr.vx *= 0.86; this.ptr.vy *= 0.86;
  }

  private stepCamera(dt: number) {
    const c = this.cam, v = this.vel;
    let x = 750, y = 270, z = 0, f = 0.5, w = 7.5;
    if (this.trip) {
      const s = this.W < 700 ? 2.9 : 2.5, hw = VW / 2 / s, hh = VH / 2 / s, [dx, dy] = this.dropAt();
      // The caption covers the bottom of the stage, so the drop rides a little above the middle.
      x = clamp(dx + 26, hw, VW - hw); y = clamp(dy + 26, Y0 + hh, Y0 + VH - hh); z = Math.log(s); w = 4.2;
    } else if (this.focus) {
      const b = this.focus.box;
      x = b[0] + b[2] / 2; y = b[1] + b[3] / 2; f = this.focus.drawer ? 0.33 : 0.5;
      z = Math.log(Math.min((0.62 * VW) / b[2], (0.9 * VH) / b[3], 3.2));
    }
    const to = { x, y, z, f };
    (['x', 'y', 'z', 'f'] as const).forEach((k) => {
      if (this.reduced) { c[k] = to[k]; return; }
      // Critically damped, so it can be redirected mid-move without a jump.
      const e = Math.exp(-w * dt), d = c[k] - to[k], g = v[k] + w * d;
      c[k] = to[k] + (d + g * dt) * e;
      v[k] = (v[k] - w * g * dt) * e;
    });
    const s = Math.exp(c.z), tx = c.f * VW - s * c.x, ty = Y0 + VH / 2 - s * c.y, k = this.W / VW;
    const m = `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${s.toFixed(4)})`;
    for (const g of this.views) if (g.getAttribute('transform') !== m) g.setAttribute('transform', m);
    if (this.over) this.over.style.transform = `translate(${(tx * k).toFixed(2)}px,${((ty - Y0 + s * Y0) * k).toFixed(2)}px) scale(${s.toFixed(4)})`;
  }

  private stepBasins(dt: number) {
    const { B, sim: s, t } = this;
    if (this.rise < 9) { this.rise += dt; if (this.rise > 3) { this.rise = 9; filledOnce = true; } }
    const want = CW_BOT - clamp(s.level, 0, 100) * 1.5;
    B.cw.rest = mix(B.cw.rest, want, 1 - Math.exp(-dt * 2));
    const stir = (id: string, x: number, f: number) => { if (f > 0 && Math.random() < 0.5) B[id].poke(x + rnd(-5, 5), rnd(-1, 1) * f); };
    if (!this.reduced) {
      stir('intake', 140, s.raw > 0 ? 0.35 : 0);
      stir('coag', 310, s.mixer ? 0.5 : 0);
      stir('floc', 445, s.fm.some(Boolean) ? 0.18 : 0);
      stir('contact', 1070, s.fil > 0 ? 0.25 : 0);
      stir('cw', 1202, s.cwin > 0 ? 0.35 : 0);
      stir('cw', 1328, s.out > 0 ? 0.2 : 0);
      stir('river', 30, 0.2);
      stir('recov', 944, s.filters.includes('bw') ? 1 : 0);
      s.filters.forEach((f, i) => stir('f' + (i + 1), B['f' + (i + 1)].x0 + rnd(2, 22), f === 'bw' ? 1.3 : f === 'svc' && s.clar > 0 ? 0.12 : 0));
      s.filters.forEach((f, i) => {
        const b = B['f' + (i + 1)], y = f === 'off' ? 262 : f === 'bw' ? 197 : 204;
        b.rest = mix(b.rest, y, 1 - Math.exp(-dt * 1.4));
      });
    } else s.filters.forEach((f, i) => { B['f' + (i + 1)].rest = f === 'off' ? 262 : f === 'bw' ? 197 : 204; });
    for (const b of Object.values(B)) {
      // First view: the plant fills from the river to the town.
      const r = smooth((this.rise - Math.max(0, b.x0) / 1150) / 1.1);
      b.lift = r;
      b.y = mix(b.bot, b.rest, r);
      if (!this.reduced) { b.step(); if (dt > 0.012) b.step(); }
      b.draw(t);
    }
  }

  private stepBits(dt: number) {
    const { B, sim: s, ptr: p, t } = this, f60 = dt * 60;
    for (const q of this.Q) {
      const b = B[q.b];
      let ax = 0, ay = 0;
      if (p.on && b.has(p.x)) {
        const d = Math.hypot(q.x - p.x, q.y - p.y);
        if (d < 34) { const g = (1 - d / 34) * 0.16; q.vx += p.vx * g; q.vy += p.vy * g; }
      }
      switch (q.kind) {
        case 'silt': {
          const go = q.b === 'river' || s.raw > 0 ? 1 : 0.12;
          ax = (q.b === 'river' ? 7 : 11) * go * (0.6 + q.k * 0.8);
          ay = (Math.sin(q.x * 0.07 + t * 0.9 + q.p) + Math.sin(q.y * 0.09 - t * 0.6)) * 4 * go + (mix(b.y + 8, b.bot - 8, q.k) - q.y) * 0.5;
          if (q.x > b.x1 - 2) { q.x = b.x0 + 2; q.y = rnd(b.y + 6, b.bot - 5); }
          break;
        }
        case 'swirl': {
          // Rings around the mixer shaft, seen from the side: y squashes the circle, p is the angle.
          const R = 4 + q.k * 23;
          if (s.mixer) q.p += dt * (9 / (1 + R * 0.09));
          const x = 302 + R * Math.cos(q.p) * 1.2, y = 320 - ((q.a - 0.35) / 0.5) * 92 + R * 0.2 * Math.sin(q.p);
          ax = (x - q.x) * 7; ay = (Math.max(y, b.y + 4) - q.y) * 7;
          break;
        }
        case 'floc': {
          const on = s.fm[q.i], R = 8 + q.k * 17;
          if (on) q.p += dt * (1.5 - q.i * 0.35);
          ax = (WHEELS[q.i] + R * 0.9 * Math.cos(q.p) - q.x) * 3;
          ay = (270 + R * 1.9 * Math.sin(q.p) - q.y) * 3;
          break;
        }
        case 'settle': {
          const on = s.clarOn[q.i] && s.clar > 0;
          ax = Math.sin(t * 0.8 + q.p) * 2 + (q.y > 290 ? ((b.x0 + b.x1) / 2 - q.x) * 1.4 : 0);
          ay = on ? 9 + q.r * 7 : 0;
          if (q.y > 318) { q.y = rnd(b.y + 8, b.y + 40); q.x = rnd(b.x0 + 5, b.x1 - 5); }
          break;
        }
        case 'sink': ax = Math.sin(t * 0.5 + q.p) * 3; ay = Math.cos(t * 0.4 + q.p * 2) * 2 + (mix(b.y + 6, b.bot - 5, q.k) - q.y) * 0.4; break;
        case 'filter': {
          const m = s.filters[q.i];
          if (m === 'bw') {
            ay = -(46 + q.k * 50); ax = Math.sin(t * 7 + q.p) * 14;
            if (q.y < b.y + 4) { q.y = rnd(300, 324); q.x = rnd(b.x0 + 2, b.x1 - 2); b.poke(q.x, -0.5); }
          } else if (m === 'svc' && s.clar > 0) {
            ay = q.y < 260 ? 26 + q.k * 14 : 15 + q.k * 9; ax = q.y < 260 ? 0 : Math.sin(q.y * 0.9 + q.p) * 8;
            if (q.y > 325) { q.y = b.y + 4; q.x = rnd(b.x0 + 2, b.x1 - 2); }
          }
          break;
        }
        case 'serp': {
          if (s.fil > 0) q.p = (q.p + dt * (17 + q.k * 7)) % SERP.len;
          const [x, y] = SERP.pos(q.p);
          ax = (x + (q.a - 0.6) * 22 - q.x) * 5; ay = (Math.max(y, b.y + 5) - q.y) * 5;
          break;
        }
        case 'mote': {
          const go = s.cwin > 0 || s.out > 0 ? 1 : 0.2;
          ax = (5 + q.k * 8) * go; ay = Math.sin(t * 0.5 + q.p + q.x * 0.04) * 5 * go;
          if (q.x > b.x1 - 3) { q.x = b.x0 + 3; q.y = rnd(b.y + 8, b.bot - 5); }
          break;
        }
      }
      q.x += ax * dt + q.vx * f60; q.y += ay * dt + q.vy * f60;
      q.vx *= 0.93; q.vy *= 0.93;
      q.x = clamp(q.x, b.x0 + 2, b.x1 - 1);
      q.y = clamp(q.y, b.y + 3, q.kind === 'filter' ? 327 : q.kind === 'settle' ? 322 : b.bot - 2);
    }
    // Chemical drops fall from the dosing pumps and land on the water.
    this.dose.forEach((d, i) => {
      const on = i ? s.hypo : s.alum, b = i ? B.contact : B.coag, x = i ? 1120 : 336;
      d.p += dt;
      if (d.p < 0.5) { d.y = 0; return; }
      if (!on && !d.y) return;
      const f = d.p - 0.5;
      d.y = 189 + 190 * f * f;
      if (d.y >= b.top(x) - 1) { b.poke(x, 1.1); d.p = 0; d.y = 0; }
    });
  }

  private paint(dt: number) {
    const c = this.ctx;
    if (!c) return;
    const { B, sim: s, cam } = this, z = Math.exp(cam.z), k = (this.W / VW) * z * this.dpr;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, this.canvas.width, this.canvas.height);
    c.setTransform(k, 0, 0, k, (cam.f * this.W) * this.dpr - cam.x * k, (this.H / 2) * this.dpr - cam.y * k);
    const only = this.trip ? null : this.focus?.u ?? this.lit, low = this.focus ? 0.15 : 0.4;
    const shade = (u: UnitKey) => this.dim[u] ?? 1;
    for (const u of ['intake', 'coag', 'settle', 'filt', 'dis', 'cw', 'dist'] as UnitKey[]) {
      this.dim[u] = mix(shade(u), only && only !== u ? low : 1, this.reduced ? 1 : 1 - Math.exp(-(dt || 0.016) * 9));
    }
    c.lineCap = 'round';

    for (const p of this.P) {
      const q = p.q(s), start = p.r.pts[0][0];
      if (q <= 0.05 || this.rise < Math.max(0, start) / 1150 + 0.5) continue;
      const v = 14 + Math.min(1.2, q / 45) * 52, grit = p.liquid === 'raw' || p.liquid === 'waste', sh = shade(p.u);
      c.strokeStyle = c.fillStyle = INK[p.liquid];
      for (const b of p.bits) {
        b.s = (b.s + v * b.k * dt) % p.r.len;
        const [x, y, dx, dy] = p.r.pos(b.s), o = b.o * p.w, edge = clamp(Math.min(b.s, p.r.len - b.s) / 4, 0, 1);
        const px = x - dy * o, py = y + dx * o;
        c.globalAlpha = b.a * edge * sh * (grit ? 0.75 : 0.6);
        if (grit) { c.beginPath(); c.arc(px, py, 0.45 + b.k * 0.35, 0, 7); c.fill(); }
        else {
          const [x2, y2, ex, ey] = p.r.pos(b.s - b.l * (p.w / 7));
          c.lineWidth = p.w * 0.12; c.beginPath(); c.moveTo(x2 - ey * o, y2 + ex * o); c.lineTo(px, py); c.stroke();
        }
      }
    }

    for (const q of this.Q) {
      const b = B[q.b], sh = shade(b.u);
      if (b.lift < 0.6) continue;
      let r = q.r, a = q.a * smooth((b.lift - 0.6) / 0.4) * sh, col = '#5E4A2B';
      if (q.kind === 'filter') {
        const m = s.filters[q.i];
        if (m === 'off') continue;
        if (m === 'bw') { col = q.k > 0.55 ? '#7A5A2C' : '#FFFFFF'; r *= 1.35; }
        else { col = q.y < 262 ? '#FFFFFF' : '#2F6FE0'; if (s.clar <= 0) a *= 0.3; }
      } else if (q.kind === 'serp') col = s.hypo && q.k > 0.4 ? '#0FA5CF' : '#FFFFFF';
      else if (q.kind === 'mote') { col = '#FFFFFF'; a *= 0.45; }
      else if (q.kind === 'swirl') { a *= 0.7 + 0.3 * Math.sin(q.p); if (s.alum && q.k > 0.78) { col = '#E5395C'; r *= 1.1; } }
      else if (q.kind === 'settle') { if (!s.clarOn[q.i]) continue; a *= 1 - smooth((q.y - 300) / 20); }
      else if (q.b === 'river' && q.x > bank(q.y)) continue;
      else if (q.b === 'lagoon' && Math.abs(q.x - 622) > 66 - (q.y - 435) * 0.2) continue;
      c.globalAlpha = a; c.fillStyle = col;
      c.beginPath(); c.arc(q.x, q.y, r, 0, 7);
      // Flocs are clumps, so they read as grown together and not as bigger dots.
      if (q.kind === 'floc' || q.kind === 'settle') {
        c.moveTo(q.x + r * 1.7, q.y + r * 0.5); c.arc(q.x + r * 1.0, q.y + r * 0.5, r * 0.75, 0, 7);
        c.moveTo(q.x + r * 0.2, q.y - r * 0.8); c.arc(q.x - r * 0.4, q.y - r * 0.8, r * 0.65, 0, 7);
      }
      c.fill();
    }

    this.dose.forEach((d, i) => {
      if (d.y < 189) return;
      const x = i ? 1120 : 336;
      c.globalAlpha = shade(i ? 'dis' : 'coag'); c.fillStyle = i ? '#0FA5CF' : '#E5395C';
      c.beginPath(); c.moveTo(x, d.y - 4.4); c.quadraticCurveTo(x + 3.4, d.y + 1.6, x, d.y + 1.8); c.quadraticCurveTo(x - 3.4, d.y + 1.6, x, d.y - 4.4); c.fill();
    });

    if (this.trip) this.paintDrop(c);
    c.globalAlpha = 1;
  }

  private paintDrop(c: CanvasRenderingContext2D) {
    const T = this.trip!, [x, y] = this.dropAt(), q = this.clean(x, y), i = Math.min(1, Math.floor(q)), f = q - i;
    const rgb = DROP[i].map((v, j) => Math.round(mix(v, DROP[i + 1][j], f))).join(',');
    T.trail.forEach(([tx, ty], j) => {
      const a = j / T.trail.length;
      c.globalAlpha = a * 0.5; c.fillStyle = '#FFFFFF';
      c.beginPath(); c.arc(tx, ty, 0.6 + a * 2.4, 0, 7); c.fill();
    });
    c.globalAlpha = 1;
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(x, y, 7.2, 0, 7); c.fill();
    c.fillStyle = `rgb(${rgb})`; c.beginPath(); c.arc(x, y, 5.6, 0, 7); c.fill();
    // Silt inside the drop, which thins out as the water clears.
    const n = Math.round(9 * Math.pow(1 - q / 2, 1.5));
    c.fillStyle = '#3F3018';
    for (let j = 0; j < n; j++) {
      const a = j * 2.4 + this.t * (0.8 + j * 0.06), r = 1 + ((j * 37) % 30) / 10;
      c.globalAlpha = 0.75; c.beginPath(); c.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, 0.62, 0, 7); c.fill();
    }
    c.globalAlpha = 0.85; c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(x - 2, y - 2.3, 1.5, 0.9, -0.7, 0, 7); c.fill();
  }
}
