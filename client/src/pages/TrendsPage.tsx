// Generated from the Clearwell design (Main.dc.html). Edit freely: this file is now source.
import { Fragment } from 'react';
import type { View } from '../view/buildView';

export default function TrendsPage({ V }: { V: View }) {
  return (
    <>
      <section className="cw-ph">
        <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
          <h1 className="cw-h1">
            Trends
          </h1>
          <span className="cw-sub" style={{ fontSize: "15px" }}>
            {V.tr.sub}
          </span>
        </div>
        <div className="cw-seg" role="radiogroup" aria-label="Time range">
          {V.tr.ranges.map((r, i0) => (
            <Fragment key={i0}>
              <button role="radio" className={r.cls} aria-checked={r.on} onClick={r.pick}>
                {r.label}
              </button>
            </Fragment>
          ))}
        </div>
      </section>
      {V.tr.groups.map((g) => (
      <section key={g.name} className="cw-trg" aria-label={g.name}>
      <h2 className="cw-h3">{g.name}</h2>
      <div className="cw-grid2">
        {g.charts.map((c) => (
          <Fragment key={c.name}>
            <section className="cw-card" style={{ display: "flex", flexDirection: "column", gap: "12px", minWidth: "0" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px", minWidth: "0" }}>
                  <span className="cw-k" style={{ whiteSpace: "normal" }}>
                    {c.name}
                  </span>
                  <div style={{ display: "flex", alignItems: "flex-end", gap: "6px" }}>
                    <span className="px tnum" style={{ fontSize: "34px", color: c.curCol }}>
                      {c.cur}
                    </span>
                    <span style={{ fontSize: "13px", fontWeight: "500", color: "#4A4A4A", paddingBottom: "2px" }}>
                      {c.unit}
                    </span>
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "6px" }}>
                  <span className={c.chipCls}>
                    {c.chip}
                  </span>
                  <span className="cw-sub tnum" style={{ fontSize: "13px" }}>
                    {c.sub}
                  </span>
                </div>
              </div>
              <div className="cw-plot" style={{ height: "170px", marginTop: "16px" }} role="img" aria-label={c.aria} onPointerMove={c.move} onPointerLeave={c.leave}>
                <svg viewBox="0 0 600 200" preserveAspectRatio="none" aria-hidden="true" style={{ position: "absolute", inset: "0", width: "100%", height: "100%", overflow: "visible" }}>
                  <path d="M0 0.5H600M0 100H600" stroke="#F4F4F5" strokeWidth="1" vectorEffect="non-scaling-stroke" fill="none" />
                  <path d="M0 199.5H600" stroke="#D9D9D9" strokeWidth="1" vectorEffect="non-scaling-stroke" fill="none" />
                  <path d={c.area} fill="#1F4DEB" fillOpacity=".07" />
                  <path d={c.lim} stroke="#E5395C" strokeWidth="1.5" strokeDasharray="5 4" vectorEffect="non-scaling-stroke" fill="none" />
                  <path d={c.line2} stroke="#9A9A9A" strokeWidth="2" strokeDasharray="6 5" vectorEffect="non-scaling-stroke" fill="none" />
                  <path d={c.line} stroke="#1F4DEB" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" fill="none" />
                </svg>
                {c.yt.map((y, i2) => (
                  <Fragment key={i2}>
                    <span className="cw-yt tnum" style={{ top: y.top }}>
                      {y.l}
                    </span>
                  </Fragment>
                ))}
                <span className="cw-now" style={{ left: c.dotLeft, top: c.dotTop }} />
                {c.hv ? (
                  <>
                    <span className="cw-cross" style={{ left: c.hx }} />
                    <span className="cw-hdot" style={{ left: c.hx, top: c.hy }} />
                    <span className={c.tipCls} style={{ left: c.hx }}>
                      <span style={{ color: "#6B6B6B" }}>
                        {c.htime}
                      </span>
                      <strong>
                        {c.hval}
                      </strong>
                    </span>
                  </>
                ) : null}
              </div>
              <div className="cw-xts">
                {c.xt.map((x, i3) => (
                  <Fragment key={i3}>
                    <span className={x.cls} style={{ left: x.left }}>
                      {x.l}
                    </span>
                  </Fragment>
                ))}
              </div>
            </section>
          </Fragment>
        ))}
      </div>
      </section>
      ))}
    </>
  );
}
