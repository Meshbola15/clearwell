// Generated from the Clearwell design (Main.dc.html). Edit freely: this file is now source.
import { Fragment } from 'react';
import type { View } from '../view/buildView';

export default function HandoverPage({ V }: { V: View }) {
  return (
    <>
      <section className="cw-ph">
        <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
          <h1 className="cw-h1">
            Shift handover
          </h1>
          <span className="cw-sub" style={{ fontSize: "15px" }}>
            {V.ho.shift}{" · "}{V.ho.crew}
          </span>
        </div>
      </section>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", alignItems: "flex-start" }}>
        <div style={{ flex: "999 1 520px", minWidth: "0", display: "flex", flexDirection: "column", gap: "16px" }}>
          <section className="cw-card" style={{ display: "flex", flexDirection: "column", gap: "12px" }} aria-label="Shift summary">
            <span className="cw-k">
              This shift so far
            </span>
            <div className="cw-facts cw-f3">
              {V.ho.sum.map((f, i0) => (
                <Fragment key={i0}>
                  <div>
                    <span className="l">
                      {f.l}
                    </span>
                    <span className="v tnum" style={{ fontSize: "17px" }}>
                      {f.v}
                    </span>
                  </div>
                </Fragment>
              ))}
            </div>
          </section>
          <section className="cw-card" style={{ display: "flex", flexDirection: "column", gap: "10px" }} aria-label="Round checks">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "10px" }}>
              <span className="cw-k">
                Walk-round checks
              </span>
              <span className="cw-sub tnum">
                {V.ho.prog}
              </span>
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              {V.ho.checks.map((c, i1) => (
                <Fragment key={i1}>
                  <label className={c.cls}>
                    <input type="checkbox" checked={c.on} disabled={c.dis} onChange={c.toggle} />
                    <span>
                      {c.text}
                    </span>
                  </label>
                </Fragment>
              ))}
            </div>
          </section>
          <section className="cw-card" style={{ display: "flex", flexDirection: "column", gap: "12px" }} aria-label="Notes">
            <span className="cw-k">
              Notes for the night shift
            </span>
            {V.ho.hasCarry ? (
              <>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <span style={{ fontSize: "13px", color: "#6B6B6B" }}>
                    Carried over automatically
                  </span>
                  {V.ho.carry.map((a, i2) => (
                    <Fragment key={i2}>
                      <span style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "14px" }}>
                        <span className="cw-dot" style={{ background: a.dot }} />
                        {a.title}
                      </span>
                    </Fragment>
                  ))}
                </div>
              </>
            ) : null}
            <textarea className="cw-in" style={{ height: "110px", padding: "12px 14px", resize: "vertical", lineHeight: "1.5" }} placeholder="What should Ravi know? Anything you changed, anything to watch." aria-label="Notes for the night shift" disabled={V.ho.noteDis} value={V.ho.note} onChange={V.ho.setNote} />
            {V.ho.signed ? (
              <>
                <div className="cw-toast" role="status" style={{ justifyContent: "space-between" }}>
                  <span>
                    {V.ho.signedText}
                  </span>
                  <button className="cw-lnk" style={{ fontSize: "14px" }} onClick={V.ho.reopen}>
                    Undo
                  </button>
                </div>
              </>
            ) : null}
            <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
              <button className="cw-primary" disabled={V.ho.signDis} onClick={V.ho.sign}>
                Sign off and hand over
              </button>
              <span className="cw-sub" style={{ fontSize: "14px" }}>
                {V.ho.signMsg}
              </span>
            </div>
          </section>
        </div>
        <section className="cw-card" style={{ flex: "1 1 320px", minWidth: "0", display: "flex", flexDirection: "column", gap: "10px" }} aria-label="Earlier handovers">
          <span className="cw-k">
            Earlier handovers
          </span>
          {V.ho.prev.map((p, i3) => (
            <Fragment key={i3}>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px", padding: "14px 0", borderTop: "1px solid #F2F2F2" }}>
                <span className="tnum" style={{ fontSize: "13px", color: "#6B6B6B" }}>
                  {p.t}{" · "}{p.shift}{" · "}{p.by}
                </span>
                <span style={{ fontSize: "14px", lineHeight: "1.55" }}>
                  {p.text}
                </span>
              </div>
            </Fragment>
          ))}
        </section>
      </div>
    </>
  );
}
