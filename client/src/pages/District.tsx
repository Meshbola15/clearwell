import type { View } from '../view/buildView';
import { DH, DW } from '../view/district';
import { Glyph } from './glyphs';
import { keys } from './keys';

type Zoom = NonNullable<View['nw']['zoom']>;

/** Street map of one zone: roads, buildings, and the pipes under them. */
export default function District({ D }: { D: Zoom }) {
  const live = D.flowCls;
  return (
    <svg viewBox={`0 0 ${DW} ${DH}`} className="cw-map cw-dist" role="group" aria-label="Street map of this zone with its water mains">
      <rect width={DW} height={DH} className="land" />

      {/* buildings and the service pipes to them */}
      {D.streets.map((s) => (
        <g key={s.id} className={'cw-blds' + (s.on ? ' on' : '')}>
          {s.blds.map((b, k) => (
            <g key={k}>
              <path d={b.svc} className="svc" />
              <rect className="bld" x={-b.w / 2} y={-b.h / 2} width={b.w} height={b.h} rx={2} transform={`translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${b.rot.toFixed(1)})`} />
            </g>
          ))}
        </g>
      ))}

      {/* roads: casing then surface */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={D.spine} className="road-c" strokeWidth={40} />
        {D.streets.map((s) => <path key={s.id} d={s.road} className={'road-c' + (s.on ? ' on' : '')} strokeWidth={28} />)}
        {D.streets.flatMap((s) => s.places.map((p) => <path key={p.id} d={p.link} className="road-c" strokeWidth={14} />))}
        <path d={D.spine} className="road" strokeWidth={36} />
        {D.streets.map((s) => <path key={s.id} d={s.road} className="road" strokeWidth={24} />)}
        {D.streets.flatMap((s) => s.places.map((p) => <path key={p.id} d={p.link} className="road" strokeWidth={10} />))}
      </g>

      {/* water mains under the roads, with the flow moving through them */}
      <g fill="none" strokeLinecap="round">
        {D.segs.map((g, i) => <path key={i} d={g.d} className="pipe" strokeWidth={7} />)}
        {D.streets.map((s) => <path key={s.id} d={s.road} className="pipe" strokeWidth={5} />)}
        {D.streets.flatMap((s) => s.places.map((p) => <path key={p.id} d={p.link} className="pipe" strokeWidth={4} />))}
        {D.segs.map((g, i) => <path key={i} className={'cw-dflow ' + live} d={g.d} stroke="#1F4DEB" strokeWidth={3} strokeDasharray="3 13" style={{ animationDuration: g.dur }} />)}
        {D.streets.map((s) => <path key={s.id} className={'cw-dflow ' + live} d={s.road} stroke={s.leak ? '#E5395C' : '#1F4DEB'} strokeWidth={s.sw} strokeDasharray="2 14" style={{ animationDuration: s.dur }} />)}
        {D.streets.flatMap((s) => s.places.map((p) => <path key={p.id} className={'cw-dflow ' + live} d={p.link} stroke="#1F4DEB" strokeWidth={1.8} strokeDasharray="2 14" style={{ animationDuration: s.dur }} />))}
      </g>

      {/* where the trunk main enters the zone */}
      <g transform={`translate(${D.inlet.x} ${D.inlet.y})`}>
        <circle r={22} fill="#FFFFFF" stroke="#1F4DEB" strokeWidth={2} />
        <path d="M-9 0H5M1 -5L6 0L1 5" fill="none" stroke="#1F4DEB" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        <text x={-12} y={-34} className="halo" fontSize={16} fontWeight={500}>From {D.inlet.name}</text>
        <text x={-12} y={-34} fontSize={16} fontWeight={500} fill="#1C1C1E">From {D.inlet.name}</text>
        <text x={-12} y={46} className="halo tnum" fontSize={14}>{D.inlet.sub} · {D.totalTxt}</text>
        <text x={-12} y={46} fontSize={14} fill="#6B6B6B" className="tnum">{D.inlet.sub} · {D.totalTxt}</text>
      </g>

      {/* streets: hit area, valve, name along the road, leak */}
      {D.streets.map((s) => (
        <g key={s.id} className={'cw-dhit' + (s.on ? ' on' : '')} {...keys(s.pick)} aria-label={`${s.name}, ${s.homes} homes, ${s.flowTxt}`} aria-pressed={s.on}>
          <path d={s.road} stroke="transparent" strokeWidth={96} fill="none" />
          <g transform={`translate(${s.valve.x.toFixed(1)} ${s.valve.y.toFixed(1)}) rotate(${(s.valve.rot + 90).toFixed(1)})`}>
            <path d="M-7 -5L7 5V-5L-7 5Z" fill="#FFFFFF" stroke="#4A5468" strokeWidth={1.4} strokeLinejoin="round" />
          </g>
          <text transform={`translate(${s.label.x.toFixed(1)} ${s.label.y.toFixed(1)}) rotate(${s.label.rot.toFixed(1)})`} textAnchor="middle" dy={-12} className="sname">
            {s.name}
          </text>
          <text transform={`translate(${s.label.x.toFixed(1)} ${s.label.y.toFixed(1)}) rotate(${s.label.rot.toFixed(1)})`} textAnchor="middle" dy={24} className={'sflow tnum' + (s.leak ? ' bad' : '')}>
            {s.flowTxt}
          </text>
          {s.leakAt ? (
            <g>
              <circle className="cw-dleak" cx={s.leakAt.x} cy={s.leakAt.y} r={14} />
              <circle cx={s.leakAt.x} cy={s.leakAt.y} r={6} fill="#E5395C" stroke="#FFFFFF" strokeWidth={2} />
            </g>
          ) : null}
        </g>
      ))}

      {/* large users at the street ends */}
      {D.streets.flatMap((s) => s.places.map((p) => (
        <g key={p.id} className={'cw-dplace' + (p.on ? ' on' : '')} {...keys(p.pick)} aria-label={`${p.name}, ${p.ls.toFixed(1)} litres a second`} aria-pressed={p.on}>
          <rect x={p.cx - p.w / 2} y={p.cy - p.h / 2} width={p.w} height={p.h} rx={6} />
          <g transform={`translate(${p.cx.toFixed(1)} ${p.cy.toFixed(1)})`} className="gl"><Glyph kind={p.kind} /></g>
          <text x={p.cx} y={p.nameY} textAnchor="middle" className="pname halo">{p.name}</text>
          <text x={p.cx} y={p.nameY} textAnchor="middle" className="pname">{p.name}</text>
        </g>
      )))}
    </svg>
  );
}
