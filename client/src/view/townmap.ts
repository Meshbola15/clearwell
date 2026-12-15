// The town of Kestrel Bend as a map: river, roads, the five supply zones with their buildings,
// the treatment works, the three service reservoirs and the trunk mains between them.
// Geography is fixed; status, flows and selection come from the live plant.
import { nz } from '../../../shared/model';

export const TW = 1200, TH = 760;
type Pt = [number, number];

/** Zone outlines share corners so the town tiles without gaps. */
const V: Record<string, Pt> = {
  A: [80, 70], B: [520, 50], C: [1140, 60], D: [1150, 300], E: [860, 320], F: [700, 270], G: [560, 250],
  H: [470, 340], I: [250, 350], J: [100, 280], L: [720, 470], M: [560, 540], N: [330, 520], O: [1150, 470],
  P: [960, 480], Q: [1150, 600], R: [330, 600],
};
const poly = (k: string) => k.split('').map((c) => V[c]);

interface ZoneGeo { outline: Pt[]; label: Pt; inlet: string; places: Pt[] }
export const ZONE_GEO: Record<string, ZoneGeo> = {
  z1: { outline: poly('ABGHIJ'), label: [300, 190], inlet: 'M545 160C470 168 400 182 330 214', places: [[420, 112], [180, 280]] },
  z5: { outline: poly('BCDEFG'), label: [880, 175], inlet: 'M545 160C650 150 770 158 880 198', places: [[1030, 112], [700, 205]] },
  z2: { outline: poly('IHGFLMN'), label: [470, 395], inlet: 'M705 385C640 395 560 405 470 418', places: [[430, 492], [620, 318], [338, 448]] },
  z3: { outline: poly('FEDOPL'), label: [945, 385], inlet: 'M705 385C790 385 860 392 945 408', places: [[790, 330], [1088, 352], [1060, 446]] },
  z4: { outline: poly('NMLPOQR'), label: [850, 512], inlet: 'M1000 540C960 548 900 548 850 539', places: [[400, 578], [1100, 578], [680, 512]] },
};
/** Where each service reservoir sits. */
export const RES_AT: Record<string, Pt> = { r1: [545, 160], r2: [705, 385], r3: [1000, 540] };
export const WORKS: Pt = [150, 505];

/** Works to each reservoir. */
export const TRUNKS: Record<string, string> = {
  r1: 'M190 488C280 400 430 250 545 160',
  r2: 'M205 505C350 470 540 420 705 385',
  r3: 'M205 520C400 575 720 565 1000 540',
};

export const RIVER = 'M-20 668C220 606 420 712 690 664S1010 602 1220 662';
export const ROADS = [
  'M0 452C300 462 600 424 1200 430',     // High Street, east to west
  'M560 0C552 150 540 300 522 452',      // Hill Road, north
  'M522 452C700 340 900 262 1200 232',   // Ring road, north-east
  'M240 560C500 588 800 566 1200 548',   // River road
  'M610 446L618 760',                    // Calder Bridge
  'M60 120C200 200 380 260 522 452',     // Quarry road, north-west
];
/** Contour rings on the hill under Hilltop reservoir, and the park by the river. */
export const CONTOURS = [[545, 160, 120, 70], [545, 160, 86, 50], [545, 160, 52, 30]] as const;
export const PARK = 'M250 610C330 590 420 600 470 625C430 650 330 655 260 640Z';

const inside = ([x, y]: Pt, p: Pt[]) => {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, yi] = p[i], [xj, yj] = p[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};

/**
 * Building footprints filling a zone: a jittered grid, denser where more people live,
 * kept clear of the zone label, the reservoirs and the landmarks.
 */
const cache = new Map<string, ReturnType<typeof scatter>>();
export const buildingsIn = (id: string, homes: number) => { const k = id + homes; if (!cache.has(k)) cache.set(k, scatter(id, homes)); return cache.get(k)!; };

function scatter(id: string, homes: number): { x: number; y: number; w: number; h: number; r: number }[] {
  const g = ZONE_GEO[id], out: { x: number; y: number; w: number; h: number; r: number }[] = [];
  const keep = (x: number, y: number) =>
    Math.abs(x - g.label[0]) > 88 || Math.abs(y - g.label[1]) > 34;
  const clear = (x: number, y: number) =>
    keep(x, y) && g.places.every(([px, py]) => Math.hypot(px - x, py - y) > 26) && Object.values(RES_AT).every(([rx, ry]) => Math.hypot(rx - x, ry - y) > 34);
  const step = homes > 5000 ? 19 : homes > 3500 ? 21 : 23;
  const xs = g.outline.map((p) => p[0]), ys = g.outline.map((p) => p[1]);
  let k = 0;
  for (let y = Math.min(...ys) + 10; y < Math.max(...ys); y += step) {
    for (let x = Math.min(...xs) + 10; x < Math.max(...xs); x += step) {
      k++;
      const jx = x + nz(k, 3) * 8, jy = y + nz(k, 7) * 8;
      if (!inside([jx, jy], g.outline) || !clear(jx, jy)) continue;
      if (nz(k, 11) < -0.38) continue; // gaps: gardens, yards, car parks
      out.push({ x: jx, y: jy, w: 8 + (nz(k, 13) + 0.5) * 6, h: 6 + (nz(k, 17) + 0.5) * 4, r: nz(k, 19) * 30 });
    }
  }
  return out;
}

export const outlinePath = (p: Pt[]) => 'M' + p.map((q) => q.join(' ')).join('L') + 'Z';
