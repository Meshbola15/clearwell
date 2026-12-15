// The supply network over a real street map: OpenStreetMap data from OpenFreeMap, drawn by MapLibre.
// One map serves both views. Zoomed out it shows the town: zones, trunk mains, reservoirs and the works.
// Zoomed into a zone it shows that zone's street mains. Every pipe follows a real road (see view/netGeo.ts).
// Every label layer of the base map is dropped, so it carries no real place or street names.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Map as GlMap, Marker, NavigationControl, setWorkerUrl, type GeoJSONSource, type StyleSpecification } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import 'maplibre-gl/dist/maplibre-gl.css';
import { DISTRICTS } from '../../../shared/catalog';
import type { View } from '../view/buildView';
import { NET_GEO } from '../view/netGeo';
import { TH, TW } from '../view/townmap';
import { Glyph } from './glyphs';

// The bundler moves MapLibre's files, so it cannot find its own worker: hand it the bundled one.
setWorkerUrl(workerUrl);

type Town = View['nw']['town'];
type Zoom = NonNullable<View['nw']['zoom']>;
type LngLat = [number, number];

const STYLE_URL = 'https://tiles.openfreemap.org/styles/positron';
/** The piece of the real town the plan is laid over: west, south, east, north. Same shape as the plan (1200 × 760). */
const W = 15.572, E = 15.642, N = 48.427;
const S = N - ((E - W) * Math.cos((N * Math.PI) / 180) * TH) / TW;
const BOUNDS: [LngLat, LngLat] = [[W, S], [E, N]];
const BLUE = '#1F4DEB', RED = '#E5395C';

const geo = (x: number, y: number): LngLat => [W + (x / TW) * (E - W), N - (y / TH) * (N - S)];
/** A plan outline ("M x y L x y … Z") as a closed ring. */
const ring = (d: string): LngLat[] => {
  const n = (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number), pts: LngLat[] = [];
  for (let i = 0; i + 1 < n.length; i += 2) pts.push(geo(n[i], n[i + 1]));
  return [...pts, pts[0]];
};
/** The point a share `t` of the way along a line. */
const along = (line: LngLat[], t: number): LngLat => {
  const len = line.slice(1).map((p, i) => Math.hypot(p[0] - line[i][0], p[1] - line[i][1]));
  let left = len.reduce((a, b) => a + b, 0) * t;
  for (let i = 0; i < len.length; i++) {
    if (left <= len[i]) { const k = len[i] ? left / len[i] : 0; return [line[i][0] + (line[i + 1][0] - line[i][0]) * k, line[i][1] + (line[i + 1][1] - line[i][1]) * k]; }
    left -= len[i];
  }
  return line[line.length - 1];
};

const fc = <F,>(features: F[]) => ({ type: 'FeatureCollection' as const, features });
const lineF = (coordinates: LngLat[], properties: Record<string, unknown>) => ({ type: 'Feature' as const, properties, geometry: { type: 'LineString' as const, coordinates } });
const pointF = (coordinates: LngLat, properties: Record<string, unknown>) => ({ type: 'Feature' as const, properties, geometry: { type: 'Point' as const, coordinates } });

const zonesData = (T: Town, zoomed: boolean) => fc(T.zones.map((z) => ({
  type: 'Feature' as const,
  properties: { id: z.id, on: z.on, leak: z.leak, zoomed },
  geometry: { type: 'Polygon' as const, coordinates: [ring(z.outline)] },
})));
const mainsData = fc([
  ...Object.entries(NET_GEO.trunks).map(([id, line]) => lineF(line, { id, big: true })),
  ...Object.entries(NET_GEO.inlets).map(([id, line]) => lineF(line, { id, big: false })),
]);
/** The street mains of the zone in view, with the route each one's water takes from the zone inlet. */
const streetsData = (zid: string | null, D: Zoom | null) => {
  const g = zid ? NET_GEO.zones[zid] : null;
  if (!g || !D) return { feed: fc([]), street: fc([]), pts: fc([]) };
  return {
    feed: fc(g.streets.map((s, i) => lineF(s.feed, { i }))),
    street: fc(g.streets.map((s, i) => lineF(s.line, { i, name: D.streets[i]?.name ?? '', on: !!D.streets[i]?.on, leak: !!D.streets[i]?.leak }))),
    pts: fc(g.streets.flatMap((s, i) => [
      pointF(s.line[0], { kind: 'valve' }),
      pointF(along(s.line, 0.6), { kind: 'name', name: D.streets[i]?.name ?? '', on: !!D.streets[i]?.on, leak: !!D.streets[i]?.leak }),
      ...(D.streets[i]?.leak ? [pointF(along(s.line, 0.38), { kind: 'leak' })] : []),
    ])),
  };
};

/** The base map without any names, and with the river in the app's own water blue. */
const plain = (layers: StyleSpecification['layers']) =>
  layers.filter((l) => l.type !== 'symbol').map((l) =>
    l.type === 'fill' && /water/.test(l.id) ? { ...l, paint: { ...l.paint, 'fill-color': '#C9DCEC' } } : l);

/** Dash patterns that, played in order, make the dashes travel along the main. */
const DASH = [[0, 4, 3], [0.5, 4, 2.5], [1, 4, 2], [1.5, 4, 1.5], [2, 4, 1], [2.5, 4, 0.5], [3, 4, 0], [0, 0.5, 3, 3.5], [0, 1, 3, 3], [0, 1.5, 3, 2.5], [0, 2, 3, 2], [0, 2.5, 3, 1.5], [0, 3, 3, 1], [0, 3.5, 3, 0.5]];
const FLOWS = ['main-flow', 'feed-flow', 'street-flow'];
const STREET_LAYERS = ['feed-pipe', 'feed-flow', 'street-pipe', 'street-flow', 'street-hit', 'street-name', 'street-pts'];

/** Every pin on the map and where it stands. Geography is fixed; only what a pin says changes. */
const ANCHORS: { key: string; at: LngLat }[] = [
  ...Object.entries(NET_GEO.zones).map(([id, z]) => ({ key: 'z:' + id, at: z.inlet })),
  ...Object.entries(NET_GEO.res).map(([k, at]) => ({ key: 'r:' + k, at })),
  { key: 'works', at: NET_GEO.works },
  ...Object.entries(NET_GEO.zones).flatMap(([id, z]) => DISTRICTS[id].places.map((p, k) => ({ key: `p:${id}:${k}`, at: z.streets[p.street].line[z.streets[p.street].line.length - 1] }))),
];

export default function RealTownMap({ T, D, onFail }: { T: Town; D: Zoom | null; onFail: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const mapRef = useRef<GlMap | null>(null);
  const live = useRef({ T, D, onFail });
  const [pins, setPins] = useState<Record<string, HTMLDivElement>>({});
  const [ready, setReady] = useState(false);
  const zid = useMemo(() => (D ? T.zones.find((z) => z.on)?.id ?? null : null), [D, T.zones]);

  useEffect(() => { live.current = { T, D, onFail }; });

  useEffect(() => {
    let dead = false, map: GlMap | null = null, timer = 0;
    const giveUp = () => { if (!dead) live.current.onFail(); };
    // No answer from the tile server (offline, blocked): fall back to the drawn map.
    const wait = window.setTimeout(giveUp, 8000);

    fetch(STYLE_URL).then((r) => (r.ok ? r.json() : Promise.reject(new Error('style')))).then((style: StyleSpecification) => {
      if (dead || !box.current) return;
      const m = map = new GlMap({
        container: box.current,
        style: { ...style, layers: plain(style.layers) },
        bounds: BOUNDS, maxBounds: [[W - 0.02, S - 0.012], [E + 0.02, N + 0.012]],
        minZoom: 12, maxZoom: 17.5, dragRotate: false, pitchWithRotate: false, cooperativeGestures: true,
        attributionControl: { compact: true },
      });
      mapRef.current = m;
      m.touchZoomRotate.disableRotation();
      m.addControl(new NavigationControl({ showCompass: false }), 'bottom-right');

      m.on('load', () => {
        if (dead) return;
        window.clearTimeout(wait);
        const round = { 'line-cap': 'round', 'line-join': 'round' } as const;
        m.addSource('zones', { type: 'geojson', data: zonesData(live.current.T, false) });
        m.addSource('mains', { type: 'geojson', data: mainsData });
        for (const id of ['feed', 'street', 'pts']) m.addSource(id, { type: 'geojson', data: fc([]) });

        // zones: a faint tint, a thin edge, the one in view in the accent
        m.addLayer({ id: 'zone-fill', type: 'fill', source: 'zones', paint: {
          'fill-color': ['case', ['get', 'leak'], RED, BLUE],
          'fill-opacity': ['case', ['get', 'zoomed'], 0, ['get', 'on'], 0.1, ['get', 'leak'], 0.06, 0],
        } });
        m.addLayer({ id: 'zone-edge', type: 'line', source: 'zones', layout: round, paint: {
          'line-color': ['case', ['get', 'zoomed'], '#6B7487', ['get', 'leak'], RED, ['get', 'on'], BLUE, '#8A93A6'],
          'line-width': ['case', ['get', 'zoomed'], 1.2, ['get', 'on'], 2, 1],
          'line-opacity': ['case', ['get', 'zoomed'], ['case', ['get', 'on'], 0.6, 0.2], ['get', 'on'], 1, 0.7],
        } });

        // trunk mains, then the mains of the zone in view
        m.addLayer({ id: 'main-pipe', type: 'line', source: 'mains', layout: round, paint: { 'line-color': '#B9C6F4', 'line-width': ['case', ['get', 'big'], 5, 3.5] } });
        m.addLayer({ id: 'main-flow', type: 'line', source: 'mains', paint: { 'line-color': BLUE, 'line-width': ['case', ['get', 'big'], 2.2, 1.6], 'line-dasharray': DASH[0] } });
        m.addLayer({ id: 'feed-pipe', type: 'line', source: 'feed', layout: round, paint: { 'line-color': '#C9D3EC', 'line-width': 3 } });
        m.addLayer({ id: 'feed-flow', type: 'line', source: 'feed', paint: { 'line-color': '#6F8BF0', 'line-width': 1.4, 'line-dasharray': DASH[0] } });
        m.addLayer({ id: 'street-pipe', type: 'line', source: 'street', layout: round, paint: {
          'line-color': ['case', ['get', 'on'], BLUE, ['get', 'leak'], '#F4A3B6', '#9DB4F5'], 'line-width': ['case', ['get', 'on'], 8, 6],
        } });
        m.addLayer({ id: 'street-flow', type: 'line', source: 'street', paint: {
          'line-color': ['case', ['get', 'on'], '#FFFFFF', ['get', 'leak'], RED, BLUE], 'line-width': 2.2, 'line-dasharray': DASH[0],
        } });
        m.addLayer({ id: 'street-hit', type: 'line', source: 'street', paint: { 'line-color': '#000000', 'line-opacity': 0.01, 'line-width': 22 } });
        m.addLayer({ id: 'street-name', type: 'symbol', source: 'pts', filter: ['==', ['get', 'kind'], 'name'], layout: {
          'text-field': ['get', 'name'], 'text-font': ['Noto Sans Regular'], 'text-size': 12.5, 'text-anchor': 'bottom', 'text-offset': [0, -0.5], 'text-allow-overlap': true, 'text-ignore-placement': true,
        }, paint: {
          'text-color': ['case', ['get', 'leak'], '#B81E45', ['get', 'on'], '#1639B8', '#1C1C1E'], 'text-halo-color': '#FFFFFF', 'text-halo-width': 2,
        } });
        m.addLayer({ id: 'street-pts', type: 'circle', source: 'pts', filter: ['!=', ['get', 'kind'], 'name'], paint: {
          'circle-radius': ['case', ['==', ['get', 'kind'], 'leak'], 6, 3.5],
          'circle-color': ['case', ['==', ['get', 'kind'], 'leak'], RED, '#FFFFFF'],
          'circle-stroke-color': ['case', ['==', ['get', 'kind'], 'leak'], '#FFFFFF', '#4A5468'],
          'circle-stroke-width': ['case', ['==', ['get', 'kind'], 'leak'], 2, 1.5],
        } });

        m.on('click', 'zone-fill', (e) => {
          if (live.current.D) return;
          const id = e.features?.[0]?.properties?.id;
          live.current.T.zones.find((z) => z.id === id)?.pick();
        });
        m.on('click', 'street-hit', (e) => { live.current.D?.streets[Number(e.features?.[0]?.properties?.i)]?.pick(); });
        const hand = (on: boolean) => { m.getCanvas().style.cursor = on ? 'pointer' : ''; };
        m.on('mouseenter', 'zone-fill', () => { if (!live.current.D) hand(true); });
        m.on('mouseleave', 'zone-fill', () => hand(false));
        m.on('mouseenter', 'street-hit', () => hand(true));
        m.on('mouseleave', 'street-hit', () => hand(false));

        const made: Record<string, HTMLDivElement> = {};
        for (const a of ANCHORS) {
          const el = document.createElement('div');
          new Marker({ element: el, anchor: 'left', offset: [-9, 0] }).setLngLat(a.at).addTo(m);
          made[a.key] = el;
        }
        setPins(made);
        setReady(true);

        // Water moving along the mains.
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          let step = 0;
          timer = window.setInterval(() => {
            if (dead || live.current.T.flowCls !== 'run') return;
            step = (step + 1) % DASH.length;
            for (const id of FLOWS) m.setPaintProperty(id, 'line-dasharray', DASH[step]);
          }, 90);
        }
      });
    }).catch(giveUp);

    return () => {
      dead = true;
      window.clearTimeout(wait);
      window.clearInterval(timer);
      mapRef.current = null;
      map?.remove();
    };
  }, []);

  // Live state: selection, leaks, the street in view.
  const zoneKey = T.zones.map((z) => z.id + (z.on ? 1 : 0) + (z.leak ? 1 : 0)).join();
  const streetKey = D ? D.streets.map((s) => (s.on ? 1 : 0) + (s.leak ? 2 : 0)).join('') : '';
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    const { T: t, D: d } = live.current;
    const set = (id: string, data: unknown) => (map.getSource(id) as GeoJSONSource | undefined)?.setData(data as never);
    set('zones', zonesData(t, !!d));
    const s = streetsData(zid, d);
    set('feed', s.feed); set('street', s.street); set('pts', s.pts);
    for (const id of STREET_LAYERS) map.setLayoutProperty(id, 'visibility', d ? 'visible' : 'none');
    // Inside a zone the trunk mains step back so the street mains lead.
    for (const id of ['main-pipe', 'main-flow']) map.setPaintProperty(id, 'line-opacity', d ? 0.3 : 1);
  }, [ready, zid, zoneKey, streetKey]);

  // The camera: the whole town, or the zone in view.
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    const b = zid ? NET_GEO.zones[zid].box : null;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    map.fitBounds(b ? [[b[0], b[1]], [b[2], b[3]]] : BOUNDS, { padding: b ? { top: 32, bottom: 32, left: 32, right: 112 } : 0, duration: calm ? 0 : 900 });
  }, [ready, zid]);

  const pin = (key: string, node: ReactNode) => (pins[key] ? createPortal(node, pins[key], key) : null);

  return (
    <div className="cw-rmap" role="group" aria-label={D ? 'Street map of this zone with its water mains' : 'Street map of the town with its supply zones and trunk mains'}>
      <div ref={box} className="cw-rmap-c" />
      {/* town view: a dot for each zone, each reservoir and the works */}
      {D ? null : T.zones.map((z) => pin('z:' + z.id,
        <button className={'cw-pin' + (z.on ? ' on' : '')} onClick={z.pick} aria-pressed={z.on} aria-label={`${z.name}: ${z.status}, ${z.homes}, ${z.prs}. Zoom in`}>
          <i style={{ background: z.dot }} />
          <span>
            <b>{z.name}</b>
            {z.alert ? <small style={{ color: z.statusCol }}>{z.status}</small> : null}
          </span>
        </button>))}
      {T.res.map((r) => pin('r:' + r.k,
        <div className="cw-pin res">
          <i><u style={{ height: r.lvl + '%', background: r.col }} /></i>
          <span><b>{r.name}</b><small className="tnum">{r.lvl} % full</small></span>
        </div>))}
      {pin('works',
        <div className="cw-pin works">
          <i />
          <span><b>Treatment works</b><small className="tnum">{T.works.out}</small></span>
        </div>)}
      {/* zone view: where the water comes in, and the large users at the street ends */}
      {D && zid ? pin('z:' + zid,
        <div className="cw-pin inlet">
          <i />
          <span><b>From {D.inlet.name}</b><small className="tnum">{D.inlet.sub} · {D.totalTxt}</small></span>
        </div>) : null}
      {D && zid ? D.streets.flatMap((s) => s.places.map((p) => pin(`p:${zid}:${p.id.slice(1)}`,
        <button className={'cw-pin place' + (p.on ? ' on' : '')} onClick={p.pick} aria-pressed={p.on} aria-label={`${p.name}, ${p.ls.toFixed(1)} litres a second`}>
          <i><svg viewBox="-16 -16 32 32" aria-hidden="true"><Glyph kind={p.kind} /></svg></i>
          <span><b>{p.name}</b></span>
        </button>))) : null}
    </div>
  );
}
