// Generated from the Clearwell design (Main.dc.html). Edit freely: this file is now source.
import { Fragment } from 'react';
import type { View } from '../view/buildView';

export default function AlarmsPage({ V }: { V: View }) {
  return (
    <>
      <section className="cw-ph">
        <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
          <h1 className="cw-h1">
            Alarms
          </h1>
          <span className="cw-sub" style={{ fontSize: "15px" }}>
            {V.alv.sub}
          </span>
        </div>
      </section>
      <section className="cw-card" style={{ display: "flex", flexDirection: "column", gap: "12px" }} aria-label="Alarm list">
        <div className="cw-seg" role="tablist" aria-label="Alarm status">
          {V.alv.tabs.map((tb, i0) => (
            <Fragment key={i0}>
              <button role="tab" className={tb.cls} aria-selected={tb.on} onClick={tb.pick}>
                {tb.label}
                <span className="c tnum">
                  {tb.count}
                </span>
              </button>
            </Fragment>
          ))}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {V.alv.rows.map((a, i1) => (
            <Fragment key={i1}>
              <div className="cw-attn">
                <span className="cw-dot" style={{ background: a.dot, marginTop: "7px" }} />
                <div style={{ display: "flex", flexDirection: "column", gap: "3px", minWidth: "0", flex: "1 1 280px" }}>
                  <span style={{ fontSize: "15px", fontWeight: "500" }}>
                    {a.title}
                  </span>
                  <span className="cw-sub tnum" style={{ fontSize: "14px" }}>
                    {a.sev}{" · "}{a.where}{" · "}{a.when}
                  </span>
                </div>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                  <button className="cw-ghost sm" onClick={a.show}>
                    Show on plant
                  </button>
                  {a.isOpen ? (
                    <>
                      <button className="cw-primary sm" onClick={a.ack}>
                        Acknowledge
                      </button>
                    </>
                  ) : null}
                  {a.isAck ? (
                    <>
                      <span className="cw-sub" style={{ fontSize: "13px" }}>
                        {a.ackBy}
                      </span>
                    </>
                  ) : null}
                </div>
              </div>
            </Fragment>
          ))}
          {V.alv.none ? (
            <>
              <p className="cw-sub" style={{ margin: "0", padding: "12px 0" }}>
                {V.alv.empty}
              </p>
            </>
          ) : null}
        </div>
      </section>
    </>
  );
}
