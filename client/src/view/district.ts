// Street map of one supply zone. A main road carries the trunk main in from the reservoir;
// side streets branch off it, each with its distribution main under the road, a valve at the junction
// and a service pipe to every building. Large users stand at the street ends.
// Flows are split from the zone's live supply, so they move with the plant.
import { DISTRICTS, type PlaceKind, type Zone } from '../../../shared/catalog';
import { nf, nz } from '../../../shared/model';

export const DW = 1200, DH = 720;
const X0 = 70, X1 = 1150;

const KIND: Record<PlaceKind, string> = {
  hospital: 'Hospital', school: 'School', church: 'Church', fire: 'Fire station', care: 'Care home',
  sport: 'Sports centre', health: 'Health centre', market: 'Market', industry: 'Industrial user', station: 'Railway station',
};

/** Animation period for the flow dashes: faster for bigger flows. */
const dur = (ls: number) => Math.max(0.45, Math.min(4, 2.6 / Math.sqrt(Math.max(ls, 0.2) / 8))).toFixed(2) + 's';
const f = (n: number) => n.toFixed(1);

export interface ZoneLive { sup: number; prs: number; leak: boolean; status: string }

export function districtOf(z: Zone, live: ZoneLive, opt: { resName: string; resLvl: number; supF: number; pick: string | null; onPick: (id: string | null) => void }) {
  const D = DISTRICTS[z.id];
  const seed = z.id.charCodeAt(1);
  const flowing = live.sup > 0;
  const total = (live.sup * 1e6) / 86400; // L/s
  const homesAll = Math.round(z.cust / 2.4 / 10) * 10;
  const sumW = D.streets.reduce((a, s) => a + s.w, 0), maxW = Math.max(...D.streets.map((s) => s.w));
  const placeLs = D.places.map((p) => (flowing ? p.ls * opt.supF : 0));
  const leakXs = live.leak && flowing && D.leakStreet != null ? Math.max(0, z.night - z.exp) : 0;
  const homesLs = Math.max(0, total - placeLs.reduce((a, b) => a + b, 0) - leakXs);

  // The main road: a gentle line across the zone, different for each zone.
  const knots: [number, number][] = [0, 1, 2, 3, 4].map((k) => [X0 + ((X1 - X0) * k) / 4, 360 + nz(k, seed) * 70]);
  const spineY = (x: number) => {
    for (let k = 1; k < knots.length; k++) {
      if (x <= knots[k][0]) { const [ax, ay] = knots[k - 1], [bx, by] = knots[k]; return ay + ((by - ay) * (x - ax)) / (bx - ax); }
    }
    return knots[knots.length - 1][1];
  };
  const spine = 'M' + knots.map((p) => p.map(f).join(' ')).join('L');

  const n = D.streets.length, step = (X1 - X0 - 120) / n;
  const streets = D.streets.map((s, i) => {
    const up = i % 2 === 0;
    const jx = X0 + 90 + step * (i + 0.5), jy = spineY(jx);
    const tilt = nz(i, seed + 5) * 34;                       // degrees off vertical
    const ang = ((up ? -90 : 90) + tilt) * (Math.PI / 180);
    const ux = Math.cos(ang), uy = Math.sin(ang);            // along the street
    const px = -uy, py = ux;                                 // across it
    const mine = D.places.map((p, k) => ({ p, k })).filter((q) => q.p.street === i);
    const len = 140 + 130 * (s.w / maxW) - (mine.length ? 20 : 0);
    const at = (t: number, o = 0): [number, number] => [jx + ux * t + px * o, jy + uy * t + py * o];
    const [ex, ey] = at(len);
    const homes = Math.round((homesAll * s.w) / sumW);
    const ls = (homesLs * s.w) / sumW + mine.reduce((a, q) => a + placeLs[q.k], 0) + (D.leakStreet === i ? leakXs : 0);
    const prs = Math.max(0, live.prs + 0.3 - i * 0.1);
    const id = 's' + i, leak = D.leakStreet === i && live.leak;
    const rot = (Math.atan2(uy, ux) * 180) / Math.PI;

    // Buildings both sides, each fed by a service pipe from the main.
    const blds: { x: number; y: number; w: number; h: number; rot: number; svc: string }[] = [];
    for (let t = 34, k = 0; t < len - 12; t += 26, k++) {
      for (const side of [-1, 1]) {
        const w = 18 + (nz(k * 2 + (side > 0 ? 1 : 0), seed + i) + 0.5) * 8, d = 14 + (nz(k, seed + i + 9) + 0.5) * 6;
        const [bx, by] = at(t, side * (21 + d / 2));
        const [sx, sy] = at(t, side * 3), [tx, ty] = at(t, side * 21);
        blds.push({ x: bx, y: by, w, h: d, rot, svc: `M${f(sx)} ${f(sy)}L${f(tx)} ${f(ty)}` });
      }
    }
    // Text along the road, always the right way up.
    const lrot = rot > 90 || rot < -90 ? rot + 180 : rot;
    const [lx, ly] = at(len * 0.55);

    return {
      id, i, name: s.name, homes, ls, prs, pipe: s.pipe, leak, up,
      road: `M${f(jx)} ${f(jy)}L${f(ex)} ${f(ey)}`,
      dur: dur(ls), sw: ls > 25 ? 3 : 2.2,
      valve: { x: at(16)[0], y: at(16)[1], rot },
      blds,
      label: { x: lx, y: ly, rot: lrot },
      flowTxt: flowing ? ls.toFixed(1) + ' L/s' : 'No flow',
      leakAt: leak ? { x: at(len * 0.38)[0], y: at(len * 0.38)[1] } : null,
      on: opt.pick === id, pick: () => opt.onPick(opt.pick === id ? null : id),
      places: mine.map(({ p, k }, j) => {
        const pid = 'p' + k, [cx, cy] = at(len + 40 + j * 64);
        return {
          id: pid, name: p.name, kind: p.kind, cx, cy, w: 76, h: 48,
          link: `M${f(ex)} ${f(ey)}L${f(cx)} ${f(cy)}`,
          nameY: cy + (up ? -34 : 44), ls: placeLs[k], prs: Math.max(0, prs - 0.15),
          on: opt.pick === pid, pick: () => opt.onPick(opt.pick === pid ? null : pid),
        };
      }),
      jx, jy,
    };
  });

  // The trunk main carries everything still to be delivered past each junction.
  const segs = streets.map((s, i) => {
    const x0 = i === 0 ? X0 : streets[i - 1].jx;
    const pts = knots.filter((p) => p[0] > x0 && p[0] < s.jx);
    const d = `M${f(x0)} ${f(spineY(x0))}` + pts.map((p) => `L${f(p[0])} ${f(p[1])}`).join('') + `L${f(s.jx)} ${f(s.jy)}`;
    return { d, dur: dur(streets.slice(i).reduce((a, q) => a + q.ls, 0)) };
  });

  let info: { title: string; kind: string; rows: [string, string][]; note: string; warn: string } | null = null;
  for (const s of streets) {
    if (s.on) {
      info = {
        title: s.name, kind: 'Street main',
        rows: [['Homes', nf(s.homes)], ['Buildings', String(s.blds.length)], ['Flow', s.flowTxt], ['Pressure', flowing ? s.prs.toFixed(1) + ' bar' : '0 bar'], ['Main', s.pipe]],
        note: s.places.length ? 'Also feeds ' + s.places.map((p) => p.name).join(' and ') + '.' : '',
        warn: s.leak ? `Night flow on this main is ${leakXs.toFixed(0)} L/s above normal. The old cast iron is the likely burst.` : '',
      };
    }
    for (const p of s.places) {
      if (p.on) {
        const src = D.places[Number(p.id.slice(1))];
        info = {
          title: p.name, kind: KIND[p.kind],
          rows: [['Use now', flowing ? p.ls.toFixed(1) + ' L/s' : 'No supply'], ['Pressure', flowing ? p.prs.toFixed(1) + ' bar' : '0 bar'], ['Fed from', s.name]],
          note: src.note, warn: !flowing ? 'Not being supplied.' : '',
        };
      }
    }
  }

  return {
    flowing, flowCls: flowing ? 'run' : '',
    inlet: { name: opt.resName + ' reservoir', sub: opt.resLvl + ' % full', x: X0, y: spineY(X0) },
    totalTxt: flowing ? total.toFixed(0) + ' L/s in' : 'No supply',
    homesTxt: nf(homesAll) + ' homes',
    spine, segs, streets, info, clear: () => opt.onPick(null),
  };
}
