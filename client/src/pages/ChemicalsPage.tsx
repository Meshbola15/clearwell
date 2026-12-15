import type { View } from '../view/buildView';
import { KpiPanel } from './parts';

type Tank = View['ch']['tanks'][number];

const TOP = 2, WAVE = 'M0 0' + 'q10 -5 20 0t20 0'.repeat(5) + 'V160H0Z';

/** A vessel drawn to its level: a tank of liquid, a silo with its cone, or a stack of bags. Dashes mark 7 days of cover. */
function Vessel({ t }: { t: Tank }) {
  const bot = t.kind === 'silo' ? 116 : 146, H = bot - TOP, at = (pct: number) => bot - (pct / 100) * H;
  const shell = t.kind === 'silo' ? 'M10 2H150a8 8 0 0 1 8 8V116L100 146H60L2 116V10a8 8 0 0 1 8 -8Z' : 'M14 2H146a12 12 0 0 1 12 12V134a12 12 0 0 1 -12 12H14a12 12 0 0 1 -12 -12V14a12 12 0 0 1 12 -12Z';
  const clip = 'vsl-' + t.kind, row = H / 10;
  return (
    <svg className="vz" viewBox="0 0 160 148" aria-hidden="true">
      <clipPath id={clip}><path d={shell} /></clipPath>
      <path d={shell} className="shell" />
      <g clipPath={`url(#${clip})`}>
        {t.order ? <rect x={0} y={at(t.lvl + t.order)} width={160} height={(t.order / 100) * H} className="od" /> : null}
        {t.kind === 'bags' ? (
          // ten courses of bags, one for each 10 %
          Array.from({ length: Math.round(t.lvl / 10) }, (_, r) => (
            [-1, 0, 1, 2].map((c) => <rect key={`${r}-${c}`} x={c * 52 + (r % 2 ? 30 : 4)} y={bot - (r + 1) * row + 1} width={50} height={row - 2} rx={4} className="lq" />)
          ))
        ) : t.kind === 'silo' ? (
          <path d={`M0 ${at(t.lvl) + 6}Q80 ${at(t.lvl) - 6} 160 ${at(t.lvl) + 6}V148H0Z`} className="lq" />
        ) : (
          <g transform={`translate(0 ${at(t.lvl)})`}><path d={WAVE} className="lq wave" /></g>
        )}
        {t.min != null ? <path d={`M0 ${at(t.min)}H160`} className="mn" /> : null}
      </g>
      <path d={shell} className="rim" />
    </svg>
  );
}

export default function ChemicalsPage({ V }: { V: View }) {
  return (
    <>
      <section className="cw-ph">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
          <h1 className="cw-h1">Chemicals</h1>
          <span className="cw-sub" style={{ fontSize: 15.5 }}>Stock in every tank, how long it lasts at today’s dose, and what is on order.</span>
        </div>
      </section>
      <KpiPanel kpi={V.ch.kpi} />

      <div className="cw-pair">
        <section className="cw-card cw-grow" aria-label="Tanks">
          <div className="cw-cardh">
            <span className="cw-k">Tank farm</span>
            <span className="cw-key"><span className="cw-minkey" />7 days of cover at today’s dose</span>
          </div>
          <div className="cw-farm">
            {V.ch.tanks.map((t) => (
              <button key={t.name} className={t.cls} aria-pressed={t.on} onClick={t.pick}
                aria-label={`${t.name}, ${t.pct} full, ${t.days} ${t.daysUnit}`}>
                <span className="hd"><span className="nm">{t.short}</span><span className="tnum">{t.pct}</span></span>
                <Vessel t={t} />
                <span className="vt">
                  <span className="dl tnum"><b style={{ color: t.daysCol }}>{t.days}</b>{t.daysUnit}</span>
                  <span className="vo tnum">{t.vol}</span>
                  {t.note ? <span className="nt" style={{ color: t.noteCol }}>{t.note}</span> : null}
                </span>
              </button>
            ))}
          </div>
        </section>

        <section id="chdetail" className="cw-card cw-detail cw-side-card" aria-label="Selected chemical">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={{ fontSize: 13.5, color: '#6B6B6B' }}>{V.ch.d.form}</span>
            <h2 className="cw-h2">{V.ch.d.name}</h2>
          </div>
          <dl className="cw-kv">
            {V.ch.d.facts.map((f) => (
              <div key={f.l}>
                <dt>{f.l}</dt>
                <dd className="tnum" style={{ color: f.col }}>{f.v}</dd>
              </div>
            ))}
          </dl>
          {V.ch.d.canOrder ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 'auto' }}>
              <button className="cw-primary" onClick={V.ch.d.order}>Order {V.ch.d.orderQty}</button>
              <span className="cw-sub" style={{ fontSize: 13 }}>About {V.ch.d.orderCost} · fills the tank to 90 %</span>
            </div>
          ) : null}
          {V.ch.d.ordered ? <div className="cw-toast" role="status" style={{ marginTop: 'auto' }}>On order · {V.ch.d.orderText}</div> : null}
        </section>
      </div>

      <div className="cw-pair">
        <section className="cw-card cw-grow" aria-label="Cost per ML">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span className="cw-k">Chemical cost per ML, last 14 days</span>
            <span className="cw-t">Cost rises with raw water turbidity: more alum, more lime</span>
          </div>
          <div className="cw-bars cw-fill cw-quiet" onPointerLeave={V.ch.leave}>
            {V.ch.bars.map((b, i) => (
              <div key={i} className={b.cls} onPointerEnter={b.enter}>
                <i style={{ height: b.h }} />
                <span className="bl tnum">{b.lbl}</span>
              </div>
            ))}
            {V.ch.hv ? (
              <span className={V.ch.hvCls} style={{ left: V.ch.hvLeft, top: -6 }}><strong>{V.ch.hvTip}</strong></span>
            ) : null}
          </div>
        </section>
        <section className="cw-card cw-side-card" aria-label="Deliveries">
          <span className="cw-k">Recent deliveries</span>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {V.ch.deliv.map((d) => (
              <div key={d.d + d.name} className="cw-dlv">
                <span className="tnum" style={{ color: '#6B6B6B' }}>{d.d}</span>
                <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                  <span style={{ fontWeight: 500 }}>{d.name}</span>
                  <span style={{ fontSize: 12.5, color: '#6B6B6B' }}>{d.sup}</span>
                </span>
                <span className="tnum">{d.qty}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
