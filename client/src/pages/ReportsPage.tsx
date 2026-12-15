// Generated from the Clearwell design (Main.dc.html). Edit freely: this file is now source.
import { Fragment } from 'react';
import type { View } from '../view/buildView';

export default function ReportsPage({ V }: { V: View }) {
  return (
    <>
      <section className="cw-ph">
        <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
          <h1 className="cw-h1">
            Reports
          </h1>
          <span className="cw-sub" style={{ fontSize: "15px" }}>
            Production, quality, energy and cost for the period. Export it or send it to the regulator.
          </span>
        </div>
        <div className="cw-seg" role="radiogroup" aria-label="Period">
          {V.rp.periods.map((r, i0) => (
            <Fragment key={i0}>
              <button role="radio" className={r.cls} aria-checked={r.on} onClick={r.pick}>
                {r.label}
              </button>
            </Fragment>
          ))}
        </div>
      </section>
      {V.rp.hasToast ? (
        <>
          <div className="cw-toast" role="status">
            {V.rp.toast}
          </div>
        </>
      ) : null}
      <section className="cw-panel" aria-label="Key figures">
        {V.rp.kpi.map((q, i1) => (
          <Fragment key={i1}>
            <div className="cw-cell">
              <span className="k">
                {q.k}
              </span>
              <div style={{ display: "flex", alignItems: "flex-end", gap: "8px", minWidth: "0" }}>
                <span className="px tnum" style={{ fontSize: "clamp(28px, 2.5vw, 40px)", color: q.vCol, whiteSpace: "nowrap" }}>
                  {q.v}
                </span>
                <span style={{ fontSize: "13px", fontWeight: "500", color: "#4A4A4A", paddingBottom: "3px" }}>
                  {q.u}
                </span>
              </div>
              <span className="s">
                {q.s}
              </span>
            </div>
          </Fragment>
        ))}
      </section>
      <section className="cw-card" style={{ display: "flex", flexDirection: "column", gap: "12px" }} aria-label="Production">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", flexWrap: "wrap" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <span className="cw-k">
              {V.rp.chartTitle}
            </span>
            <span className="cw-t">
              Design capacity 47.5 ML/d
            </span>
          </div>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <button className="cw-ghost sm" onClick={V.rp.csv}>
              Download CSV
            </button>
            <button className="cw-ghost sm" onClick={V.rp.email}>
              Email to regulator
            </button>
            <button className="cw-primary sm" onClick={V.rp.pdf}>
              Export PDF
            </button>
          </div>
        </div>
        <div className="cw-plot" style={{ height: "200px", marginTop: "14px" }} role="img" aria-label={V.rp.chart.aria} onPointerMove={V.rp.chart.move} onPointerLeave={V.rp.chart.leave}>
          <svg viewBox="0 0 600 200" preserveAspectRatio="none" aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
            <path d="M0 0.5H600M0 100H600" stroke="#F4F4F5" strokeWidth={1} vectorEffect="non-scaling-stroke" fill="none" />
            <path d="M0 199.5H600" stroke="#D9D9D9" strokeWidth={1} vectorEffect="non-scaling-stroke" fill="none" />
            <path d={V.rp.chart.area} fill="#1F4DEB" fillOpacity={0.07} />
            <path d={V.rp.chart.lim} stroke="#9A9A9A" strokeWidth={1.5} strokeDasharray="5 4" vectorEffect="non-scaling-stroke" fill="none" />
            <path d={V.rp.chart.line} stroke="#1F4DEB" strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" fill="none" />
          </svg>
          {V.rp.chart.yt.map((y) => (
            <span key={y.l} className="cw-yt tnum" style={{ top: y.top }}>
              {y.l}
            </span>
          ))}
          {V.rp.chart.lims.map((l) => (
            <span key={l.l} className="cw-lim tnum" style={{ top: l.top, color: "#6B6B6B" }}>
              {l.l}
            </span>
          ))}
          {V.rp.chart.hv ? (
            <>
              <span className="cw-cross" style={{ left: V.rp.chart.hx }} />
              <span className="cw-hdot" style={{ left: V.rp.chart.hx, top: V.rp.chart.hy }} />
              <span className={V.rp.chart.tipCls} style={{ left: V.rp.chart.hx }}>
                <span style={{ color: "#6B6B6B" }}>
                  {V.rp.chart.htime}
                </span>
                <strong>
                  {V.rp.chart.hval}
                </strong>
              </span>
            </>
          ) : null}
        </div>
        <div className="cw-xts">
          {V.rp.chart.xt.map((x) => (
            <span key={x.l} className={x.cls} style={{ left: x.left }}>
              {x.l}
            </span>
          ))}
        </div>
      </section>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", alignItems: "flex-start" }}>
        <section className="cw-card" style={{ flex: "999 1 560px", minWidth: "0", display: "flex", flexDirection: "column", gap: "10px" }} aria-label="Breakdown">
          <span className="cw-k">
            Breakdown
          </span>
          <div className="cw-tw">
            <table className="cw-t">
              <thead>
                <tr>
                  <th style={{ width: "20%" }}>
                    Period
                  </th>
                  <th style={{ width: "15%" }}>
                    Produced
                  </th>
                  <th style={{ width: "16%" }}>
                    Max turbidity
                  </th>
                  <th style={{ width: "15%" }}>
                    Min chlorine
                  </th>
                  <th style={{ width: "12%" }}>
                    kWh/ML
                  </th>
                  <th style={{ width: "22%" }}>
                    Note
                  </th>
                </tr>
              </thead>
              <tbody>
                {V.rp.rows.map((r, i3) => (
                  <Fragment key={i3}>
                    <tr>
                      <td style={{ fontWeight: "500" }}>
                        {r.d}
                      </td>
                      <td className="tnum">
                        {r.p}
                      </td>
                      <td className="tnum">
                        {r.t}{" NTU"}
                      </td>
                      <td className="tnum">
                        {r.c}{" mg/L"}
                      </td>
                      <td className="tnum">
                        {r.e}
                      </td>
                      <td style={{ color: r.noteCol }}>
                        {r.note}
                      </td>
                    </tr>
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="cw-card" style={{ flex: "1 1 320px", minWidth: "0", display: "flex", flexDirection: "column", gap: "10px" }} aria-label="Exports">
          <span className="cw-k">
            Recent exports
          </span>
          {V.rp.exports.map((x, i4) => (
            <Fragment key={i4}>
              <div style={{ display: "flex", gap: "12px", alignItems: "flex-start", padding: "12px 0", borderTop: "1px solid #F2F2F2" }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1F4DEB" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "0 0 auto", marginTop: "2px" }}>
                  <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
                  <path d="M14 3v5h5" />
                </svg>
                <span style={{ display: "flex", flexDirection: "column", gap: "2px", minWidth: "0" }}>
                  <span style={{ fontSize: "14px", fontWeight: "500", overflowWrap: "anywhere" }}>
                    {x.name}
                  </span>
                  <span style={{ fontSize: "13px", color: "#6B6B6B" }}>
                    {x.t}{" · "}{x.by}
                  </span>
                </span>
              </div>
            </Fragment>
          ))}
        </section>
      </div>
    </>
  );
}
