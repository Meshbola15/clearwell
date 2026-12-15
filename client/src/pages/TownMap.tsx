import type { View } from '../view/buildView';
import { CONTOURS, PARK, RIVER, ROADS, TH, TW } from '../view/townmap';
import { keys } from './keys';
import { Glyph } from './glyphs';

type Town = View['nw']['town'];

/** Kestrel Bend: the five supply zones on a map, with the works, reservoirs and trunk mains. */
export default function TownMap({ T }: { T: Town }) {
  return (
    <svg viewBox={`0 0 ${TW} ${TH}`} className="cw-map cw-town" role="group" aria-label="Map of Kestrel Bend with its supply zones and trunk mains">
      <rect width={TW} height={TH} className="land" />
      {CONTOURS.map(([cx, cy, rx, ry], i) => <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} className="contour" />)}
      <path d={PARK} className="park" />

      {/* zones: tint, buildings, boundary */}
      {T.zones.map((z) => (
        <g key={z.id} className={'cw-tz' + (z.on ? ' on' : '') + (z.leak ? ' leak' : '')}>
          <path d={z.outline} className="fill" />
          {z.blds.map((b, k) => (
            <rect key={k} className="bld" x={-b.w / 2} y={-b.h / 2} width={b.w} height={b.h} rx={1.5} transform={`translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${b.r.toFixed(0)})`} />
          ))}
        </g>
      ))}

      <path id="cw-river-path" d={RIVER} className="river" />
      <text className="rname" dy={5}><textPath href="#cw-river-path" startOffset="22%">River Calder</textPath></text>

      <g fill="none" strokeLinecap="round">
        {ROADS.map((d, i) => <path key={i} d={d} className="road-c" strokeWidth={15} />)}
        {ROADS.map((d, i) => <path key={i} d={d} className="road" strokeWidth={12} />)}
      </g>

      {/* zone boundaries over the roads */}
      {T.zones.map((z) => <path key={z.id} d={z.outline} className={'cw-tzb' + (z.on ? ' on' : '') + (z.leak ? ' leak' : '')} />)}

      {/* trunk mains: works to reservoirs, reservoirs into the zones */}
      <g fill="none" strokeLinecap="round">
        {T.mains.map((m) => <path key={m.id} d={m.d} className="pipe" strokeWidth={m.big ? 9 : 7} />)}
        {T.mains.map((m) => <path key={m.id} d={m.d} className={'cw-dflow ' + T.flowCls} stroke="#1F4DEB" strokeWidth={m.big ? 3 : 2.4} strokeDasharray="3 13" />)}
      </g>

      {/* the treatment works */}
      <g transform={`translate(${T.works.x} ${T.works.y})`}>
        <path d="M-40 52C-44 70-50 84-56 96" className="intake" />
        <rect x={-62} y={-28} width={136} height={56} rx={10} fill="#1C1C1E" />
        <text x={-48} y={-5} fontSize={15} fontWeight={500} fill="#FFFFFF">Treatment works</text>
        <text x={-48} y={15} fontSize={13} fill="#C9CFDA" className="tnum">{T.works.out}</text>
      </g>

      {/* service reservoirs */}
      {T.res.map((r) => (
        <g key={r.k} transform={`translate(${r.x} ${r.y})`}>
          <rect x={-30} y={-22} width={60} height={44} rx={8} fill="#FFFFFF" stroke="#9AA3B5" strokeWidth={1.5} />
          <rect x={-27} y={-19 + (38 * (100 - r.lvl)) / 100} width={54} height={(38 * r.lvl) / 100} rx={5} fill={r.col} />
          <text x={0} y={5} textAnchor="middle" fontSize={14} fontWeight={600} fill="#1C1C1E" className="tnum">{r.lvl}%</text>
          <text x={0} y={-30} textAnchor="middle" fontSize={13} fontWeight={500} className="halo">{r.name}</text>
          <text x={0} y={-30} textAnchor="middle" fontSize={13} fontWeight={500} fill="#1C1C1E">{r.name}</text>
        </g>
      ))}

      {/* landmarks */}
      {T.zones.flatMap((z) => z.places.map((p) => (
        <g key={z.id + p.name} transform={`translate(${p.x} ${p.y})`} className="cw-tplace">
          <title>{p.name}</title>
          <circle r={13} />
          <g transform="scale(.62)" className="gl"><Glyph kind={p.kind} /></g>
        </g>
      )))}

      {/* zone labels: click a zone, or its label, to zoom in */}
      {T.zones.map((z) => (
        <g key={z.id} className={'cw-tzhit' + (z.on ? ' on' : '')} {...keys(z.pick)} aria-label={`${z.name}: ${z.status}, ${z.homes}, ${z.prs}. Zoom in`} aria-pressed={z.on}>
          <path d={z.outline} fill="transparent" />
          <g transform={`translate(${z.label[0]} ${z.label[1]})`}>
            <rect x={-82} y={-27} width={164} height={54} rx={10} className="card" />
            <rect x={-68} y={-14} width={8} height={8} rx={2} fill={z.dot} />
            <text x={-54} y={-5} fontSize={15} fontWeight={600} fill="#1C1C1E">{z.name}</text>
            <text x={-68} y={16} fontSize={12.5} fill={z.alert ? z.statusCol : '#6B6B6B'} className="tnum">{z.alert ? z.status : `${z.homes} · ${z.prs}`}</text>
            <path d="M66 -4L71 1L66 6" fill="none" stroke="#9AA3B5" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      ))}
    </svg>
  );
}
