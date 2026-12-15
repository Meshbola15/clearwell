// Generated from the Clearwell design (Main.dc.html). Edit freely: this file is now source.
import { Fragment } from 'react';
import type { View } from '../view/buildView';

export default function WorkOrdersPage({ V }: { V: View }) {
  return (
    <>
      <section className="cw-ph">
        <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
          <h1 className="cw-h1">
            Work orders
          </h1>
          <span className="cw-sub" style={{ fontSize: "15px" }}>
            {V.wov.sub}
          </span>
        </div>
      </section>
      <div className="cw-pills" role="tablist" aria-label="Work order view">
        {V.wov.tabs.map((t, i0) => (
          <Fragment key={i0}>
            <button role="tab" className={t.cls} aria-selected={t.on} onClick={t.pick}>
              {t.label}
              <span className={t.cCls}>
                {t.count}
              </span>
            </button>
          </Fragment>
        ))}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", alignItems: "flex-start" }}>
        <section className="cw-card" style={{ flex: "1 1 340px", minWidth: "0", padding: "14px", display: "flex", flexDirection: "column", gap: "2px" }} aria-label="Work order list">
          {V.wov.rows.map((w, i1) => (
            <Fragment key={i1}>
              <button className={w.cls} onClick={w.pick} aria-pressed={w.on} style={{ alignItems: "flex-start", paddingTop: "12px", paddingBottom: "12px" }}>
                <span className="cw-dot" style={{ marginTop: "6px", background: w.pdot }} title={`${w.pri} priority`} />
                <span style={{ display: "flex", flexDirection: "column", gap: "4px", minWidth: "0", flex: "1" }}>
                  <span style={{ fontSize: "15px", fontWeight: "500", lineHeight: "1.35" }}>
                    {w.title}
                  </span>
                  <span className="tnum" style={{ fontSize: "13px", color: "#6B6B6B" }}>
                    {w.id}{" · "}{w.statusLabel}{" · "}{w.due}
                  </span>
                </span>
                <span className="cw-av" style={{ width: "28px", height: "28px", fontSize: "10.5px", background: w.avBg, color: w.avFg }} title={w.who}>
                  {w.ini}
                </span>
              </button>
            </Fragment>
          ))}
          {V.wov.none ? (
            <>
              <p className="cw-sub" style={{ margin: "0", padding: "18px 10px" }}>
                Nothing here.
              </p>
            </>
          ) : null}
        </section>
        <section id="wdetail" className="cw-card cw-detail" style={{ flex: "999 1 540px", minWidth: "0" }} aria-label="Work order">
          {V.wod.has ? (
            <>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", flexWrap: "wrap" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px", minWidth: "0", flex: "1 1 300px" }}>
                  <span className="tnum" style={{ fontSize: "13px", color: "#6B6B6B" }}>
                    {V.wod.id}{" · "}{V.wod.type}{" · "}{V.wod.asset}
                  </span>
                  <h2 className="cw-h2" style={{ lineHeight: "1.25" }}>
                    {V.wod.title}
                  </h2>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                    <span className="cw-dot" style={{ width: "11px", height: "11px", background: V.wod.sdot }} />
                    <span style={{ fontSize: "16px", fontWeight: "600" }}>
                      {V.wod.statusLabel}
                    </span>
                    <span className="cw-sub">
                      {V.wod.who}{" · due "}{V.wod.due}
                    </span>
                  </div>
                </div>
                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                  {V.wod.acts.map((a, i2) => (
                    <Fragment key={i2}>
                      <button className={a.cls} disabled={a.dis} onClick={a.go}>
                        {a.label}
                      </button>
                    </Fragment>
                  ))}
                </div>
              </div>
              {V.wod.hasToast ? (
                <>
                  <div className="cw-toast" role="status">
                    {V.wod.toast}
                  </div>
                </>
              ) : null}
              {V.wod.hasBlock ? (
                <>
                  <p style={{ margin: "0", fontSize: "14px", color: "#6E4300" }}>
                    {V.wod.block}
                  </p>
                </>
              ) : null}
              <p style={{ margin: "0", fontSize: "15px", lineHeight: "1.55", color: "#333333", textWrap: "pretty" }}>
                {V.wod.desc}
              </p>
              {V.wod.hasIso ? (
                <>
                  <div className="cw-box">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "10px" }}>
                      <div className="cw-h3">
                        1 · Make it safe
                      </div>
                      <span className="cw-sub tnum">
                        {V.wod.isoProg}
                      </span>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column" }}>
                      {V.wod.iso.map((i, i3) => (
                        <Fragment key={i3}>
                          <label className="cw-check">
                            <input type="checkbox" checked={i.on} disabled={i.dis} onChange={i.toggle} />
                            <span style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                              <span>
                                {i.text}
                              </span>
                              <span style={{ fontSize: "13px", color: "#6B6B6B" }}>
                                {i.who}
                              </span>
                            </span>
                          </label>
                        </Fragment>
                      ))}
                    </div>
                  </div>
                </>
              ) : null}
              <div className="cw-box">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "10px" }}>
                  <div className="cw-h3">
                    {V.wod.stepsTitle}
                  </div>
                  <span className="cw-sub tnum">
                    {V.wod.stepProg}
                  </span>
                </div>
                <div style={{ display: "flex", flexDirection: "column" }}>
                  {V.wod.steps.map((p, i4) => (
                    <Fragment key={i4}>
                      <label className={p.cls}>
                        <input type="checkbox" checked={p.on} disabled={p.dis} onChange={p.toggle} />
                        <span>
                          {p.text}
                        </span>
                      </label>
                    </Fragment>
                  ))}
                </div>
              </div>
              {V.wod.hasReads ? (
                <>
                  <div className="cw-box">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "10px", flexWrap: "wrap" }}>
                      <div className="cw-h3">
                        {V.wod.readsTitle}
                      </div>
                      <span className="cw-sub">
                        {V.wod.readNote}
                      </span>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(200px, 100%), 1fr))", gap: "12px" }}>
                      {V.wod.reads.map((r, i5) => (
                        <Fragment key={i5}>
                          <label className="cw-lbl">
                            <span style={{ color: "#1C1C1E", fontSize: "14px", fontWeight: "500" }}>
                              {r.label}
                            </span>
                            <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                              <input className={r.cls} inputMode="decimal" value={r.val} disabled={r.dis} onChange={r.set} />
                              <span style={{ fontSize: "14px", color: "#4A4A4A", whiteSpace: "nowrap" }}>
                                {r.unit}
                              </span>
                            </span>
                            <span style={{ fontSize: "13px", color: r.msgCol }}>
                              {r.msg}
                            </span>
                          </label>
                        </Fragment>
                      ))}
                    </div>
                  </div>
                </>
              ) : null}
              <div className="cw-box">
                <div className="cw-h3">
                  Notes
                </div>
                <div style={{ display: "flex", gap: "8px" }}>
                  <input className="cw-in" placeholder="Add a note for the next shift" aria-label="Add a note" value={V.wod.noteDraft} onChange={V.wod.setNote} onKeyDown={V.wod.noteKey} />
                  <button className="cw-ghost sm" disabled={V.wod.noteDis} onClick={V.wod.addNote}>
                    Add
                  </button>
                </div>
                <div style={{ display: "flex", flexDirection: "column" }}>
                  {V.wod.notes.map((n, i6) => (
                    <Fragment key={i6}>
                      <div style={{ display: "flex", flexDirection: "column", gap: "3px", padding: "10px 0", borderTop: "1px solid #F2F2F2", fontSize: "14px", lineHeight: "1.45" }}>
                        <span className="tnum" style={{ fontSize: "13px", color: "#6B6B6B" }}>
                          {n.t}{" · "}{n.by}
                        </span>
                        <span>
                          {n.text}
                        </span>
                      </div>
                    </Fragment>
                  ))}
                </div>
              </div>
            </>
          ) : null}
        </section>
      </div>
    </>
  );
}
