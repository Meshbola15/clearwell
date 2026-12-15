// Generated from the Clearwell design (Main.dc.html). Edit freely: this file is now source.
import { Fragment } from 'react';
import type { View } from '../view/buildView';
import Modal from '../Modal';

export default function SettingsPage({ V }: { V: View }) {
  return (
    <>
      <section className="cw-ph">
        <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
          <h1 className="cw-h1">
            Settings
          </h1>
          <span className="cw-sub" style={{ fontSize: "15px" }}>
            How Clearwell reaches you, and when it raises alarms.
          </span>
        </div>
      </section>
      {V.stv.hasToast ? (
        <>
          <div className="cw-toast" role="status">
            {V.stv.toast}
          </div>
        </>
      ) : null}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", alignItems: "flex-start" }}>
        <div style={{ flex: "1 1 360px", minWidth: "0", display: "flex", flexDirection: "column", gap: "16px" }}>
          <section className="cw-card" style={{ display: "flex", flexDirection: "column", gap: "10px" }} aria-label="My alerts">
            <h2 className="cw-h2" style={{ fontSize: "20px" }}>
              My alerts
            </h2>
            <div style={{ display: "flex", flexDirection: "column" }}>
              {V.stv.prefs.map((p, i0) => (
                <Fragment key={i0}>
                  <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", padding: "12px 0", borderTop: "1px solid #F2F2F2", cursor: "pointer" }}>
                    <span style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                      <span style={{ fontSize: "15px" }}>
                        {p.label}
                      </span>
                      <span style={{ fontSize: "13px", color: "#6B6B6B" }}>
                        {p.note}
                      </span>
                    </span>
                    <span className="cw-sw">
                      <input type="checkbox" checked={p.on} onChange={p.toggle} />
                      <i />
                    </span>
                  </label>
                </Fragment>
              ))}
            </div>
            <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", fontSize: "15px", paddingTop: "12px", borderTop: "1px solid #F2F2F2" }}>
              {"If nobody acknowledges a high alarm, call my backup after "}
              <select className="cw-in" style={{ width: "110px" }} value={V.stv.esc} onChange={V.stv.setEsc}>
                <option value="5">
                  5 min
                </option>
                <option value="10">
                  10 min
                </option>
                <option value="15">
                  15 min
                </option>
                <option value="30">
                  30 min
                </option>
              </select>
            </label>
          </section>
          <section className="cw-card" style={{ display: "flex", flexDirection: "column", gap: "10px" }} aria-label="Who can do what">
            <h2 className="cw-h2" style={{ fontSize: "20px" }}>
              Who can do what
            </h2>
            <div style={{ display: "flex", flexDirection: "column" }}>
              {V.stv.roles.map((r, i1) => (
                <Fragment key={i1}>
                  <div style={{ display: "flex", flexDirection: "column", gap: "3px", padding: "12px 0", borderTop: "1px solid #F2F2F2" }}>
                    <span style={{ fontSize: "15px", fontWeight: "500" }}>
                      {r.name}
                    </span>
                    <span className="cw-sub" style={{ fontSize: "14px" }}>
                      {r.can}
                    </span>
                  </div>
                </Fragment>
              ))}
            </div>
          </section>
          <section className="cw-card" style={{ display: "flex", flexDirection: "column", gap: "12px" }} aria-label="Account">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px" }}>
              <span style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <h2 className="cw-h2" style={{ fontSize: "20px" }}>
                  Account
                </h2>
                <span className="cw-sub" style={{ fontSize: "14px" }}>
                  {V.stv.acctName} · {V.stv.acctTitle}
                </span>
              </span>
              <button className="cw-ghost sm" onClick={V.stv.signOut}>
                Sign out
              </button>
            </div>
            <form
              style={{ display: "flex", flexDirection: "column", gap: "10px", paddingTop: "12px", borderTop: "1px solid #F2F2F2" }}
              onSubmit={(e) => { e.preventDefault(); if (!V.stv.acctDis) V.stv.savePw(); }}
            >
              <label className="cw-lbl">
                Current password
                <input className="cw-in" type="password" autoComplete="current-password" value={V.stv.cur} onChange={V.stv.setCur} />
              </label>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "10px" }}>
                <label className="cw-lbl">
                  New password
                  <input className="cw-in" type="password" autoComplete="new-password" value={V.stv.next} onChange={V.stv.setNext} />
                </label>
                <label className="cw-lbl">
                  New password again
                  <input className="cw-in" type="password" autoComplete="new-password" value={V.stv.again} onChange={V.stv.setAgain} />
                </label>
              </div>
              <span style={{ fontSize: "13px", color: V.stv.acctHintCol }}>
                {V.stv.acctHint}
              </span>
              {V.stv.hasAcctMsg ? (
                <div role="status" style={{ padding: "10px 14px", borderRadius: "12px", fontSize: "14px", background: V.stv.acctMsgBg, color: V.stv.acctMsgFg }}>
                  {V.stv.acctMsg}
                </div>
              ) : null}
              <div>
                <button type="submit" className="cw-primary sm" disabled={V.stv.acctDis}>
                  {V.stv.acctLabel}
                </button>
              </div>
            </form>
          </section>
          {V.stv.canReset ? (
            <section className="cw-card" style={{ display: "flex", flexDirection: "column", gap: "10px" }} aria-label="Simulation">
              <h2 className="cw-h2" style={{ fontSize: "20px" }}>
                Simulation
              </h2>
              <span className="cw-sub" style={{ fontSize: "14px" }}>
                Kestrel Bend is simulated. Its state is saved on the server and survives restarts. Reset it to put every machine, alarm and work order back to how the day shift started.
              </span>
              <div>
                <button className="cw-ghost sm" onClick={V.stv.askReset}>
                  Reset simulation
                </button>
              </div>
              {V.stv.resetCf ? (
                <Modal danger title="Reset the simulation for everyone?" confirmLabel="Reset simulation" onConfirm={V.stv.doReset} onCancel={V.stv.cancelReset}
                  body="Everyone signed in sees the plant jump back to 14:31. Work orders, samples and the log you have added are cleared." />
              ) : null}
            </section>
          ) : null}
        </div>
        <section className="cw-card" style={{ flex: "1 1 400px", minWidth: "0", display: "flex", flexDirection: "column", gap: "10px" }} aria-label="Alarm limits">
          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <h2 className="cw-h2" style={{ fontSize: "20px" }}>
              Alarm limits
            </h2>
            <span className="cw-sub">
              {V.stv.limNote}
            </span>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {V.stv.lims.map((r, i2) => (
              <Fragment key={i2}>
                <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 84px 84px", gap: "10px", alignItems: "center", padding: "10px 0", borderTop: "1px solid #F2F2F2" }}>
                  <span style={{ display: "flex", flexDirection: "column", gap: "2px", minWidth: "0" }}>
                    <span style={{ fontSize: "15px" }}>
                      {r.name}
                    </span>
                    <span style={{ fontSize: "13px", color: r.subCol }}>
                      {r.sub}
                    </span>
                  </span>
                  <label className="cw-lbl" style={{ gap: "3px" }}>
                    <span style={{ fontSize: "12px" }}>
                      Low
                    </span>
                    <input className={r.loCls} style={{ height: "36px" }} inputMode="decimal" value={r.lo} placeholder="—" onChange={r.setLo} />
                  </label>
                  <label className="cw-lbl" style={{ gap: "3px" }}>
                    <span style={{ fontSize: "12px" }}>
                      High
                    </span>
                    <input className={r.hiCls} style={{ height: "36px" }} inputMode="decimal" value={r.hi} placeholder="—" onChange={r.setHi} />
                  </label>
                </div>
              </Fragment>
            ))}
          </div>
          {V.stv.dirty ? (
            <>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px", padding: "14px", borderRadius: "16px", background: "#F4F6FD", border: "1px solid #D8E0FA" }}>
                <input className="cw-in" style={{ background: "#FFFFFF" }} placeholder="Why are you changing this? (required)" aria-label="Reason for change" value={V.stv.reason} onChange={V.stv.setReason} />
                <span style={{ fontSize: "13px", color: V.stv.barCol }}>
                  {V.stv.barMsg}
                </span>
                <div style={{ display: "flex", gap: "10px" }}>
                  <button className="cw-primary sm" disabled={V.stv.saveDis} onClick={V.stv.save}>
                    {V.stv.saveLabel}
                  </button>
                  <button className="cw-ghost sm" onClick={V.stv.discard}>
                    Discard
                  </button>
                </div>
              </div>
            </>
          ) : null}
        </section>
      </div>
    </>
  );
}
