import type { ReactNode } from 'react';
import type { View } from '../view/buildView';
import { KpiPanel } from './parts';
import Modal from '../Modal';

const IDLE = '#C9CFDA';

const ICON = {
  grid: 'M9 1.5L3 9h4.5L7 14.5 13 7H8.5Z',
  gen: 'M8 1.5C8 1.5 3 7 3 10a5 5 0 0 0 10 0C13 7 8 1.5 8 1.5Z',
  sol: 'M8 5a3 3 0 1 0 0 6a3 3 0 1 0 0-6M8 1v1.5M8 13.5V15M1 8h1.5M13.5 8H15M3 3l1 1M12 12l1 1M13 3l-1 1M4 12l-1 1',
};

/** A source on the diagram: its name and output, with its icon in the series colour while it supplies the plant. */
function Source({ y, h = 64, icon, label, sub, live, col, children }: { y: number; h?: number; icon: keyof typeof ICON; label: string; sub: string; live: boolean; col: string; children?: ReactNode }) {
  return (
    <g transform={`translate(0 ${y})`}>
      <rect x={0.75} y={0.75} width={130.5} height={h - 1.5} rx={10} fill="#FFFFFF" stroke={live ? col : '#E3E6EC'} strokeWidth={live ? 1.5 : 1} />
      <path d={ICON[icon]} transform="translate(12 13)" fill="none" stroke={live ? col : '#9AA3B5'} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      <text x={36} y={26} fontSize={13} fill="#6B6B6B">{label}</text>
      <text x={36} y={47} fontSize={15} fontWeight={500} fill={live ? '#1C1C1E' : '#6B6B6B'} className="tnum">{sub}</text>
      {children}
    </g>
  );
}

/** The line from a source to the plant, with its breaker: closed and flowing when live, open and dashed when not. */
function Feeder({ d, y, live, col }: { d: string; y: number; live: boolean; col: string }) {
  return (
    <g fill="none">
      <path d={d} stroke={live ? col : IDLE} strokeWidth={live ? 4 : 1.5} strokeDasharray={live ? undefined : '3 4'} />
      {live ? <path d={d} className="flow" /> : null}
      <rect x={149} y={y - 7} width={14} height={14} rx={3} fill={live ? col : '#FFFFFF'} stroke={live ? '#FFFFFF' : IDLE} strokeWidth={live ? 2 : 1.5} />
      {live ? null : <path d={`M153 ${y + 3}L159 ${y - 3}`} stroke="#9AA3B5" strokeWidth={1.5} strokeLinecap="round" />}
    </g>
  );
}

export default function EnergyPage({ V }: { V: View }) {
  const s = V.en.sld;
  const feeders = [
    { y: 208, d: 'M132 208H176Q184 208 184 200V128Q184 120 192 120H212', live: s.sol.live, col: '#00B894' },
    { y: 32, d: 'M132 32H176Q184 32 184 40V112Q184 120 192 120H212', live: s.grid.live, col: '#1F4DEB' },
    { y: 120, d: 'M132 120H212', live: s.gen.live, col: '#F47230' },
  ].sort((a, b) => Number(a.live) - Number(b.live));
  return (
    <>
      <section className="cw-ph">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
          <h1 className="cw-h1">Energy</h1>
          <span className="cw-sub" style={{ fontSize: 15.5 }}>Where the plant’s power comes from, what it costs and which machines use it.</span>
        </div>
      </section>
      <KpiPanel kpi={V.en.kpi} />

      <div className="cw-pair">
        <section className="cw-card cw-side-card" aria-label="Power source">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span className="cw-k">Power source</span>
            <span className="cw-t">{V.en.src}</span>
            <span className="cw-sub" style={{ fontSize: 14 }}>{V.en.srcSub}</span>
          </div>

          <svg className="cw-sld" viewBox="0 0 296 240" role="img"
            aria-label={`Power flow. Grid ${s.grid.kw}, generator ${s.gen.kw} with ${s.gen.hrs} of fuel, solar ${s.sol.kw}, plant load ${s.plant}.`}>
            {/* idle lines first, so a live one always lies on top where they join */}
            {feeders.map((f) => <Feeder key={f.y} {...f} />)}
            <Source y={0} icon="grid" label="Grid" sub={s.grid.kw} live={s.grid.live} col="#1F4DEB" />
            <Source y={80} h={80} icon="gen" label="Generator" sub={s.gen.kw} live={s.gen.live} col="#F47230">
              {/* diesel: 48 h scale, tick at the 24 h minimum */}
              <rect x={12} y={61} width={76} height={4} rx={2} fill="#EEF0F4" />
              <rect x={12} y={61} width={(76 * Number(s.gen.fuel)) / 100} height={4} rx={2} fill={s.gen.fuelLow ? '#E5395C' : '#9AA3B5'} />
              <path d="M50 58V68" stroke="#1C1C1E" strokeWidth={1.5} />
              <text x={120} y={67} fontSize={12} textAnchor="end" fill={s.gen.fuelLow ? '#B81E45' : '#6B6B6B'} className="tnum">{s.gen.hrs}</text>
            </Source>
            <Source y={176} icon="sol" label="Solar" sub={s.sol.kw} live={s.sol.live} col="#00B894" />
            <rect x={212} y={84} width={84} height={72} rx={10} fill="#F4F5F7" />
            <text x={254} y={114} fontSize={13} textAnchor="middle" fill="#6B6B6B">Plant load</text>
            <text x={254} y={138} fontSize={18} fontWeight={500} textAnchor="middle" fill="#1C1C1E" className="tnum">{s.plant}</text>
          </svg>

          {V.en.cf ? (
            <Modal question={V.en.cfText} confirmLabel={V.en.cfBtn} onConfirm={V.en.go} onCancel={V.en.cancel} />
          ) : null}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 'auto' }}>
            <button className={V.en.btnCls} style={{ alignSelf: 'flex-start' }} disabled={V.en.btnDis} onClick={V.en.ask}>{V.en.btn}</button>
            <span className="cw-sub" style={{ fontSize: 13 }}>{V.en.btnNote}</span>
          </div>
        </section>

        <section className="cw-card cw-grow" aria-label="Energy today">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span className="cw-k">Energy today, by hour</span>
            <span className="cw-t">The grid dropped from 02:00 to 05:00 and the generator carried the plant</span>
          </div>
          <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', fontSize: 13.5 }}>
            {V.en.legend.map((l) => (
              <span key={l.l} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 10, height: 10, borderRadius: 2, background: l.c }} />
                {l.l}
                <span className="tnum" style={{ color: '#6B6B6B' }}>{l.v}</span>
              </span>
            ))}
          </div>
          <div className="cw-bars cw-fill" onPointerLeave={V.en.leave}>
            {V.en.bars.map((b, i) => (
              <div key={i} className={b.cls} onPointerEnter={b.enter}>
                {b.segs.map((g, j) => <i key={j} style={{ height: g.h, background: g.bg }} />)}
                <span className="bl tnum">{b.lbl}</span>
              </div>
            ))}
            {V.en.hv ? <span className={V.en.hvCls} style={{ left: V.en.hvLeft, top: -6 }}><strong>{V.en.hvTip}</strong></span> : null}
          </div>
        </section>
      </div>

      <section className="cw-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }} aria-label="Biggest users">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="cw-k">Biggest users right now</span>
          <span className="cw-t">{V.en.drivesNote}</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {V.en.drives.map((d) => (
            <div key={d.id} className="cw-drv">
              <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                <span style={{ fontWeight: 500 }}>{d.name}</span>
                <span className="tnum" style={{ fontSize: 12.5, color: '#6B6B6B' }}>{d.id}</span>
              </span>
              <span className="cw-meter"><i style={{ width: d.w, background: d.bar }} /></span>
              <span className="tnum" style={{ textAlign: 'right', fontWeight: 500 }}>{d.kw}</span>
              <span className="tnum" style={{ textAlign: 'right', color: '#6B6B6B' }}>{d.share}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
