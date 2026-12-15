// Line chart geometry for the Trends and Network pages. Draws into a 600 x 200 SVG viewBox.
import type { Ctx } from './ui';

export interface ChartOpts {
  min: number;
  max: number;
  dp: number;
  unit: string;
  lims?: { v: number; l: string }[];
  /** One label per point, shown in the hover tooltip. */
  labels: string[];
  /** X-axis ticks: point index and label. */
  xt: { i: number; l: string }[];
  /** Optional second, dashed series (a forecast). */
  v2?: (i: number) => number;
  /** Index where the solid series stops (the rest is forecast only). */
  split?: number;
  aria?: string;
}

interface PointerLike { currentTarget: Element; clientX: number }

export const chartOf = (ctx: Ctx, key: string, n: number, getV: (i: number) => number, opt: ChartOpts) => {
  const { U, set } = ctx;
  const W = 600, H = 200, span = opt.max - opt.min;
  const X = (i: number) => ((i / (n - 1)) * W).toFixed(1);
  const Yn = (v: number) => H - Math.max(0, Math.min(1, (v - opt.min) / span)) * H;
  const Y = (v: number) => Yn(v).toFixed(1);
  const v: number[] = [];
  const last = opt.split != null ? opt.split : n - 1;
  for (let i = 0; i < n; i++) v.push(getV(i));
  let line = '';
  for (let j = 0; j <= last; j++) line += (j ? 'L' : 'M') + X(j) + ' ' + Y(v[j]);
  const area = line + 'L' + X(last) + ' ' + H + 'L0 ' + H + 'Z';
  let line2 = '';
  const v2: number[] = [];
  if (opt.v2) for (let q = 0; q < n; q++) { v2.push(opt.v2(q)); line2 += (q ? 'L' : 'M') + X(q) + ' ' + Y(v2[q]); }
  let lim = '';
  const limL: { l: string; top: string }[] = [];
  (opt.lims ?? []).forEach((L) => { lim += 'M0 ' + Y(L.v) + 'L' + W + ' ' + Y(L.v); limL.push({ l: L.l, top: ((Yn(L.v) / H) * 100).toFixed(2) + '%' }); });
  const yt = [0.5, 1].map((f) => ({ l: (opt.min + span * f).toFixed(opt.dp > 1 ? 1 : 0), top: ((1 - f) * 100).toFixed(2) + '%' }));
  const hv = U.hv && U.hv.k === key ? U.hv.i : null;
  const hvOn = hv != null && hv >= 0 && hv < n;
  const hx = hvOn ? (hv / (n - 1)) * 100 : 0;
  const hvV = hvOn && hv <= last ? v[hv] : null;
  const tip = hvOn ? (hvV != null ? hvV.toFixed(opt.dp) + ' ' + opt.unit : '') + (opt.v2 ? (hvV != null ? ' · ' : '') + 'forecast ' + v2[hv].toFixed(opt.dp) : '') : '';
  return {
    line, area, line2, has2: !!opt.v2, lim, lims: limL, hasLim: limL.length > 0, yt,
    xt: opt.xt.map((x) => ({ l: x.l, left: ((x.i / (n - 1)) * 100).toFixed(2) + '%', cls: 'cw-xt' + (x.i === 0 ? ' first' : x.i === n - 1 ? ' last' : '') + (x.l === 'Now' ? ' now' : '') })),
    dotTop: ((Yn(v[last]) / H) * 100).toFixed(2) + '%',
    dotLeft: ((last / (n - 1)) * 100).toFixed(2) + '%',
    hv: hvOn,
    hx: hx.toFixed(2) + '%',
    hy: ((Yn(hvV != null ? hvV : hvOn ? v2[hv] ?? 0 : 0) / H) * 100).toFixed(2) + '%',
    htime: hvOn ? opt.labels[hv] : '',
    hval: tip,
    tipCls: 'cw-tip' + (hx > 65 ? ' r' : ''),
    aria: opt.aria ?? '',
    vals: v,
    move: (ev: PointerLike) => {
      const r = ev.currentTarget.getBoundingClientRect();
      if (!r.width) return;
      const i2 = Math.max(0, Math.min(n - 1, Math.round(((ev.clientX - r.left) / r.width) * (n - 1))));
      set((u) => (u.hv && u.hv.k === key && u.hv.i === i2 ? {} : { hv: { k: key, i: i2 } }));
    },
    leave: () => set((u) => (u.hv && u.hv.k === key ? { hv: null } : {})),
  };
};
