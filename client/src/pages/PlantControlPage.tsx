// Generated from the Clearwell design (Main.dc.html). Edit freely: this file is now source.
import { Fragment } from 'react';
import type { View } from '../view/buildView';
import Modal from '../Modal';

export default function PlantControlPage({ V }: { V: View }) {
  return (
    <>
      <section className="cw-ph">
        <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
          <h1 className="cw-h1">
            Plant control
          </h1>
          <span className="cw-sub" style={{ fontSize: "15px" }}>
            Plant-wide modes, sequences and safety settings. Every action is logged.
          </span>
        </div>
      </section>
      <section className="cw-card" style={{ display: "flex", flexDirection: "column", gap: "16px" }} aria-label="Plant control">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "16px 24px", flexWrap: "wrap" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px", minWidth: "0", flex: "1 1 360px" }}>
            <span className="cw-k">
              Right now
            </span>
            <span className="cw-t">
              {V.pcSub}
            </span>
            {V.isTech ? (
              <>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "14px", color: "#6B6B6B" }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="5" y="11" width="14" height="10" rx="2" />
                    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                  </svg>
                  Plant-wide controls are for admins. You can still run single units below, and anyone can use the emergency stop in the sidebar.
                </span>
              </>
            ) : null}
          </div>
        </div>
        {V.hasPcConfirm ? (
          <>
            <Modal title={V.pcf.title} body={V.pcf.impact} danger={V.pcf.cls.includes('red')} hideCancel={V.pcf.btn === 'OK'}
              confirmLabel={V.pcf.btn} confirmCls={V.pcf.btnCls.replace(' sm', '')} confirmDis={V.pcf.dis} onConfirm={V.pcGo} onCancel={V.pcCancel}>
              {V.pcf.needReason ? (
                <label className="cw-lbl">
                  Reason, required and kept in the audit log
                  <input className="cw-in" data-autofocus value={V.ovReason} onChange={V.setOvReason} />
                </label>
              ) : null}
            </Modal>
          </>
        ) : null}
        {V.hasSeq ? (
          <>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", padding: "14px 16px", borderRadius: "16px", background: "#F4F6FD" }}>
              <span style={{ fontSize: "14px", fontWeight: "600", color: "#1F4DEB" }}>
                {V.seqTitle}
              </span>
              <ol style={{ listStyle: "none", margin: "0", padding: "0", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(170px, 100%), 1fr))", gap: "8px" }}>
                {V.seqSteps.map((q, i0) => (
                  <Fragment key={i0}>
                    <li style={{ display: "flex", gap: "8px", alignItems: "flex-start", padding: "10px 12px", borderRadius: "12px", background: q.bg, color: q.fg, fontSize: "13px", lineHeight: "1.35", transition: "background-color .3s, color .3s" }}>
                      <span className="tnum" style={{ fontWeight: "600" }}>
                        {q.n}
                      </span>
                      <span>
                        {q.text}
                      </span>
                    </li>
                  </Fragment>
                ))}
              </ol>
            </div>
          </>
        ) : null}
        <div className={V.adminCls} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(290px, 100%), 1fr))", gap: "12px" }}>
            <div className="cw-box">
              <div className="cw-h3">
                Plant mode
              </div>
              <div className="cw-seg" role="radiogroup" aria-label="Plant mode">
                {V.pmodes.map((m, i1) => (
                  <Fragment key={i1}>
                    <button role="radio" className={m.cls} aria-checked={m.on} disabled={m.dis} onClick={m.pick}>
                      {m.label}
                    </button>
                  </Fragment>
                ))}
              </div>
              <p className="cw-sub" style={{ margin: "0" }}>
                {V.pmodeNote}
              </p>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <button className="cw-primary sm" disabled={V.seqUpDis} onClick={V.askStartup}>
                  Start-up sequence
                </button>
                <button className="cw-ghost sm" disabled={V.seqDownDis} onClick={V.askShutdown}>
                  Controlled shutdown
                </button>
                <button className="cw-ghost sm" disabled={V.allAutoDis} onClick={V.allAuto}>
                  Return all to Auto
                </button>
              </div>
            </div>
            <div className="cw-box">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "10px" }}>
                <div className="cw-h3">
                  Production target
                </div>
                <span className="cw-sub tnum">
                  {"Now "}{V.kf.prod}{" ML/d"}
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "flex-end", gap: "8px" }}>
                <span className="px tnum" style={{ fontSize: "48px", color: V.tgtCol }}>
                  {V.tgtTxt}
                </span>
                <span style={{ fontSize: "14px", fontWeight: "500", color: "#4A4A4A", paddingBottom: "4px" }}>
                  ML/d
                </span>
              </div>
              <input type="range" min="20" max="47.5" step="0.5" value={V.tgt} onChange={V.setTgt} aria-label="Production target" style={{ width: "100%", accentColor: "#1F4DEB" }} />
              <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
                <button className="cw-primary sm" disabled={V.tgtDis} onClick={V.applyTgt}>
                  Apply to raw water pumps
                </button>
                <span className="cw-sub">
                  {V.tgtNote}
                </span>
              </div>
            </div>
            <div className="cw-box">
              <div className="cw-h3">
                Safety and commands
              </div>
              <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", cursor: "pointer" }}>
                <span style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                  <span style={{ fontSize: "14px" }}>
                    Confirm every command
                  </span>
                  <span style={{ fontSize: "13px", color: "#6B6B6B" }}>
                    Asks before each start, stop or change
                  </span>
                </span>
                <span className="cw-sw">
                  <input type="checkbox" checked={V.confirmOn} onChange={V.toggleConfirm} />
                  <i />
                </span>
              </label>
              <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", cursor: "pointer", paddingTop: "12px", borderTop: "1px solid #F2F2F2" }}>
                <span style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                  <span style={{ fontSize: "14px" }}>
                    Interlock override
                  </span>
                  <span style={{ fontSize: "13px", color: V.ovCol }}>
                    {V.ovNote}
                  </span>
                </span>
                <span className="cw-sw">
                  <input type="checkbox" checked={V.ovOn} onChange={V.toggleOv} />
                  <i />
                </span>
              </label>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <span style={{ fontSize: "13px", color: "#6B6B6B" }}>
              Stages · switch a whole stage on or off
            </span>
            <div className="cw-stg">
              {V.stg.map((g) => (
                <div key={g.name} className={g.on ? "on" : undefined}>
                  <label className="cw-sw">
                    <input type="checkbox" checked={g.on} onChange={g.toggle} aria-label={`${g.name} stage on or off`} />
                    <i />
                  </label>
                  <span className="n">{g.name}</span>
                  <span className="v tnum" style={{ color: g.col }}>{g.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: "13px", color: "#6B6B6B", paddingBottom: "4px" }}>
            Plant log
          </span>
          {V.plog.map((l, i3) => (
            <Fragment key={i3}>
              <div style={{ display: "grid", gridTemplateColumns: "52px minmax(90px, 130px) minmax(0, 1fr)", gap: "12px", padding: "9px 0", borderTop: "1px solid #F2F2F2", fontSize: "14px" }}>
                <span className="tnum" style={{ color: "#6B6B6B" }}>
                  {l.t}
                </span>
                <span style={{ color: "#4A4A4A", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {l.by}
                </span>
                <span>
                  {l.text}
                </span>
              </div>
            </Fragment>
          ))}
        </div>
      </section>
    </>
  );
}
