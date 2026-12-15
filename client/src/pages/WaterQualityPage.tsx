// Generated from the Clearwell design (Main.dc.html). Edit freely: this file is now source.
import { Fragment } from 'react';
import type { View } from '../view/buildView';

export default function WaterQualityPage({ V }: { V: View }) {
  return (
    <>
      <section className="cw-ph">
        <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
          <h1 className="cw-h1">
            Water quality
          </h1>
          <span className="cw-sub" style={{ fontSize: "15px" }}>
            Results against the site’s operating permit. Field readings update live; bacteria results come back from the lab after 24 hours.
          </span>
        </div>
        <button className="cw-primary sm" onClick={V.wq.openLog}>
          Log a sample
        </button>
      </section>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", alignItems: "stretch" }}>
        <section className="cw-card" style={{ flex: "1 1 280px", display: "flex", flexDirection: "column", gap: "12px", background: V.wq.verdictBg }}>
          <span className="cw-k">
            Today
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke={V.wq.verdictCol} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3l7 3v6c0 4.4-3 7.6-7 9-4-1.4-7-4.6-7-9V6z" />
              <path d="M8.5 12.2l2.4 2.4 4.6-4.8" />
            </svg>
            <span style={{ fontSize: "24px", fontWeight: "600", color: V.wq.verdictCol }}>
              {V.wq.verdict}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: "10px" }}>
            <span className="px tnum" style={{ fontSize: "52px" }}>
              {V.wq.streak}
            </span>
            <span style={{ fontSize: "14px", color: "#4A4A4A", paddingBottom: "4px", maxWidth: "180px", lineHeight: "1.35" }}>
              {V.wq.streakTxt}
            </span>
          </div>
        </section>
        <section className="cw-card" style={{ flex: "999 1 520px", minWidth: "0", display: "flex", flexDirection: "column", gap: "12px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "12px", flexWrap: "wrap" }}>
            <span className="cw-k">
              Last 90 days
            </span>
            <span className="cw-sub tnum" style={{ fontSize: "13px" }}>
              {V.wq.passN}{" of 90 days fully compliant"}
            </span>
          </div>
          <div className="cw-days" role="img" aria-label={`${V.wq.passN} of the last 90 days fully compliant`}>
            {V.wq.days.map((d, i0) => (
              <Fragment key={i0}>
                <span className={d.cls} title={d.tip} />
              </Fragment>
            ))}
          </div>
          <div style={{ display: "flex", gap: "16px", fontSize: "13px", color: "#4A4A4A", flexWrap: "wrap" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
              <span className="cw-day" />
              Every sample passed
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
              <span className="cw-day bad" />
              A limit was broken
            </span>
            <span style={{ marginLeft: "auto", color: "#6B6B6B" }}>
              Hover a day for details
            </span>
          </div>
        </section>
      </div>
      {V.wq.logOpen ? (
        <>
          <section className="cw-card" style={{ display: "flex", flexDirection: "column", gap: "12px", border: "1.5px solid #D8E0FA", animation: "cwin .3s ease" }} aria-label="Log a sample">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
              <h2 className="cw-h2" style={{ fontSize: "20px" }}>
                Log a field sample
              </h2>
              <button className="cw-ghost sm" onClick={V.wq.closeLog}>
                Cancel
              </button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <span className="cw-lbl">
                <span>
                  Where was it taken?
                </span>
              </span>
              <div className="cw-pills">
                {V.wq.pts.map((t, i1) => (
                  <Fragment key={i1}>
                    <button className={t.cls} style={{ paddingRight: "14px" }} aria-pressed={t.on} onClick={t.pick}>
                      {t.label}
                    </button>
                  </Fragment>
                ))}
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(200px, 100%), 1fr))", gap: "12px", maxWidth: "520px" }}>
              <label className="cw-lbl">
                <span>
                  Free chlorine, mg/L
                </span>
                <input className="cw-in" inputMode="decimal" placeholder="0.40" value={V.wq.fcl} onChange={V.wq.setCl} />
              </label>
              <label className="cw-lbl">
                <span>
                  Turbidity, NTU
                </span>
                <input className="cw-in" inputMode="decimal" placeholder="0.15" value={V.wq.ftu} onChange={V.wq.setTu} />
              </label>
            </div>
            <p style={{ margin: "0", fontSize: "14px", color: V.wq.fMsgCol }}>
              {V.wq.fMsg}
            </p>
            <div>
              <button className="cw-primary sm" disabled={V.wq.saveDis} onClick={V.wq.save}>
                Save sample
              </button>
            </div>
          </section>
        </>
      ) : null}
      <section className="cw-card" style={{ display: "flex", flexDirection: "column", gap: "10px" }} aria-label="Parameters">
        <h2 className="cw-h2" style={{ fontSize: "20px" }}>
          Parameters
        </h2>
        <div className="cw-tw">
          <table className="cw-t">
            <thead>
              <tr>
                <th style={{ width: "32%" }}>
                  Parameter
                </th>
                <th style={{ width: "18%" }}>
                  Permit limit
                </th>
                <th style={{ width: "16%" }}>
                  Latest
                </th>
                <th style={{ width: "18%" }}>
                  Today
                </th>
                <th style={{ width: "16%" }}>
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {V.wq.rows.map((r, i2) => (
                <Fragment key={i2}>
                  <tr>
                    <td>
                      <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                        <span style={{ fontWeight: "500" }}>
                          {r.name}
                        </span>
                        <span style={{ fontSize: "12px", color: "#6B6B6B" }}>
                          {r.tgt}
                        </span>
                      </div>
                    </td>
                    <td className="tnum">
                      {r.lim}
                    </td>
                    <td className="tnum" style={{ color: r.vCol, fontWeight: "500" }}>
                      {r.v}
                    </td>
                    <td className="tnum" style={{ color: "#4A4A4A" }}>
                      {r.range}
                    </td>
                    <td>
                      <span className={r.chipCls}>
                        {r.chip}
                      </span>
                    </td>
                  </tr>
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="cw-card" style={{ display: "flex", flexDirection: "column", gap: "10px" }} aria-label="Samples">
        <h2 className="cw-h2" style={{ fontSize: "20px" }}>
          Recent samples
        </h2>
        <div className="cw-tw">
          <table className="cw-t">
            <thead>
              <tr>
                <th style={{ width: "12%" }}>
                  Sample
                </th>
                <th style={{ width: "22%" }}>
                  Where
                </th>
                <th style={{ width: "14%" }}>
                  Taken
                </th>
                <th style={{ width: "14%" }}>
                  Chlorine
                </th>
                <th style={{ width: "13%" }}>
                  Turbidity
                </th>
                <th style={{ width: "25%" }}>
                  Bacteria
                </th>
              </tr>
            </thead>
            <tbody>
              {V.wq.samples.map((s, i3) => (
                <Fragment key={i3}>
                  <tr>
                    <td className="tnum" style={{ color: "#6B6B6B" }}>
                      {s.id}
                    </td>
                    <td style={{ fontWeight: "500" }}>
                      {s.pt}
                    </td>
                    <td className="tnum">
                      {s.t}
                      <div style={{ fontSize: "12px", color: "#6B6B6B" }}>
                        {s.by}
                      </div>
                    </td>
                    <td className="tnum" style={{ color: s.clCol }}>
                      {s.cl}
                    </td>
                    <td className="tnum">
                      {s.tu}
                    </td>
                    <td style={{ color: "#4A4A4A" }}>
                      {s.bact}
                    </td>
                  </tr>
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
