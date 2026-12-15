// View values for the monitor and team pages: trends, water quality, network, energy, chemicals, handover, reports.
import { districtOf } from './district';
import { CHEM, DISTRICTS, EQ, HO_CHECKS, RES, TREND_DEF, ZONES } from '../../../shared/catalog';
import { metersOf } from './meters';
import { buildingsIn, outlinePath, RES_AT, TH, TRUNKS, TW, WORKS, ZONE_GEO } from './townmap';
import { eur, f1, hhmm, nf, nz, pad, type Model } from '../../../shared/model';
import type { PlantState } from '../../../shared/types';
import { chartOf } from './chart';
import { jump, type Ctx, type Page, type UiState } from './ui';

export type Go = (page: Page, extra?: Partial<UiState>) => void;
export interface Kpi { k: string; v: string | number; u?: string; s?: string; vCol?: string }
export interface Fact { l: string; v: string | number; col?: string }
const dk = <T extends object>(l: T[]) => l.map((q) => ({ vCol: '#262626', col: '#1C1C1E', u: '', ...q }));

const pink = '#B81E45', grey = '#6B6B6B', blue = '#1F4DEB', amber = '#8A5300', green = '#17642F';

export interface MoreCtx {
  openCount: number;
  openWo: number;
  att: { title: string; dot: string }[];
  go: Go;
  admin: boolean;
  /** Full name of who is signed in. */
  name: string;
}

export const moreVals = (ctx: Ctx, st: PlantState & UiState, M: Model, x: MoreCtx) => {
  const { set, cmd } = ctx;
  const admin = x.admin;
  const nowH = st.clock / 3600;
  const hvSet = (k: string) => (i: number) => set((u) => (u.hv && u.hv.k === k && u.hv.i === i ? {} : { hv: { k, i } }));
  const hvOff = () => set((u) => (u.hv ? { hv: null } : {}));
  const hvAt = (k: string) => (st.hv && st.hv.k === k ? st.hv.i : null);

  // ---------- trends
  const r7 = st.trRange === '7d', n = r7 ? 84 : 48, step = r7 ? 2 : 0.5;
  const DAYS = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const lbl = (i: number) => {
    const ago = (n - 1 - i) * step, t = st.clock - ago * 3600;
    if (!r7) return i === n - 1 ? hhmm(st.clock) : hhmm((((Math.round(t / 1800) * 1800) % 86400) + 86400) % 86400);
    const off = Math.floor(t / 86400);
    return DAYS[((off % 7) + 7) % 7] + ' ' + hhmm((((Math.round(t / 7200) * 7200) % 86400) + 86400) % 86400);
  };
  const labels: string[] = [];
  for (let li = 0; li < n; li++) labels.push(lbl(li));
  const xt = r7
    ? [0, 12, 24, 36, 48, 60, 72, 83].map((i) => ({ i, l: i === 83 ? 'Now' : labels[i].split(' ')[0] }))
    : [0, 12, 24, 36, 47].map((i) => ({ i, l: i === 47 ? 'Now' : labels[i] }));
  const charts = TREND_DEF.map((d, ci) => {
    const live = d.live(M, st);
    const fn = (i: number) => {
      if (i === n - 1) return live;
      const ago = (n - 1 - i) * step, h = (((nowH - ago) % 24) + 24) % 24, day = Math.floor(ago / 24);
      let b = d.base(h, day, ago);
      if (d.k === 'rawT' && r7) b = ago < 9 ? 44 - ago * 3.9 : 8 + 3 * Math.sin(h / 3) + (day === 4 ? 14 * Math.exp(-Math.pow(h - 15, 2) / 6) : 0);
      return b + nz(i, ci + (r7 ? 7 : 1)) * (d.max - d.min) * 0.02;
    };
    const lims: { v: number; l: string }[] = [];
    if (d.hi != null) lims.push({ v: d.hi, l: 'High limit ' + d.hi });
    if (d.lo != null) lims.push({ v: d.lo, l: 'Low limit ' + d.lo });
    const c = chartOf(ctx, 'tr-' + d.k, n, fn, { min: d.min, max: d.max, dp: d.dp, unit: d.unit, lims, labels, xt, aria: d.name + ' over the last ' + (r7 ? '7 days' : '24 hours') });
    const vs = c.vals, mn = Math.min(...vs), mx = Math.max(...vs);
    const out = (d.hi != null && live > d.hi) || (d.lo != null && live < d.lo);
    const breaches = vs.filter((v) => (d.hi != null && v > d.hi) || (d.lo != null && v < d.lo)).length;
    return {
      ...c, name: d.name, cur: live.toFixed(d.dp), unit: d.unit, curCol: out ? pink : '#262626',
      sub: 'Range ' + mn.toFixed(d.dp) + '–' + mx.toFixed(d.dp) + ' ' + d.unit + (lims.length ? ' · limit ' + lims.map((L) => L.v).sort((a, b) => a - b).join('–') : ''),
      chip: breaches ? (out ? 'Over limit now' : breaches + ' readings outside limit') : 'Inside limits',
      chipCls: 'cw-chip ' + (breaches ? (out ? 'cw-cp' : 'cw-ca') : 'cw-cg'),
    };
  });
  const tr = {
    charts,
    ranges: ([['24h', 'Last 24 hours'], ['7d', 'Last 7 days']] as const).map((r) => {
      const on = st.trRange === r[0];
      return { label: r[1], on, cls: 'cw-segb' + (on ? ' on' : ''), pick: () => set({ trRange: r[0], hv: null }) };
    }),
    sub: 'Every reading is stored once a minute. Hover a chart to read any point.',
  };

  // ---------- water quality
  const clTap = M.out > 0 ? Math.max(0, st.cl - 0.42) : 0;
  const WQ = [
    { name: 'Turbidity, final water', lim: '≤ 1.0 NTU', tgt: 'Plant target ≤ 0.3', v: '0.14 NTU', range: '0.11–0.16', ok: true },
    { name: 'Free chlorine, leaving plant', lim: '0.5–1.0 mg/L', tgt: 'Site permit', v: st.cl.toFixed(2) + ' mg/L', range: '0.79–0.86', ok: st.cl >= 0.5 && st.cl <= 1.0 },
    { name: 'Free chlorine, at the tap', lim: '≥ 0.2 mg/L', tgt: 'Zone tap samples', v: clTap.toFixed(2) + ' mg/L', range: '0.29–0.41', ok: clTap >= 0.2 },
    { name: 'pH', lim: '6.5–8.5', tgt: 'Plant target 7.2–7.8', v: '7.4', range: '7.3–7.5', ok: true },
    { name: 'Colour', lim: '≤ 15 TCU', tgt: '', v: '3 TCU', range: '2–4', ok: true },
    { name: 'Residual aluminium', lim: '≤ 0.2 mg/L', tgt: 'Watch with high alum dose', v: '0.11 mg/L', range: '0.08–0.12', ok: true },
    { name: 'E. coli', lim: '0 per 100 mL', tgt: 'Lab, 24 h culture', v: '0', range: 'Yesterday’s samples', ok: true },
    { name: 'Total coliforms', lim: '0 per 100 mL', tgt: 'Lab, 24 h culture', v: '0', range: 'Yesterday’s samples', ok: true },
    { name: 'Conductivity', lim: '≤ 1,000 µS/cm', tgt: '', v: '212 µS/cm', range: '205–219', ok: true },
  ];
  const wqFail = WQ.filter((r) => !r.ok).length;
  const days: { cls: string; tip: string }[] = [];
  for (let di = 0; di < 90; di++) {
    const ago2 = 89 - di, bad = ago2 === 47, now = di === 89 && wqFail > 0;
    days.push({ cls: 'cw-day' + (bad ? ' bad' : '') + (now ? ' bad' : ''), tip: (ago2 === 0 ? 'Today' : ago2 + ' days ago') + (bad ? ': final turbidity 1.3 NTU for 40 min after a filter came back on' : now ? ': a limit is broken now' : ': all samples passed') });
  }
  const streak = wqFail ? 0 : 47;
  const F = st.wqForm, clv = parseFloat(F.cl), tuv = parseFloat(F.tu), fOk = !isNaN(clv) && !isNaN(tuv);
  const clLimit = F.pt === 'Final water' ? 0.5 : 0.2;
  const setF = (k: 'cl' | 'tu') => (ev: { target: { value: string } }) => set((u) => ({ wqForm: { ...u.wqForm, [k]: ev.target.value } }));
  const wq = {
    verdict: wqFail ? 'Out of compliance' : 'Compliant', verdictCol: wqFail ? pink : green, verdictBg: wqFail ? '#FDF1F4' : '#EEF8F1',
    streak, streakTxt: wqFail ? 'The streak ends today' : 'days in a row with every sample inside its limit',
    rows: WQ.map((r) => ({ name: r.name, lim: r.lim, tgt: r.tgt, v: r.v, range: r.range, chip: r.ok ? 'Pass' : 'Fail', chipCls: 'cw-chip ' + (r.ok ? 'cw-cg' : 'cw-cp'), vCol: r.ok ? '#1C1C1E' : pink })),
    days, passN: 90 - days.filter((d) => d.cls.includes('bad')).length,
    samples: st.wqSamples.map((s) => {
      const low = parseFloat(s.cl) < (s.pt === 'Final water' ? 0.5 : 0.2);
      return { id: s.id, pt: s.pt, t: s.t, by: s.by, cl: s.cl + ' mg/L', tu: s.tu + ' NTU', bact: s.bact, clCol: low ? pink : '#1C1C1E', pend: s.bact.startsWith('Pending') };
    }),
    logOpen: st.wqLog, openLog: () => set({ wqLog: true }), closeLog: () => set({ wqLog: false }),
    pts: ['Final water', 'Hill Road tap', 'Old Town tap', 'Market zone tap', 'Riverside tap', 'New Layout tap'].map((p) => ({
      label: p, on: F.pt === p, cls: 'cw-pill' + (F.pt === p ? ' on' : ''), pick: () => set((u) => ({ wqForm: { ...u.wqForm, pt: p } })),
    })),
    fcl: F.cl, ftu: F.tu, setCl: setF('cl'), setTu: setF('tu'),
    fMsg: !fOk ? 'Enter both field readings. The bacteria test goes to the lab.' : clv < clLimit ? 'Chlorine is below the limit for this point. Saving raises an alarm.' : 'Both readings are inside limits.',
    fMsgCol: !fOk ? grey : clv < clLimit ? pink : green,
    saveDis: !fOk,
    save: () => {
      set({ wqLog: false, wqForm: { pt: F.pt, cl: '', tu: '' } });
      void cmd({ type: 'wqSample', pt: F.pt, cl: clv, tu: tuv });
    },
  };

  // ---------- network
  const townP = M.out > 0 ? 3.6 + M.out / 41.8 : 1.2, supF = M.out / 41.8;
  const leakWoL = st.leakWo ? st.wo[st.leakWo] : null;
  const zoneVals = ZONES.map((z) => {
    const sup = z.sup * supF, nrw = sup > 0 ? (1 - z.bill / z.sup) * 100 : 0, prs = Math.max(0, townP + z.prsOff);
    const leak = !!z.leak && !(leakWoL && leakWoL.status === 'done');
    const status = M.out <= 0 ? 'No supply' : leak ? 'Leak suspected' : prs < 3 ? 'Low pressure' : 'Normal';
    return { z, sup, nrw, prs, leak, status };
  });
  const totSup = zoneVals.reduce((a, b) => a + b.sup, 0), totBill = ZONES.reduce((a, z) => a + z.bill * supF, 0), nrwAll = totSup ? (1 - totBill / totSup) * 100 : 0;
  const zones = zoneVals.map((zv) => {
    const on = st.nwSel === zv.z.id, b = zv.z.box;
    return {
      id: zv.z.id, leak: zv.leak, name: zv.z.name, prs: zv.prs.toFixed(1), lost: Math.round(zv.nrw) + ' % lost', status: zv.status, alert: zv.status !== 'Normal',
      dot: zv.status === 'Normal' ? '#2BB8E0' : zv.status === 'Leak suspected' || zv.status === 'No supply' ? '#E5395C' : '#E8A33B',
      statusCol: zv.status === 'Low pressure' ? amber : pink,
      gauge: Math.min(100, (zv.prs / 6) * 100).toFixed(1) + '%', gaugeCol: zv.prs < 3 ? '#E5395C' : '#9AA3B5',
      cls: 'cw-zone' + (on ? ' on' : '') + (zv.leak ? ' leak' : ''), on,
      l: (b[0] / 1000) * 100 + '%', t: (b[1] / 680) * 100 + '%', w: (b[2] / 1000) * 100 + '%', h: (b[3] / 680) * 100 + '%',
      homes: (Math.round(zv.z.cust / 2.4 / 100) / 10).toFixed(1) + 'k',
      pick: () => { set({ nwSel: zv.z.id, nwZoom: zv.z.id, nwPick: null, nwOut: null }); jump('zdetail'); },
    };
  });
  const zs = zoneVals.find((zv) => zv.z.id === st.nwSel) ?? zoneVals[0];
  const zd = {
    name: zs.z.name, res: RES[zs.z.res].name + ' reservoir', status: zs.status,
    statusDot: zs.status === 'Normal' ? '#2BB8E0' : zs.status === 'Low pressure' ? '#E8A33B' : '#E5395C',
    statusCol: zs.status === 'Normal' ? '#4A4A4A' : zs.status === 'Low pressure' ? amber : pink,
    facts: dk<Fact>([
      { l: 'Supplied today', v: zs.sup.toFixed(1) + ' ML/d' }, { l: 'Billed (estimate)', v: (zs.z.bill * supF).toFixed(1) + ' ML/d' },
      { l: 'Non-revenue water', v: Math.round(zs.nrw) + ' %', col: zs.nrw > 35 ? pink : '#1C1C1E' }, { l: 'Pressure', v: zs.prs.toFixed(1) + ' bar', col: zs.prs < 3 ? pink : '#1C1C1E' },
      { l: 'Customers', v: nf(zs.z.cust) },
    ]),
    hasLeak: zs.leak,
    night: (() => {
      const { night, exp } = zs.z, max = Math.max(night, exp) * 1.15, off = Math.round((night / exp - 1) * 100), high = night > exp * 1.3;
      return {
        v: night, exp, high, w: ((night / max) * 100).toFixed(1) + '%', mark: ((exp / max) * 100).toFixed(1) + '%',
        diff: off === 0 ? 'As expected' : Math.abs(off) + ' % ' + (off > 0 ? 'above' : 'below') + ' normal',
      };
    })(),
    leakText: 'High for 3 nights in a row. That usually means a burst or a large leak on a main.',
    canSend: zs.leak && !st.leakWo, sent: !!st.leakWo && !!zs.z.leak,
    sentText: st.leakWo && leakWoL ? st.leakWo + ' · ' + { open: 'crew booked', progress: 'crew on site', waiting: 'waiting for parts', done: 'repaired' }[leakWoL.status] : '',
    send: () => { void cmd({ type: 'woLeak', zone: zs.z.id }); },
    openWo: () => { if (st.leakWo) x.go('wo', { woSel: st.leakWo, woTab: 'open' }); },
    quiet: zs.status === 'Normal',
  };
  const demF = (h: number) => 38 + 9 * Math.exp(-Math.pow(h - 7, 2) / 5) + 8 * Math.exp(-Math.pow(h - 19, 2) / 6) - 8 * Math.exp(-Math.pow(h - 3, 2) / 6);
  const curH = Math.floor(nowH) % 24;
  const dlabels: string[] = [];
  for (let dh = 0; dh < 24; dh++) dlabels.push(pad(dh) + ':00');
  const dem = chartOf(ctx, 'nw-dem', 24, (i) => (i === curH ? M.out : demF(i) * (1.04 + nz(i, 5) * 0.06)), {
    min: 0, max: 60, dp: 1, unit: 'ML/d', labels: dlabels,
    xt: [{ i: 0, l: '00:00' }, { i: 6, l: '06:00' }, { i: 12, l: '12:00' }, { i: 18, l: '18:00' }, { i: 23, l: '23:00' }],
    v2: (i) => demF(i), split: curH, aria: 'Demand today against forecast',
  });
  const resv = ['r1', 'r2', 'r3'].map((k) => {
    const r = RES[k], lv = M.out > 0 ? r.lvl : Math.max(10, r.lvl - 18);
    return { k, name: r.name, lvl: lv, vol: ((lv / 100) * r.cap).toFixed(1) + ' of ' + r.cap.toFixed(1) + ' ML', y: (4 + (1 - lv / 100) * 92).toFixed(1), h: ((lv / 100) * 92).toFixed(1), col: lv < 40 ? '#F4A3B6' : '#A9C0F7', note: M.out > 0 ? 'Filling' : 'Not being filled' };
  });
  const nw = {
    kpi: dk<Kpi>([
      { k: 'Supplied to zones', v: totSup.toFixed(1), u: 'ML/d', s: '5 zones · 50,400 customers' },
      { k: 'Non-revenue water', v: Math.round(nrwAll), u: '%', s: 'Lost to leaks and unbilled use', vCol: nrwAll > 30 ? pink : '#262626' },
      { k: 'Lowest pressure', v: Math.min(...zoneVals.map((zv) => zv.prs)).toFixed(1), u: 'bar', s: 'New Layout · minimum 3.0' },
      { k: 'Leak alerts', v: zoneVals.filter((zv) => zv.leak).length, u: '', s: st.leakWo ? 'Crew sent to Old Town' : 'Old Town night flow is high' },
    ]),
    zones, z: zd, res: resv, r1: resv[0], r2: resv[1], r3: resv[2], flowCls: 'cw-nwflow' + (M.out > 0 ? ' run' : ''), dem,
    outTxt: M.out > 0 ? f1(M.out) + ' ML/d out' : 'No output',
    zoom: st.nwZoom ? districtOf(zs.z, zs, { resName: RES[zs.z.res].name, resLvl: resv.find((r) => r.k === zs.z.res)?.lvl ?? 0, supF, pick: st.nwPick, onPick: (id) => set({ nwPick: id }) }) : null,
    zoomOrigin: (() => { const [lx, ly] = ZONE_GEO[st.nwZoom ?? st.nwOut ?? 'z2'].label; return ((lx / TW) * 100).toFixed(1) + '% ' + ((ly / TH) * 100).toFixed(1) + '%'; })(),
    town: {
      flowCls: M.out > 0 ? 'run' : '',
      works: { x: WORKS[0], y: WORKS[1], out: M.out > 0 ? f1(M.out) + ' ML/d out' : 'No output' },
      res: resv.map((r) => ({ k: r.k, name: r.name, lvl: r.lvl, col: r.col, x: RES_AT[r.k][0], y: RES_AT[r.k][1] })),
      mains: [
        ...Object.entries(TRUNKS).map(([id, d]) => ({ id, d, big: true })),
        ...ZONES.map((z) => ({ id: z.id, d: ZONE_GEO[z.id].inlet, big: false })),
      ],
      zones: zones.map((zn) => {
        const g = ZONE_GEO[zn.id], cust = ZONES.find((q) => q.id === zn.id)?.cust ?? 0;
        return {
          id: zn.id, name: zn.name, outline: outlinePath(g.outline), label: g.label, blds: buildingsIn(zn.id, cust / 2.4),
          places: DISTRICTS[zn.id].places.map((p, k) => ({ name: p.name, kind: p.kind, x: g.places[k][0], y: g.places[k][1] })),
          on: zn.on, leak: zn.leak, dot: zn.dot, status: zn.status, statusCol: zn.statusCol, alert: zn.alert,
          homes: zn.homes + ' homes', prs: zn.prs + ' bar', pick: zn.pick,
        };
      }),
    },
    zoomOut: !!st.nwOut && !st.nwZoom,
    back: () => set({ nwOut: st.nwZoom, nwZoom: null, nwPick: null }),
    outDone: () => set({ nwOut: null }),
    demSub: 'Now ' + f1(M.out) + ' ML/d against a forecast of ' + f1(demF(curH)) + '. Peak expected at 19:00.',
    wx: [{ d: 'Today', mm: '18', note: 'Showers', h: 36, warn: false }, { d: 'Sun', mm: '32', note: 'Heavy rain', h: 64, warn: true }, { d: 'Mon', mm: '12', note: 'Showers', h: 24, warn: false }, { d: 'Tue', mm: '0', note: 'Dry', h: 2, warn: false }, { d: 'Wed', mm: '4', note: 'Light rain', h: 8, warn: false }]
      .map((w) => ({ bar: w.warn ? '#1F4DEB' : '#B8C2D6', wpct: Math.max(1.5, (Number(w.mm) / 32) * 100).toFixed(1) + '%', ...w })),
    wxNote: 'Heavy rain on Sunday will push raw turbidity above 80 NTU. The alum dose will need to rise, and alum stock is ' + (st.ordered.alum ? 'on order.' : 'already low.'),
    wxAction: !st.ordered.alum,
    goCh: () => x.go('ch', { chSel: 'alum' }),
  };

  // ---------- energy
  const DRIVE_KW: Record<string, number> = { 'SCR-101': 5.5, 'MX-201': 15, 'BWP-401': 75, 'AB-401': 55, 'SP-301': 7.5 };
  const drives = EQ.filter((e) => e.type === 'vfd' || e.type === 'motor' || e.type === 'dose')
    .flatMap((e) => {
      const L = st.eq[e.id];
      if (!L.on) return [];
      const kw = e.type === 'vfd' ? (e.hlp ? 240 : 170) * Math.pow(L.sp / 100, 2.6) : e.type === 'dose' ? 1.1 : DRIVE_KW[e.id] ?? 4;
      return [{ id: e.id, name: e.name, kw }];
    })
    .sort((a, b) => b.kw - a.kw);
  const plantKw = drives.reduce((a, b) => a + b.kw, 0) + 60;
  const solarNow = nowH % 24 > 7 && nowH % 24 < 18 ? Math.max(0, 60 * Math.sin(((nowH % 24) - 7) / 11 * Math.PI)) : 0;
  const onGen = st.power === 'gen', supplyKw = Math.max(0, plantKw - solarNow), mlh = M.cwin / 24 || 0.001;
  const kwhMl = M.cwin > 0 ? plantKw / mlh : 0, genRate = onGen ? supplyKw * 0.27 : 0;
  const dieselHrs = genRate ? st.diesel / genRate : st.diesel / (supplyKw * 0.27 || 1);
  const ebars: { h: number; grid: number; gen: number; sol: number; fut: boolean }[] = [];
  const ekwh = { grid: 0, gen: 0, sol: 0 };
  for (let eh = 0; eh < 24; eh++) {
    const fut = eh > curH;
    let load = fut ? 0 : 590 + 60 * Math.sin((eh - 7) / 24 * 2 * Math.PI) + nz(eh, 9) * 30;
    if (eh === curH) load = plantKw * (nowH - Math.floor(nowH));
    const sol = eh > 7 && eh < 18 && !fut ? Math.max(0, 60 * Math.sin((eh - 7) / 11 * Math.PI)) * (eh === curH ? nowH - Math.floor(nowH) : 1) : 0;
    const gen = (eh >= 2 && eh <= 4) || (eh === curH && onGen) ? load - sol : 0;
    const grid = Math.max(0, load - sol - gen);
    ekwh.grid += grid; ekwh.gen += gen; ekwh.sol += sol;
    ebars.push({ h: eh, grid, gen, sol, fut });
  }
  const eCost = ekwh.grid * 0.18 + ekwh.gen * 0.42;
  const enI = hvAt('en');
  const ebarV = ebars.map((b) => {
    const tot = b.grid + b.gen + b.sol, on = enI === b.h;
    return {
      segs: ([['grid', b.grid, '#1F4DEB'], ['gen', b.gen, '#F47230'], ['sol', b.sol, '#00B894']] as const).filter((s) => s[1] > 0.5).map((s) => ({ h: ((s[1] / 760) * 100).toFixed(2) + '%', bg: s[2] })),
      cls: 'cw-bar' + (on ? ' on' : '') + (b.fut ? ' fut' : ''), enter: () => hvSet('en')(b.h),
      tip: pad(b.h) + ':00 · ' + Math.round(tot) + ' kWh' + (b.gen ? ' · generator ' + Math.round(b.gen) : '') + (b.sol ? ' · solar ' + Math.round(b.sol) : ''),
      lbl: b.h % 6 === 0 ? pad(b.h) : '',
    };
  });
  const enHv = enI != null ? ebarV[enI] : null;
  const en = {
    kpi: dk<Kpi>([
      { k: 'Power now', v: Math.round(plantKw), u: 'kW', s: onGen ? 'Generator G-1 at ' + Math.round((supplyKw / 800) * 100) + ' % load' : 'Grid ' + Math.round(supplyKw) + ' kW · solar ' + Math.round(solarNow) + ' kW' },
      { k: 'Energy per ML', v: kwhMl ? Math.round(kwhMl) : '—', u: 'kWh/ML', s: 'Target under 400 · last month 371', vCol: kwhMl > 400 ? pink : '#262626' },
      { k: 'Energy cost today', v: eur(eCost), u: '', s: nf(ekwh.grid + ekwh.gen + ekwh.sol) + ' kWh so far' },
      { k: 'Diesel in tank', v: nf(st.diesel), u: 'L', s: (onGen ? 'Using ' + Math.round(genRate) + ' L/h · ' : 'Enough for ') + Math.round(dieselHrs) + ' h on generator', vCol: dieselHrs < 24 ? pink : '#262626' },
    ]),
    src: onGen ? 'On generator G-1' : 'On grid supply',
    sld: {
      grid: { live: !onGen, kw: onGen ? 'Standby' : Math.round(supplyKw) + ' kW' },
      gen: { live: onGen, kw: onGen ? Math.round(supplyKw) + ' kW' : 'Standby', fuel: Math.min(100, (dieselHrs / 48) * 100).toFixed(1), fuelLow: dieselHrs < 24, hrs: Math.round(dieselHrs) + ' h' },
      sol: { live: solarNow > 0.5, kw: Math.round(solarNow) + ' kW' },
      plant: Math.round(plantKw) + ' kW',
    },
    srcSub: onGen ? 'G-1 · 800 kVA diesel · running ' + (st.pwSince != null ? hhmm(st.clock - st.pwSince) : '00:00') : 'Grid supply healthy · 415 V · 50.0 Hz',
    gridTxt: onGen ? 'Standby, available' : 'Supplying the plant', genTxt: onGen ? 'Supplying the plant' : 'Standby · last test Mon, 15 min', solTxt: Math.round(solarNow) + ' kW now · 120 kWp array',
    gridDot: onGen ? '#C4C4C4' : blue, genDot: onGen ? '#F47230' : '#C4C4C4', solDot: solarNow > 0 ? '#00B894' : '#C4C4C4',
    btn: st.pwBusy ? (onGen ? 'Transferring to grid…' : 'Starting generator…') : onGen ? 'Transfer back to grid' : 'Transfer to generator',
    btnCls: onGen ? 'cw-primary sm' : 'cw-ghost sm', btnDis: st.pwBusy || !admin,
    btnNote: admin ? (onGen ? 'The plant keeps running during the transfer.' : 'Use before planned grid work. The plant keeps running during the transfer.') : 'Admins can transfer power sources.',
    ask: () => set({ pwCf: true }), cf: st.pwCf,
    cfText: onGen ? 'Transfer back to grid? The generator cools down for 5 minutes, then stops.' : 'Start generator G-1 and transfer the plant to it? It costs about €0.42 per kWh against €0.18 from the grid.',
    cfBtn: onGen ? 'Transfer to grid' : 'Start and transfer',
    cancel: () => set({ pwCf: false }),
    go: () => { set({ pwCf: false }); void cmd({ type: 'power' }); },
    bars: ebarV, hv: !!enHv, hvTip: enHv ? enHv.tip : '', hvLeft: enI != null ? (((enI + 0.5) / 24) * 100).toFixed(2) + '%' : '0',
    hvCls: 'cw-tip' + (enI != null && enI > 15 ? ' r' : ''), leave: hvOff,
    legend: ([['Grid', '#1F4DEB', ekwh.grid], ['Generator', '#F47230', ekwh.gen], ['Solar', '#00B894', ekwh.sol]] as const).map((l) => ({ l: l[0], c: l[1], v: nf(l[2]) + ' kWh' })),
    drives: drives.slice(0, 8).map((d) => ({ id: d.id, name: d.name, kw: Math.round(d.kw) + ' kW', share: Math.round((d.kw / plantKw) * 100) + ' %', w: Math.max(2, (d.kw / drives[0].kw) * 100).toFixed(1) + '%', bar: d.id.startsWith('HLP-') ? blue : '#B8C2D6' })),
    drivesNote: 'Pumps use ' + Math.round((drives.filter((d) => /^(P|HLP)-/.test(d.id)).reduce((a, b) => a + b.kw, 0) / plantKw) * 100) + ' % of the power. Slowing a high-lift pump by 10 % saves about a quarter of its energy.',
  };

  // ---------- chemicals
  const cost14: number[] = [];
  for (let cd = 0; cd < 14; cd++) cost14.push(36 + nz(cd, 3) * 4 + (cd > 10 ? (cd - 10) * 4.6 : 0));
  const chem = CHEM.map((c) => {
    const dosing = c.dose(st), use = dosing ? c.use : 0, vol = (c.lvl / 100) * c.cap, left = use ? vol / use : null, ordered = !!st.ordered[c.k];
    return { c, dosing, use, vol, left, ordered, low: left != null && left < 7 };
  });
  const cs = chem.find((c) => c.c.k === st.chSel) ?? chem[0];
  const orderedN = Object.keys(st.ordered).filter((k) => st.ordered[k]).length;
  const inUse = chem.filter((c) => c.left != null).sort((a, b) => (a.left ?? 0) - (b.left ?? 0));
  const chI = hvAt('ch');
  const chDay = (i: number) => (i === 13 ? 'Today' : i < 3 ? 28 + i + ' Nov' : i - 2 + ' Dec');
  const ch = {
    tanks: chem.map((c) => {
      const on = st.chSel === c.c.k;
      const kind = c.c.k === 'lime' ? 'silo' : c.c.k === 'poly' ? 'bags' : 'liquid';
      return {
        name: c.c.name, short: c.c.short, form: c.c.form, pct: c.c.lvl + '%', kind,
        lvl: c.c.lvl, min: c.use ? Math.min(100, ((7 * c.use) / c.c.cap) * 100) : null,
        order: c.ordered ? Math.max(0, 90 - c.c.lvl) : 0, low: c.low,
        days: c.left == null ? '—' : c.left.toFixed(1), daysUnit: c.left == null ? 'not in use' : 'days left', daysCol: c.low ? pink : '#1C1C1E',
        vol: nf(c.vol) + ' of ' + nf(c.c.cap) + ' ' + c.c.unit, note: c.ordered ? 'On order · ' + c.c.dueOrder : c.low ? 'Below 7 days of cover' : '',
        noteCol: c.ordered ? blue : pink,
        cls: 'cw-vsl ' + kind + (on ? ' on' : '') + (c.low ? ' low' : ''), on, pick: () => { set({ chSel: c.c.k }); jump('chdetail'); },
      };
    }),
    d: {
      name: cs.c.name, form: cs.c.form,
      facts: dk<Fact>([
        { l: 'In the tank', v: nf(cs.vol) + ' of ' + nf(cs.c.cap) + ' ' + cs.c.unit }, { l: 'Using now', v: cs.use ? nf(cs.use) + ' ' + cs.c.unit + '/day' : 'Not dosing' },
        { l: 'Days left', v: cs.left == null ? '—' : cs.left.toFixed(1) + ' days', col: cs.low ? pink : '#1C1C1E' }, { l: 'Minimum cover', v: '7 days' },
        { l: 'Price', v: '€' + cs.c.price.toFixed(2) + ' per ' + cs.c.unit }, { l: 'Supplier', v: cs.c.supplier },
      ]),
      ordered: cs.ordered, canOrder: !cs.ordered, orderQty: nf(cs.c.cap * 0.7) + ' ' + cs.c.unit, orderCost: eur(cs.c.cap * 0.7 * cs.c.price),
      orderText: 'Arrives ' + cs.c.dueOrder + ' · ' + nf(cs.c.cap * 0.7) + ' ' + cs.c.unit,
      order: () => { void cmd({ type: 'order', k: cs.c.k }); },
    },
    kpi: dk<Kpi>([
      { k: 'Chemical cost per ML', v: '€' + Math.round(cost14[13]), u: '', s: 'Up ' + Math.round((cost14[13] / cost14[9] - 1) * 100) + ' % this week with high turbidity', vCol: '#262626' },
      { k: 'Spent this month', v: eur(41200), u: '', s: 'Budget €52,800 · 78 % used' },
      { k: 'Lowest stock', v: inUse.length ? (inUse[0].left ?? 0).toFixed(1) : '—', u: 'days', s: inUse.length ? inUse[0].c.name : 'Nothing dosing', vCol: pink },
      { k: 'On order', v: orderedN, u: '', s: orderedN ? 'Deliveries booked' : 'Nothing on order' },
    ]),
    bars: cost14.map((v, i) => ({
      h: ((v / 60) * 100).toFixed(1) + '%', cls: 'cw-bar one' + (i === 13 ? ' now' : '') + (chI === i ? ' on' : ''), enter: () => hvSet('ch')(i),
      lbl: i % 7 === 0 || i === 13 ? (i === 13 ? 'Today' : 28 + i > 30 ? i - 2 + ' Dec' : 28 + i + ' Nov') : '',
    })),
    hv: chI != null, hvTip: chI != null ? chDay(chI) + ' · €' + Math.round(cost14[chI]) + ' per ML' : '',
    hvLeft: chI != null ? (((chI + 0.5) / 14) * 100).toFixed(1) + '%' : '0', hvCls: 'cw-tip' + (chI != null && chI > 9 ? ' r' : ''), leave: hvOff,
    deliv: [['8 Dec', 'Sodium hypochlorite', '14,000 L', 'Aquachem Supplies'], ['3 Dec', 'Hydrated lime', '8,000 kg', 'Calder Lime Works'], ['27 Nov', 'Aluminium sulphate', '21,000 L', 'Northfield Chemicals'], ['20 Nov', 'Polymer coagulant aid', '1,400 kg', 'Aquachem Supplies']]
      .map((d) => ({ d: d[0], name: d[1], qty: d[2], sup: d[3] })),
  };

  // ---------- handover
  const since6 = st.log.filter((l) => l[0] >= 6 * 3600 && l[1] !== 'PLC').length;
  const nChk = HO_CHECKS.filter((_c, i) => st.hoChecks[i]).length;
  const note = st.hoSigned ? st.hoSigned.note : st.hoNote;
  const canSign = nChk === HO_CHECKS.length && note.trim().length >= 10 && !st.hoSigned;
  const carry = x.att.filter((a) => a.dot !== '#C4C4C4').slice(0, 4).map((a) => ({ title: a.title, dot: a.dot }));
  const ho = {
    shift: 'Day shift · 06:00 to 18:00', crew: [x.name, 'Daniel Osei (site manager)', 'Kemi Adeyemi'].filter((n, i, a) => a.findIndex((m) => m.split(' (')[0] === n.split(' (')[0]) === i).join(', '), next: 'Night shift · Ravi Menon from 18:00',
    sum: [{ l: 'Water supplied this shift', v: (st.today * 0.62).toFixed(1) + ' ML' }, { l: 'Commands by people', v: since6 }, { l: 'Open alarms', v: x.openCount }, { l: 'Open work orders', v: x.openWo },
      { l: 'Samples taken', v: st.wqSamples.filter((s) => s.t !== 'Yesterday').length }, { l: 'Power source', v: onGen ? 'Generator' : 'Grid' }],
    checks: HO_CHECKS.map((c, i) => {
      const on = !!st.hoChecks[i];
      return { text: c, on, dis: !!st.hoSigned, cls: 'cw-check' + (on ? ' done' : ''), toggle: () => { void cmd({ type: 'hoCheck', i }); } };
    }),
    prog: nChk + ' of ' + HO_CHECKS.length, note, setNote: (ev: { target: { value: string } }) => set({ hoNote: ev.target.value }), noteDis: !!st.hoSigned,
    carry, hasCarry: carry.length > 0,
    signed: !!st.hoSigned, signedText: st.hoSigned ? 'Signed off by ' + st.hoSigned.by + ' at ' + st.hoSigned.t + '. Ravi Menon has been sent the handover.' : '',
    canSign, signDis: !canSign,
    signMsg: st.hoSigned ? '' : nChk < HO_CHECKS.length ? 'Tick every round check to sign off.' : note.trim().length < 10 ? 'Write a short note for the night shift.' : 'Ready to hand over.',
    sign: () => { void cmd({ type: 'hoSign', note: st.hoNote }); },
    reopen: () => { set({ hoNote: st.hoSigned?.note ?? st.hoNote }); void cmd({ type: 'hoReopen' }); },
    prev: [
      { t: 'Today 06:00', by: 'Ravi Menon', shift: 'Night shift', text: 'Raw turbidity climbing since 05:00 after rain upstream. Raised alum dose to 35 mg/L. HLP-03 held in Manual for vibration, see WO-1190. Grid dropped 02:10 to 04:50, generator took it fine, used 610 L of diesel.' },
      { t: 'Yesterday 18:00', by: 'Kemi Adeyemi', shift: 'Day shift', text: 'Filter 3 isolated for media top-up (T. Bello, WO-1182). All other filters fine. CL-2 analyser recalibrated. Sludge lagoon 2 at 82 %, needs desludging next week.' },
    ],
  };

  // ---------- reports
  const wk = st.rpPeriod === 'week', nd = wk ? 7 : 30;
  // One daily series for the month; the 7-day figures are its last week, so the chart and the table agree.
  const MD = 30;
  const mProd: number[] = [];
  for (let pd = 0; pd < MD; pd++) mProd.push(39.8 + nz(pd, 4) * 4 + (pd === MD - 1 ? -1.5 : 0));
  const prod = mProd.slice(MD - nd);
  const dLabel = (i: number) => { const dd = 12 - (nd - 1 - i); return dd > 0 ? dd + ' Dec' : 30 + dd + ' Nov'; };
  const sumP = prod.reduce((a, b) => a + b, 0);
  const rpChart = chartOf(ctx, 'rp', nd, (i) => prod[i], {
    min: 30, max: 50, dp: 1, unit: 'ML', lims: [{ v: 47.5, l: 'Capacity 47.5' }],
    labels: prod.map((_, i) => dLabel(i)), xt: (wk ? [0, 1, 2, 3, 4, 5, 6] : [0, 8, 15, 22, 29]).map((i) => ({ i, l: dLabel(i) })),
    aria: 'Water produced per day over the last ' + nd + ' days',
  });
  const rawRows: [string, number, number, number, number, string][] = wk
    ? prod.map((v, i) => [dLabel(i), v, 0.12 + nz(i, 8) * 0.04, 0.8 + nz(i, 6) * 0.05, 360 + nz(i, 1) * 30, i === nd - 1 ? 'Raw turbidity high' : i === 2 ? 'Grid outage 2 h 40' : ''])
    : [0, 1, 2, 3].map((w) => ['Week to ' + [21, 28, 5, 12][w] + (w > 1 ? ' Dec' : ' Nov'), 277 + nz(w, 3) * 12, 0.13 + nz(w, 2) * 0.03, 0.81, 368 + nz(w, 4) * 20, w === 0 ? 'Supply outage 3 h' : '']);
  const rows = rawRows.slice().reverse().map((r) => ({ d: r[0], p: r[1].toFixed(1) + ' ML', t: r[2].toFixed(2), c: r[3].toFixed(2), e: Math.round(r[4]), note: r[5] || '—', noteCol: r[5] ? amber : '#9A9A9A' }));
  const exp = (kind: 'pdf' | 'csv') => async () => {
    const res = await cmd({ type: 'rpExport', kind, period: st.rpPeriod });
    if (!res.ok) return;
    const name = String(res.result);
    if (kind === 'csv') {
      const csv = ['Period,Produced (ML),Final turbidity (NTU),Free chlorine (mg/L),Energy (kWh/ML),Note']
        .concat(rows.map((r) => [r.d, r.p.replace(' ML', ''), r.t, r.c, r.e, r.note === '—' ? '' : r.note].map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(',')))
        .join('\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
      a.download = name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }
    set({ rpToast: name + ' is ready.' });
  };
  const rp = {
    periods: ([['week', 'Last 7 days'], ['month', 'Last 30 days']] as const).map((r) => {
      const on = st.rpPeriod === r[0];
      return { label: r[1], on, cls: 'cw-segb' + (on ? ' on' : ''), pick: () => set({ rpPeriod: r[0], hv: null }) };
    }),
    kpi: dk<Kpi>([
      { k: 'Water produced', v: nf(sumP), u: 'ML', s: 'Average ' + (sumP / nd).toFixed(1) + ' ML/d' }, { k: 'Compliance', v: wk ? '100' : '99.9', u: '%', s: wk ? 'Every sample passed' : '1 short breach on 25 Oct' },
      { k: 'Energy', v: wk ? '364' : '371', u: 'kWh/ML', s: 'Target under 400' }, { k: 'Chemicals', v: '€' + (wk ? 46 : 41), u: '/ML', s: wk ? 'Up with high turbidity' : 'Within budget' },
      { k: 'Non-revenue water', v: wk ? '31' : '30', u: '%', s: 'Target under 20 %' }, { k: 'Supply hours', v: wk ? '100' : '99.6', u: '%', s: wk ? 'No supply interruptions' : '3 h outage, 19 Nov' },
    ]),
    chart: rpChart, chartTitle: 'Water produced per day, last ' + nd + ' days',
    rows, exports: st.rpExports, hasToast: !!st.rpToast, toast: st.rpToast ?? '',
    pdf: exp('pdf'), csv: exp('csv'),
    email: () => { set({ rpToast: 'Sent to the regulator inbox and Lena Fischer.' }); void cmd({ type: 'rpEmail', period: st.rpPeriod }); },
  };

  // ---------- overview strip
  const lowCh = chem.filter((c) => c.low && !c.ordered).length;
  const anyLeak = zoneVals.some((zv) => zv.leak);
  const ovx = [
    { k: 'Water quality', v: wqFail ? 'Out of compliance' : 'Compliant', s: wqFail ? 'Check the water quality page' : streak + ' days in a row', dot: wqFail ? '#E5395C' : '#2BB8E0', go: () => x.go('wq') },
    { k: 'Network', v: Math.round(nrwAll) + ' % non-revenue water', s: anyLeak ? (st.leakWo ? 'Leak crew sent to Old Town' : 'Leak suspected in Old Town') : 'No leak alerts', dot: anyLeak ? '#E8A33B' : '#2BB8E0', go: () => x.go('nw') },
    { k: 'Energy', v: (kwhMl ? Math.round(kwhMl) : '—') + ' kWh per ML', s: onGen ? 'Running on generator' : 'On grid · ' + Math.round(solarNow) + ' kW solar', dot: onGen ? '#E8A33B' : '#2BB8E0', go: () => x.go('en') },
    { k: 'Chemicals', v: lowCh ? lowCh + ' running low' : 'Stock is fine', s: 'Alum ' + (chem[0].left != null ? chem[0].left.toFixed(1) + ' days' : 'not in use') + (st.ordered.alum ? ' · on order' : ''), dot: lowCh ? '#E8A33B' : '#2BB8E0', go: () => x.go('ch') },
  ];

  const mt = metersOf(st, M, Object.fromEntries(zoneVals.map((zv) => [zv.z.id, zv.sup])), (id) => set({ eqSel: id, mtOpen: id, pend: null }));
  const mtSheet = { open: st.mtOpen, close: () => set({ mtOpen: null, pend: null }) };

  return {
    tr, wq, nw, en, ch, ho, rp, ovx, mt: { ...mt, sheet: mtSheet },
    cntx: { nw: zoneVals.filter((zv) => zv.leak && !st.leakWo).length, ch: lowCh, ho: st.hoSigned ? 0 : 1 },
  };
};
