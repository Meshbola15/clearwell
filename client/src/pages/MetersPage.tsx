import type { CSSProperties } from 'react';
import type { View } from '../view/buildView';
import MachineControls from './MachineControls';
import SideSheet from '../SideSheet';
import { ticks } from '../view/meters';

type MT = View['mt'];
type Pipe = MT['line'][number];
type Mach = MT['groups'][number]['items'][number];

const TICKS = ticks(42, 47);

/** One flow meter as a row: the pipe fills to the share of its design flow, and the dashes move with the water. */
function FlowRow({ p }: { p: Pipe }) {
  return (
    <div className={'cw-fr' + (p.flowing ? '' : ' idle')}>
      <span className="id tnum">{p.id}</span>
      <span className="t">
        <b>{p.name}</b>
        <span>{p.from}{p.dn ? ' · ' + p.dn : ''}{p.note ? <em> · {p.note}</em> : null}</span>
      </span>
      <div className="cw-pm-pipe" aria-hidden="true">
        <span className="fill" style={{ width: p.pct }} />
        <span className="dash" style={{ animationDuration: p.dur }} />
      </div>
      <span className="v tnum">{p.v}<small>{p.unit}</small></span>
      <span className="ls tnum">{p.ls}</span>
    </div>
  );
}

/** A gauge for one motor, drive, dosing pump or valve, with its reading and figures beside it. */
function Dial({ m }: { m: Mach }) {
  return (
    <button className={'cw-dial' + (m.running ? ' run' : '') + (m.warn ? ' warn' : '')} onClick={m.open} aria-label={`${m.name}: ${m.state}, ${m.big} ${m.unit}. Open controls`} aria-haspopup="dialog">
      <div className="cw-dial-m">
        <svg viewBox="-49 -49 98 75" className="cw-dial-g" aria-hidden="true">
          {TICKS.map((t, i) => <path key={i} d={t.d} className={t.major ? 'tk mj' : 'tk'} />)}
          <path d={m.trk} className="trk" />
          <path d={m.trk} pathLength={1} className="val" style={{ stroke: m.col, strokeDashoffset: 1 - m.fill, opacity: m.fill > 0 ? 1 : 0 }} />
          {m.glint ? <path d={m.glint.d} pathLength={100} className="gl" style={{ animationDuration: m.glint.dur }} /> : null}
          <line x1={0} y1={0} x2={0} y2={-27} className="ndl" style={{ transform: `rotate(${m.deg}deg)` }} />
          <circle r={4} className="hub" />
        </svg>
        <span className="cw-dial-v tnum">{m.big}</span>
        <span className="cw-dial-u">{m.unit}</span>
      </div>
      <div className="cw-dial-b">
        <span className="cw-dial-n">{m.name}</span>
        <span className="cw-dial-s">
          <span className="cw-dot" style={{ background: m.col }} />
          {m.state}{m.man ? ' · Manual' : ''} · <span className="tnum">{m.id}</span>
        </span>
        <dl className="cw-dial-r">
          {m.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd className="tnum">{v}</dd></div>)}
        </dl>
        {m.warn ? <span className="cw-dial-w">{m.warn}</span> : null}
      </div>
    </button>
  );
}

export default function MetersPage({ V }: { V: View }) {
  const T = V.mt;
  return (
    <>
      <section className="cw-ph">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
          <h1 className="cw-h1">Meters</h1>
          <span className="cw-sub" style={{ fontSize: 15 }}>Every flow, speed, level and analyser in the works and the network, live. Click a machine or filter to control it.</span>
        </div>
        <span className="cw-mt-live"><span className="cw-mt-lived" />{T.stamp}</span>
      </section>

      <section className="cw-mt-sum" aria-label="Summary">
        {T.sum.map((s) => (
          <div key={s.k}>
            <span className="cw-k">{s.k}</span>
            <span className="v tnum">{s.v}<small>{s.u}</small></span>
          </div>
        ))}
      </section>

      <section className="cw-card cw-mt-sec" aria-label="Pipe flows">
        <div className="cw-cardh">
          <span className="cw-k">Flows</span>
          <span className="cw-quiet">Bar shows the share of design flow</span>
        </div>
        <div className="cw-fl2">
          <div>
            <span className="cw-fh">Through the works</span>
            {T.line.map((p) => <FlowRow key={p.id} p={p} />)}
            <span className="cw-fh">Chemical dosing lines</span>
            {T.dosing.map((p) => <FlowRow key={p.id} p={p} />)}
          </div>
          <div>
            <span className="cw-fh">Trunk mains</span>
            {T.trunks.map((p) => <FlowRow key={p.id} p={p} />)}
            <span className="cw-fh">Supply into each zone</span>
            {T.zones.map((p) => <FlowRow key={p.id} p={p} />)}
          </div>
        </div>
      </section>

      <section className="cw-card cw-mt-sec" aria-label="Motors, drives and valves">
        <div className="cw-cardh">
          <span className="cw-k">Motors, drives and valves</span>
          <span className="cw-quiet">By stage, in process order</span>
        </div>
        <div className="cw-mg">
          {T.groups.map((g) => (
            <div key={g.name} className="cw-mg-g" style={{ '--n': g.items.length } as CSSProperties}>
              <header>
                <b>{g.name}</b>
                <span className="tnum">{g.items.filter((m) => m.running).length} of {g.items.length} on</span>
              </header>
              <div>{g.items.map((m) => <Dial key={m.id} m={m} />)}</div>
            </div>
          ))}
        </div>
      </section>

      <div className="cw-mt-two">
        <section className="cw-card cw-mt-sec" aria-label="Levels">
          <div className="cw-cardh"><span className="cw-k">Levels</span><span className="cw-quiet">Dashed line is the low alarm</span></div>
          <div className="cw-lv-grid">
            {T.levels.map((l) => (
              <div key={l.id} className="cw-lv">
                <div className="cw-lv-tank">
                  <span className="fill" style={{ height: l.h, background: l.col }} />
                  {l.lo ? <span className="lim" style={{ bottom: l.lo }} /> : null}
                  {l.hi ? <span className="lim hi" style={{ bottom: l.hi }} /> : null}
                  <span className="pct tnum">{l.v}%</span>
                </div>
                <span className="n">{l.name}</span>
                <span className="s tnum">{l.sub}</span>
              </div>
            ))}
          </div>
          <span className="cw-mt-sub">Filter headloss · backwash at 2.20 m</span>
          <div className="cw-hl">
            {T.filters.map((f) => (
              <button key={f.id} className="cw-hl-r" onClick={f.open} aria-label={`${f.name}: ${f.hl}, ${f.state}. Open controls`}>
                <span className="n">{f.name}</span>
                <span className="bar"><span style={{ width: f.w, background: f.col }} /><i /></span>
                <span className="v tnum">{f.hl}</span>
                <span className="s">{f.state}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="cw-card cw-mt-sec" aria-label="Analysers">
          <div className="cw-cardh"><span className="cw-k">Analysers</span><span className="cw-quiet">Ticks mark the alarm limits</span></div>
          <div className="cw-an">
            {T.analysers.map((a) => (
              <div key={a.id} className={'cw-an-r' + (a.out ? ' out' : '') + (a.quiet ? ' quiet' : '')}>
                <div className="t">
                  <span className="n">{a.name}</span>
                  <span className="s">{a.id} · {a.stage}{a.liveTxt ? ' · ' + a.liveTxt : ''}</span>
                </div>
                <span className="v tnum">{a.v}<small>{a.unit}</small></span>
                <span className="bar">
                  <span style={{ width: a.w, background: a.col }} />
                  {a.lo ? <i style={{ left: a.lo }} /> : null}
                  {a.hi ? <i style={{ left: a.hi }} /> : null}
                </span>
                <span className="l tnum">{a.limit}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {T.sheet.open ? (
        <SideSheet key={T.sheet.open} label={V.eqd.name + ' controls'} onClose={T.sheet.close}>
          <MachineControls V={V} />
        </SideSheet>
      ) : null}
    </>
  );
}
