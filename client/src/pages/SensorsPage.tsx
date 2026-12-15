import { Fragment } from 'react';
import type { View } from '../view/buildView';
import { MiniTrace, SensorChart } from './SensorTrace';

export default function SensorsPage({ V }: { V: View }) {
  return (
    <>
      <section className="cw-ph">
        <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
          <h1 className="cw-h1">
            Sensors
          </h1>
          <span className="cw-sub" style={{ fontSize: "15px" }}>
            {V.snv.sub}
          </span>
        </div>
      </section>
      <div className="cw-pills" role="tablist" aria-label="Show sensors">
        {V.snv.stages.map((s, i0) => (
          <Fragment key={i0}>
            <button role="tab" className={s.cls} aria-selected={s.on} onClick={s.pick}>
              {s.label}
              <span className={s.cCls}>
                {s.count}
              </span>
            </button>
          </Fragment>
        ))}
      </div>
      <div className="cw-sn">
        <section className="cw-card cw-sn-l" aria-label="Sensor list">
          {V.snv.groups.map((g) => (
            <div key={g.name} role="group" aria-label={g.name}>
              <header><b>{g.name}</b><span className="tnum">{g.rows.length}</span></header>
              {g.rows.map((r) => (
                <button key={r.id} className={"cw-sn-r" + (r.on ? " on" : "")} onClick={r.pick} aria-pressed={r.on}>
                  <span className="cw-dot" style={{ background: r.dot }} />
                  <span className="t">
                    <span className="n">{r.name}</span>
                    <span className="w tnum">{r.where}</span>
                  </span>
                  <MiniTrace t={r.trace} />
                  <span className="v tnum" style={{ color: r.valCol }}>{r.val}<small>{r.unit}</small></span>
                  <span className="s tnum">{r.ok ? r.why : <span className={r.whyCls}>{r.why}</span>}</span>
                </button>
              ))}
            </div>
          ))}
          {V.snv.none ? <p className="cw-sub" style={{ margin: 0 }}>All sensors are fine.</p> : null}
        </section>
        <section id="sdetail" className="cw-card cw-detail cw-sn-d" aria-label="Selected sensor">
          {V.snd.has ? (
            <>
              <header>
                <div>
                  <h2 className="cw-h2">{V.snd.name}</h2>
                  <span className={V.snd.pillCls}>{V.snd.pill}</span>
                </div>
                <span className="w tnum">{V.snd.id}{" · "}{V.snd.stage}</span>
              </header>
              <div>
                <span className="big tnum" style={{ color: V.snd.valCol }}>{V.snd.val}<small>{V.snd.unit}</small></span>
                <p>{V.snd.sentence}</p>
              </div>
              <SensorChart key={V.snd.id} t={V.snd.trace} label={V.snd.sparkAria} />
              {V.snd.hasToast ? (
                <>
                  <div className="cw-toast" style={{ background: V.snd.toastBg, color: V.snd.toastFg }} role="status">
                    {V.snd.toast}
                  </div>
                </>
              ) : null}
              {V.snd.busy ? (
                <>
                  <div className="cw-toast" style={{ background: "#EEF2FF", color: "#1F4DEB" }} role="status">
                    <svg className="cw-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                      <path d="M12 3a9 9 0 1 1-9 9" />
                    </svg>
                    {V.snd.busyText}
                  </div>
                </>
              ) : null}
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <button className="cw-ghost sm" disabled={V.snd.actDis} onClick={V.snd.ping}>
                  Read now
                </button>
                <button className="cw-ghost sm" disabled={V.snd.actDis} onClick={V.snd.restart}>
                  Restart
                </button>
                {V.snd.canCal ? (
                  <>
                    <button className={V.snd.calDue ? "cw-primary sm" : "cw-ghost sm"} disabled={V.snd.calBtnDis} onClick={V.snd.openCal}>
                      Log calibration
                    </button>
                  </>
                ) : null}
              </div>
              {V.snd.calOpen ? (
                <>
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px", padding: "16px", borderRadius: "12px", background: "#F6F6F6" }}>
                    <span className="cw-h3">
                      Calibration check
                    </span>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(110px, 100%), 1fr))", gap: "10px" }}>
                      <label className="cw-lbl">
                        <span>
                          {"Standard, "}{V.snd.unit}
                        </span>
                        <input className="cw-in" inputMode="decimal" value={V.cal.ref} onChange={V.snd.setRef} placeholder={V.snd.refHint} />
                      </label>
                      <label className="cw-lbl">
                        <span>
                          Before adjusting
                        </span>
                        <input className="cw-in" inputMode="decimal" value={V.cal.found} onChange={V.snd.setFound} />
                      </label>
                      <label className="cw-lbl">
                        <span>
                          After adjusting
                        </span>
                        <input className={V.snd.leftCls} inputMode="decimal" value={V.cal.left} onChange={V.snd.setLeft} />
                      </label>
                    </div>
                    <p style={{ margin: "0", fontSize: "14px", lineHeight: "1.45", color: V.snd.calMsgCol }}>
                      {V.snd.calMsg}
                    </p>
                    <div style={{ display: "flex", gap: "10px" }}>
                      <button className="cw-primary sm" disabled={V.snd.calSaveDis} onClick={V.snd.saveCal}>
                        Save
                      </button>
                      <button className="cw-ghost sm" onClick={V.snd.closeCal}>
                        Cancel
                      </button>
                    </div>
                  </div>
                </>
              ) : null}
              <dl className="cw-kv">
                {V.snd.facts.map((f) => <div key={f.l}><dt>{f.l}</dt><dd className="tnum" style={{ color: f.col }}>{f.v}</dd></div>)}
              </dl>
              <button className="cw-lnk" style={{ alignSelf: "flex-start", fontSize: "14px" }} aria-expanded={V.snd.techOpen} onClick={V.snd.toggleTech}>
                {V.snd.techLabel}
              </button>
              {V.snd.techOpen ? (
              <dl className="cw-kv">
                {V.snd.tech.map((f) => <div key={f.l}><dt>{f.l}</dt><dd className="tnum">{f.v}</dd></div>)}
              </dl>
              ) : null}
            </>
          ) : null}
        </section>
      </div>
    </>
  );
}
