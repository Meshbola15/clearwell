// Generated from the Clearwell design (Main.dc.html). Edit freely: this file is now source.
import { Fragment } from 'react';
import type { View } from '../view/buildView';
import Modal from '../Modal';
import PlantStage from './PlantStage';

export default function OverviewPage({ V }: { V: View }) {
  return (
    <>
      <section className="cw-ph">
        <div style={{ display: "flex", flexDirection: "column", gap: "10px", minWidth: "0" }}>
          <h1 className="cw-h1">
            Kestrel Bend Water Treatment Works
          </h1>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <span className="cw-dot" style={{ width: "11px", height: "11px", background: V.ov.dot }} />
            <span style={{ fontSize: "16px", fontWeight: "500" }}>
              {V.ov.status}
            </span>
            <span className="cw-sub">
              {"Sat 12 Dec 2026, "}{V.clock}
            </span>
          </div>
        </div>
      </section>
      <section className="cw-panel" aria-label="Key figures">
        <div className="cw-cell" style={{ background: V.kf.outBg }}>
          <span className="k" style={{ color: "#DCE4FF" }}>
            Supplied to town
          </span>
          <div style={{ display: "flex", alignItems: "flex-end", gap: "8px" }}>
            <span className="px tnum" style={{ fontSize: "clamp(30px, 2.8vw, 44px)", color: "#FFFFFF" }}>
              {V.kf.out}
            </span>
            <span style={{ fontSize: "13px", fontWeight: "500", color: "#FFFFFF", paddingBottom: "3px" }}>
              ML/d
            </span>
          </div>
          <span className="s" style={{ color: "#DCE4FF" }}>
            {V.kf.outSub}
          </span>
        </div>
        <div className="cw-cell">
          <span className="k">
            Producing
          </span>
          <div style={{ display: "flex", alignItems: "flex-end", gap: "8px" }}>
            <span className="px tnum" style={{ fontSize: "clamp(30px, 2.8vw, 44px)" }}>
              {V.kf.prod}
            </span>
            <span style={{ fontSize: "13px", fontWeight: "500", color: "#4A4A4A", paddingBottom: "3px" }}>
              ML/d
            </span>
          </div>
          <span className="s">
            {V.kf.prodSub}
          </span>
        </div>
        <div className="cw-cell">
          <span className="k">
            Stored in clearwell
          </span>
          <div style={{ display: "flex", alignItems: "flex-end", gap: "8px" }}>
            <span className="px tnum" style={{ fontSize: "clamp(30px, 2.8vw, 44px)" }}>
              {V.kf.store}
            </span>
            <span style={{ fontSize: "13px", fontWeight: "500", color: "#4A4A4A", paddingBottom: "3px" }}>
              ML
            </span>
          </div>
          <span className="s" style={{ color: V.kf.storeCol }}>
            {V.kf.storeSub}
          </span>
        </div>
        <div className="cw-cell">
          <span className="k">
            Free chlorine
          </span>
          <div style={{ display: "flex", alignItems: "flex-end", gap: "8px" }}>
            <span className="px tnum" style={{ fontSize: "clamp(30px, 2.8vw, 44px)", color: V.kf.clCol }}>
              {V.kf.cl}
            </span>
            <span style={{ fontSize: "13px", fontWeight: "500", color: "#4A4A4A", paddingBottom: "3px" }}>
              mg/L
            </span>
          </div>
          <span className="s" style={{ color: V.kf.clSubCol }}>
            {V.kf.clSub}
          </span>
        </div>
      </section>
      <section id="train" className="cw-card" style={{ display: "flex", flexDirection: "column", gap: "16px", padding: "26px 26px 24px" }} aria-label="Process overview">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "14px 24px", flexWrap: "wrap" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <span className="cw-k">
              Process overview
            </span>
            <span className="cw-t">
              {V.procSub}
            </span>
          </div>
          <div className="cw-legend" aria-label="Pipe colours">
            <span>
              <i style={{ background: "#9C8762" }} />
              Raw water
            </span>
            <span>
              <i style={{ background: "#4799F5" }} />
              Settled
            </span>
            <span>
              <i style={{ background: "#1F4DEB" }} />
              Treated
            </span>
            <span>
              <i style={{ background: "#D9822B" }} />
              Backwash and sludge
            </span>
            <span>
              <i style={{ background: "#D9D9D9" }} />
              No flow
            </span>
          </div>
        </div>
        <div className="cw-mwrap">
          <PlantStage V={V} />
          <aside className={V.drawerCls} aria-label="Unit controls">
            <div className="cw-dh">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
                <span className="tnum" style={{ fontSize: "13px", color: "#6B6B6B" }}>
                  {"Stage "}{V.dr.num}{" · "}{V.dr.count}{" controls"}
                </span>
                <button className="cw-ibtn" style={{ width: "36px", height: "36px" }} aria-label="Close and zoom out" onClick={V.zoomOut}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </div>
              <h3 className="cw-h2" style={{ fontSize: "22px" }}>
                {V.dr.name}
              </h3>
              <span className="cw-sub tnum">
                {V.dr.summary}
              </span>
              {V.dr.hasWarn ? (
                <>
                  <div className="cw-mini" style={{ background: "#FDF1F4", color: "#8F1736" }}>
                    <span className="cw-dot" style={{ background: "#E5395C" }} />
                    <span>
                      {V.dr.warn}
                    </span>
                  </div>
                </>
              ) : null}
            </div>
            <div className="cw-dl">
              {V.items.map((it, i2) => (
                <Fragment key={i2}>
                  <div className={it.cls} id={it.dom}>
                    <div className="cw-ith">
                      <span className="cw-dot" style={{ background: it.dot, transition: "background-color .4s" }} />
                      <button className="cw-itb" onClick={it.pick} aria-expanded={it.sel}>
                        <span style={{ fontSize: "15px", fontWeight: "500" }}>
                          {it.name}
                        </span>
                        <span className="tnum" style={{ fontSize: "13px", color: "#6B6B6B" }}>
                          {it.id}{" · "}{it.status}
                        </span>
                      </button>
                      {it.hasSw ? (
                        <>
                          <label className={it.swCls}>
                            <input type="checkbox" checked={it.on} disabled={it.swDis} onChange={it.toggle} aria-label={it.swAria} />
                            <i />
                          </label>
                        </>
                      ) : null}
                      {it.isFilter ? (
                        <>
                          <span className={it.chipCls}>
                            {it.chip}
                          </span>
                        </>
                      ) : null}
                    </div>
                    {it.hasMsg ? (
                      <>
                        <p style={{ margin: "8px 0 0 21px", fontSize: "13px", lineHeight: "1.4", color: it.msgCol }}>
                          {it.msg}
                        </p>
                      </>
                    ) : null}
                    {it.hasConfirm ? (
                      <>
                        <Modal question={it.cfText} danger={it.cfCls.includes('red')}
                          confirmLabel={it.cfBtn} confirmCls={it.cfBtnCls.replace(' sm', '')} onConfirm={it.confirm} onCancel={it.cancel} />
                      </>
                    ) : null}
                    {it.sel ? (
                      <>
                        <div className="cw-itx">
                          {it.hasSp ? (
                            <>
                              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "10px" }}>
                                  <span style={{ fontSize: "13px", color: "#4A4A4A" }}>
                                    {it.spLabel}
                                  </span>
                                  <span className="tnum" style={{ fontSize: "13px", color: "#6B6B6B" }}>
                                    {"Now "}{it.spNow}
                                  </span>
                                </div>
                                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                                  <span className="px tnum" style={{ fontSize: "32px", minWidth: "84px", color: it.spCol }}>
                                    {it.spDraft}
                                  </span>
                                  <input type="range" min={it.min} max={it.max} step={it.step} value={it.spDraftNum} onChange={it.spInput} disabled={it.spDis} aria-label={it.spLabel} style={{ flex: "1", minWidth: "0", accentColor: "#1F4DEB" }} />
                                </div>
                                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                                  <button className="cw-primary sm" disabled={it.spApplyDis} onClick={it.spApply}>
                                    Apply
                                  </button>
                                  <span style={{ fontSize: "13px", color: "#6B6B6B" }}>
                                    {it.unitS}
                                  </span>
                                </div>
                              </div>
                            </>
                          ) : null}
                          {it.isFilter ? (
                            <>
                              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                                {it.fbtns.map((b, i3) => (
                                  <Fragment key={i3}>
                                    <button className={b.cls} disabled={b.dis} onClick={b.go}>
                                      {b.label}
                                    </button>
                                  </Fragment>
                                ))}
                              </div>
                              {it.bwOn ? (
                                <>
                                  <div style={{ display: "grid", gridTemplateColumns: "repeat(6, minmax(0, 1fr))", gap: "4px" }} role="img" aria-label={it.bwText}>
                                    {it.bwBars.map((x, i4) => (
                                      <Fragment key={i4}>
                                        <span style={{ height: "6px", borderRadius: "3px", background: x, transition: "background-color .3s" }} />
                                      </Fragment>
                                    ))}
                                  </div>
                                  <span style={{ fontSize: "13px", color: "#1F4DEB" }}>
                                    {it.bwText}
                                  </span>
                                </>
                              ) : null}
                            </>
                          ) : null}
                          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "1px", background: "#ECECEC", borderRadius: "12px", overflow: "hidden", border: "1px solid #ECECEC" }}>
                            {it.reads.map((r, i5) => (
                              <Fragment key={i5}>
                                <div style={{ background: "#FFFFFF", padding: "9px 12px", display: "flex", flexDirection: "column", gap: "2px" }}>
                                  <span style={{ fontSize: "12px", color: "#6B6B6B" }}>
                                    {r.l}
                                  </span>
                                  <span className="tnum" style={{ fontSize: "14px", fontWeight: "500" }}>
                                    {r.v}
                                  </span>
                                </div>
                              </Fragment>
                            ))}
                          </div>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", fontSize: "13px", color: "#4A4A4A" }}>
                            <span>
                              {it.modeText}
                            </span>
                            {it.isManual ? (
                              <>
                                <button className="cw-lnk" style={{ fontSize: "13px" }} onClick={it.toAuto}>
                                  Return to Auto
                                </button>
                              </>
                            ) : null}
                          </div>
                        </div>
                      </>
                    ) : null}
                  </div>
                </Fragment>
              ))}
            </div>
            <div style={{ padding: "12px 20px", borderTop: "1px solid #F0F0F0", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
              <button className="cw-lnk" style={{ fontSize: "14px" }} onClick={V.toEq}>
                All controls
              </button>
              <span className="cw-sub tnum" style={{ fontSize: "13px" }}>
                {V.dr.flow}
              </span>
            </div>
          </aside>
        </div>
      </section>
      <section className="cw-card" style={{ display: "flex", flexDirection: "column", gap: "6px" }} aria-label="Needs attention">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "12px", flexWrap: "wrap", paddingBottom: "8px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <span className="cw-k">
              Needs attention
            </span>
            <span className="cw-t">
              {V.att.sub}
            </span>
          </div>
          <button className="cw-lnk" onClick={V.go.al}>
            All alarms
          </button>
        </div>
        {V.att.items.map((a, i6) => (
          <Fragment key={i6}>
            <div className="cw-attn">
              <span className="cw-dot" style={{ background: a.dot, marginTop: "7px" }} />
              <div style={{ display: "flex", flexDirection: "column", gap: "3px", minWidth: "0", flex: "1 1 260px" }}>
                <span style={{ fontSize: "15px", fontWeight: "500" }}>
                  {a.title}
                </span>
                <span className="cw-sub" style={{ fontSize: "14px" }}>
                  {a.why}
                </span>
              </div>
              <button className={a.btnCls} disabled={a.dis} onClick={a.go}>
                {a.btn}
              </button>
            </div>
          </Fragment>
        ))}
        {V.att.none ? (
          <>
            <p className="cw-sub" style={{ margin: "0", padding: "12px 0" }}>
              Nothing needs you right now. Every stage is inside its limits.
            </p>
          </>
        ) : null}
      </section>
      <section className="cw-sys" aria-label="Across the site">
        {V.ovx.map((o, i7) => (
          <Fragment key={i7}>
            <button className="cw-sysb" onClick={o.go}>
              <span style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", color: "#6B6B6B" }}>
                <span className="cw-dot" style={{ background: o.dot }} />
                {o.k}
              </span>
              <span style={{ fontSize: "16px", fontWeight: "600", lineHeight: "1.3" }}>
                {o.v}
              </span>
              <span style={{ fontSize: "13px", color: "#4A4A4A" }}>
                {o.s}
              </span>
            </button>
          </Fragment>
        ))}
      </section>
      <section className="cw-card cw-scenarios" aria-label="Guided walkthroughs">
        <div className="cw-cardh">
          <span className="cw-k">Guided walkthroughs</span>
          <span className="cw-sub" style={{ fontSize: "13px" }}>Four routes through the simulated plant, by role</span>
        </div>
        <div className="cw-scenario-grid">
          {[
            { title: 'Respond to changing water quality', role: 'Shift operator · water quality officer', text: 'Review turbidity and chlorine trends, then record a verification sample.', action: 'Review water quality', go: V.go.wq },
            { title: 'Resolve a pump fault', role: 'Maintenance technician', text: 'Review high-lift pump 3’s vibration work order and record inspection progress.', action: 'Open work orders', go: V.go.wo },
            { title: 'Investigate a suspected leak', role: 'Distribution technician', text: 'Compare Old Town’s overnight demand and explore the affected supply area.', action: 'Explore the network', go: V.go.nw },
            { title: 'Hand over an unfinished shift', role: 'Shift supervisor · incoming operator', text: 'Review checks, carry unresolved issues forward, and sign off your notes.', action: 'Prepare handover', go: V.go.ho },
          ].map((scenario) => (
            <article className="cw-scenario" key={scenario.title}>
              <span className="cw-scenario-role">{scenario.role}</span>
              <h3>{scenario.title}</h3>
              <p>{scenario.text}</p>
              <button className="cw-lnk" onClick={scenario.go}>{scenario.action} <span aria-hidden="true">→</span></button>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
