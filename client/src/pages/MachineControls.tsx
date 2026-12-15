// The control panel for one machine, opened from the Meters page in a side panel:
// a live graph, readings, the setpoint editor, recent events, maintenance, and start/stop at the bottom.
import { useState, type PointerEvent } from 'react';
import type { View } from '../view/buildView';
import Modal from '../Modal';

type D = View['eqd'];

function Chart({ c }: { c: D['chart'] }) {
  const [hv, setHv] = useState<number | null>(null);
  const move = (ev: PointerEvent<SVGSVGElement>) => {
    const r = ev.currentTarget.getBoundingClientRect(), x = ((ev.clientX - r.left) / r.width) * c.W;
    let best = 0;
    c.pts.forEach((p, i) => { if (Math.abs(p.x - x) < Math.abs(c.pts[best].x - x)) best = i; });
    setHv(c.pts.length ? best : null);
  };
  const p = hv != null ? c.pts[hv] : null;
  return (
    <div className="cw-mc-chart">
      <div className="cw-mc-chart-h">
        <div>
          <span className="k">{c.label} · last 30 min</span>
          <span className="v tnum">{p ? p.v : c.now}<small>{c.unit}</small>{p ? <em>at {p.t}</em> : null}</span>
        </div>
        {c.spY != null ? <span className="key"><i />{c.spLabel}</span> : null}
      </div>
      <svg viewBox={`0 -8 ${c.W} ${c.H + 30}`} className="cw-mc-svg" onPointerMove={move} onPointerLeave={() => setHv(null)} role="img" aria-label={`${c.label} over the last 30 minutes, now ${c.now} ${c.unit}`}>
        <defs>
          <linearGradient id="cw-mc-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1F4DEB" stopOpacity=".16" /><stop offset="1" stopColor="#1F4DEB" stopOpacity="0" /></linearGradient>
        </defs>
        {c.grid.map((g) => <line key={g} x1={0} x2={c.W} y1={g} y2={g} className="gl" />)}
        <line x1={0} x2={c.W} y1={c.H} y2={c.H} className="base" />
        <text x={c.W} y={-1} textAnchor="end" className="ax tnum">{c.top} {c.unit}</text>
        <text x={c.W} y={c.H - 4} textAnchor="end" className="ax tnum">{c.bot}</text>
        {c.area ? <path d={c.area} fill="url(#cw-mc-fill)" /> : null}
        {c.spY != null ? <line x1={0} x2={c.W} y1={c.spY} y2={c.spY} className="sp" /> : null}
        {c.line ? <path d={c.line} className="ln" /> : null}
        {c.ticks.map((t) => <text key={t.label} x={t.x} y={c.H + 18} textAnchor={t.x < 10 ? 'start' : t.x > c.W - 10 ? 'end' : 'middle'} className="ax tnum">{t.label}</text>)}
        {p ? (
          <g>
            <line x1={p.x} x2={p.x} y1={0} y2={c.H} className="hv" />
            <circle cx={p.x} cy={p.y} r={4} className="dot" />
          </g>
        ) : c.pts.length ? <circle cx={c.pts[c.pts.length - 1].x} cy={c.pts[c.pts.length - 1].y} r={3.5} className="dot" /> : null}
      </svg>
    </div>
  );
}

function Setpoint({ d }: { d: D }) {
  return (
    <section className="cw-mc-sec" aria-label={d.spLabel}>
      <div className="cw-mc-sh">
        <span>{d.spLabel}</span>
        <span className="cw-quiet tnum">Now {d.spNow} · range {d.spRange}</span>
      </div>
      <div className="cw-mc-sp">
        <button className="cw-mc-step" onClick={d.spStep(-1)} disabled={d.spDis} aria-label={'Lower ' + d.spLabel.toLowerCase()}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14" /></svg>
        </button>
        <label className={'cw-mc-num' + (d.spChanged ? ' changed' : '') + (d.spBad ? ' bad' : '')}>
          <input type="number" inputMode="decimal" min={d.min} max={d.max} step={d.step} value={Number.isFinite(d.spNum) ? d.spNum : ''} disabled={d.spDis} onChange={d.spInput} aria-label={d.spLabel} className="tnum" style={{ width: Math.max(1, String(Number.isFinite(d.spNum) ? d.spNum : '').length) + 0.4 + 'ch' }} />
          <span>{d.unitS.startsWith('%') ? '%' : d.unitS}</span>
        </label>
        <button className="cw-mc-step" onClick={d.spStep(1)} disabled={d.spDis} aria-label={'Raise ' + d.spLabel.toLowerCase()}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
        </button>
      </div>
      <input type="range" className="cw-mc-range" min={d.min} max={d.max} step={d.step} value={Number.isFinite(d.spNum) ? d.spNum : d.min} disabled={d.spDis} onChange={d.spInput} aria-label={d.spLabel + ' slider'} />
      {d.spBad ? <span className="cw-mc-msg bad">Out of range. Allowed: {d.spRange}.</span>
        : d.spChanged ? <span className="cw-mc-msg tnum">{d.spFrom} → {d.spTo}. {d.spEffect}</span> : null}
      <div className="cw-mc-spa">
        {d.spChanged ? <button className="cw-ghost sm" onClick={d.spReset}>Reset</button> : null}
        <button className="cw-primary sm" disabled={d.spApplyDis} onClick={d.spApply}>Review change</button>
      </div>
    </section>
  );
}

export default function MachineControls({ V }: { V: View }) {
  const d = V.eqd;
  if (!d.has) return null;
  return (
    <>
      <div className="cw-mc-body">
        <header className="cw-mc-head">
          <span className="cw-quiet tnum">{d.id} · {d.stage}</span>
          <h2 className="cw-h2">{d.name}</h2>
          <div className="cw-mc-tags">
            <span className="cw-mc-tag"><span className="cw-dot" style={{ background: d.dot }} />{d.state}</span>
            <span className={'cw-mc-tag' + (d.isManual ? ' man' : '')}>{d.mode}</span>
            {d.isManual ? <button className="cw-lnk" onClick={d.toAuto}>Hand back to Auto</button> : null}
          </div>
        </header>

        {d.hasNote ? <div className="cw-mc-note" style={{ background: d.noteBg, color: d.noteFg }}>{d.note}</div> : null}
        {d.hasMsg ? <div className="cw-mc-note" style={{ background: '#FDF1F4', color: '#8F1736' }}>{d.msg}</div> : null}

        <Chart c={d.chart} />

        <dl className="cw-mc-reads">
          {d.reads.map((r) => <div key={r.l}><dt>{r.l}</dt><dd className="tnum">{r.v}</dd></div>)}
        </dl>

        {d.hasBw ? (
          <section className="cw-mc-sec" aria-label="Backwash progress">
            <div className="cw-mc-sh"><span>Backwash</span><span className="cw-quiet">{d.bwText}</span></div>
            <div className="cw-mc-bw" aria-hidden="true">{d.bwBars.map((x, i) => <span key={i} style={{ background: x }} />)}</div>
          </section>
        ) : null}

        {d.hasSp ? <Setpoint d={d} /> : null}

        <section className="cw-mc-sec" aria-label="Recent events">
          <div className="cw-mc-sh">
            <span>Recent events</span>
            <div className="cw-mc-seg" role="tablist">
              {d.evTabs.map((t) => <button key={t.k} role="tab" aria-selected={t.on} className={t.on ? 'on' : ''} onClick={t.pick}>{t.label}</button>)}
            </div>
          </div>
          <ol className="cw-mc-ev">
            {d.events.map((l, i) => (
              <li key={i} className={l.plc ? 'plc' : ''}>
                <span className="t tnum">{l.t}</span>
                <span className="m"><i />{l.text}<small>{l.by}</small></span>
              </li>
            ))}
            {!d.events.length ? <li className="none">Nothing logged today.</li> : null}
          </ol>
        </section>

        <section className="cw-mc-sec" aria-label="Maintenance">
          <div className="cw-mc-sh"><span>Maintenance</span></div>
          <div className="cw-mc-maint">
            <button className="cw-ghost sm" disabled={d.lotoDis} onClick={d.lotoGo}>{d.lotoLabel}</button>
            <button className="cw-ghost sm" onClick={d.newWo}>Create work order</button>
          </div>
        </section>
      </div>

      <footer className="cw-mc-foot">
        <div className="st">
          {d.busy ? (
            <span className="busy" role="status">
              <svg className="cw-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 3a9 9 0 1 1-9 9" /></svg>
              Sending to the PLC…
            </span>
          ) : (
            <><span className="cw-dot" style={{ background: d.act.dot }} /><span>{d.act.state}</span></>
          )}
        </div>
        <div className="acts">
          {d.hasExtra ? <button className="cw-ghost" disabled={d.extraDis} onClick={d.extraGo}>{d.extraLabel}</button> : null}
          <button className={d.act.danger ? 'cw-danger' : 'cw-primary'} disabled={d.act.dis} onClick={d.act.go}>{d.act.label}</button>
        </div>
      </footer>

      {d.hasCf ? (
        <Modal question={d.cfText} danger={d.cfCls.includes('red')}
          confirmLabel={d.cfBtn} confirmCls={d.cfBtnCls.replace(' sm', '')} onConfirm={d.confirm} onCancel={d.cancel} />
      ) : null}
    </>
  );
}
