import { lazy, Suspense, useEffect, useState } from 'react';
import type { View } from '../view/buildView';
import District from './District';
import TownMap from './TownMap';
import { KpiPanel } from './parts';

/** The street map and its renderer load on demand; the drawn map stands in until they arrive, and when there is no connection. */
const RealTownMap = lazy(() => import('./RealTownMap'));

export default function NetworkPage({ V }: { V: View }) {
  const N = V.nw;
  const [live, setLive] = useState(true);
  // The street map flies between views by itself, so the drawn map's zoom-out animation has nothing to wait for.
  const { zoomOut, outDone } = N;
  useEffect(() => { if (live && zoomOut) outDone(); }, [live, zoomOut, outDone]);
  const drawn = N.zoom ? (
    <div className="cw-nwscroll cw-fillc">
      <div key={N.z.name} className="cw-zoomin" style={{ transformOrigin: N.zoomOrigin }}>
        <District D={N.zoom} />
      </div>
    </div>
  ) : (
    <div className="cw-nwscroll cw-fillc">
      <div className={'cw-mapw' + (N.zoomOut ? ' cw-zoomout' : '')} style={N.zoomOut ? { transformOrigin: N.zoomOrigin } : undefined} onAnimationEnd={N.zoomOut ? N.outDone : undefined}>
        <TownMap T={N.town} />
      </div>
    </div>
  );
  return (
    <>
      <section className="cw-ph">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
          <h1 className="cw-h1">Network</h1>
          <span className="cw-sub" style={{ fontSize: 15 }}>Kestrel Bend from the works to every tap. Click a zone to open its street map.</span>
        </div>
      </section>
      <KpiPanel kpi={N.kpi} />

      <div className="cw-pair">
        <section className="cw-card cw-grow" aria-label="Network map">
          {N.zoom ? (
            <>
              <div className="cw-cardh">
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                  <button className="cw-ghost sm" onClick={N.back} aria-label="Back to all zones">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
                    All zones
                  </button>
                  <span className="cw-k" style={{ color: '#1C1C1E', fontWeight: 500 }}>{N.z.name}</span>
                  <span className="cw-k tnum">{N.zoom.homesTxt} · {N.zoom.totalTxt}</span>
                </div>
                <div className="cw-key">
                  <span><span className="cw-flowkey" />Water flowing</span>
                  {live ? (
                    <span><svg width="10" height="10" viewBox="-5 -5 10 10" aria-hidden="true"><circle r={3.5} fill="#FFFFFF" stroke="#4A5468" strokeWidth={1.5} /></svg>Valve</span>
                  ) : (
                    <>
                      <span><svg width="14" height="12" viewBox="-7 -6 14 12" aria-hidden="true"><path d="M-6 -5L6 5V-5L-6 5Z" fill="#FFFFFF" stroke="#6B7487" strokeWidth={1.4} /></svg>Valve</span>
                      <span><svg width="14" height="14" viewBox="-7 -7 14 14" aria-hidden="true"><path d="M-6 6V0L0 -6L6 0V6Z" fill="#FFFFFF" stroke="#9AA3B5" strokeWidth={1.4} /></svg>Homes</span>
                    </>
                  )}
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="cw-cardh">
                <span className="cw-k">Supply network</span>
                <div className="cw-key">
                  <span><span className="cw-dot" style={{ background: '#2BB8E0' }} />Normal</span>
                  <span><span className="cw-dot" style={{ background: '#E8A33B' }} />Low pressure</span>
                  <span><span className="cw-dot" style={{ background: '#E5395C' }} />Leak or no supply</span>
                  <span><span className="cw-flowkey" />Trunk main</span>
                </div>
              </div>
            </>
          )}
          {live ? (
            <div className="cw-nwscroll cw-fillc">
              <Suspense fallback={drawn}>
                <RealTownMap T={N.town} D={N.zoom} onFail={() => setLive(false)} />
              </Suspense>
            </div>
          ) : drawn}
          {N.zoom ? (
            <div className="cw-dinfo" aria-live="polite">
              {N.zoom.info ? (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
                    <span style={{ display: 'flex', alignItems: 'baseline', gap: 8, minWidth: 0 }}>
                      <strong style={{ fontSize: 15, fontWeight: 600 }}>{N.zoom.info.title}</strong>
                      <span style={{ fontSize: 13, color: '#6B6B6B' }}>{N.zoom.info.kind}</span>
                    </span>
                    <button className="cw-lnk" style={{ fontSize: 13 }} onClick={N.zoom.clear}>Close</button>
                  </div>
                  <dl className="cw-dinfo-g">
                    {N.zoom.info.rows.map(([l, v]) => <div key={l}><dt>{l}</dt><dd className="tnum">{v}</dd></div>)}
                  </dl>
                  {N.zoom.info.warn ? <span style={{ fontSize: 14, color: '#B81E45' }}>{N.zoom.info.warn}</span> : null}
                  {N.zoom.info.note ? <span style={{ fontSize: 14, color: '#4A4A4A' }}>{N.zoom.info.note}</span> : null}
                </>
              ) : (
                <span style={{ fontSize: 14, color: '#6B6B6B' }}>Click a street or a building to see its flow, pressure and pipe.</span>
              )}
            </div>
          ) : (
            <span style={{ fontSize: 13, color: '#6B6B6B' }}>Click a zone to open its street map: every main, valve and large user it supplies.</span>
          )}
        </section>
        <section id="zdetail" className="cw-card cw-detail cw-side-card cw-zd" aria-label="Zone">
          <header>
            <div>
              <h2 className="cw-h2">{N.z.name}</h2>
              <span className="st" style={{ color: N.z.statusCol }}><span className="cw-dot" style={{ background: N.z.statusDot }} />{N.z.status}</span>
            </div>
            <span className="sub">Fed from {N.z.res}</span>
          </header>

          <div className={'cw-zd-n' + (N.z.night.high ? ' high' : '')}>
            <div className="top"><span>Night flow</span><span className="tnum">02:00–04:00</span></div>
            <div className="num">
              <span className="v tnum">{N.z.night.v}<small>L/s</small></span>
              <span className="d tnum">{N.z.night.diff}</span>
            </div>
            <div className="bar" aria-hidden="true"><span style={{ width: N.z.night.w }} /><i style={{ left: N.z.night.mark }} /></div>
            <span className="exp tnum">Expected {N.z.night.exp} L/s</span>
            {N.z.hasLeak ? <p>{N.z.leakText}</p> : null}
          </div>

          {N.z.canSend ? <button className="cw-primary" onClick={N.z.send}>Send a leak detection crew</button> : null}
          {N.z.sent ? (
            <div className="cw-toast" role="status" style={{ justifyContent: 'space-between' }}>
              <span>Crew sent · {N.z.sentText}</span>
              <button className="cw-lnk" style={{ fontSize: 14 }} onClick={N.z.openWo}>Open</button>
            </div>
          ) : null}

          <dl>
            {N.z.facts.map((f) => (
              <div key={f.l}>
                <dt>{f.l}</dt>
                <dd className="tnum" style={{ color: f.col }}>{f.v}</dd>
              </div>
            ))}
          </dl>
          {N.z.quiet ? <p className="sub">Nothing to do in this zone right now.</p> : null}
        </section>
      </div>

      <div className="cw-pair">
        <section className="cw-card cw-grow" aria-label="Demand">
          <div className="cw-cardh" style={{ alignItems: 'flex-start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span className="cw-k">Demand today</span>
              <span className="cw-t">{N.demSub}</span>
            </div>
            <div className="cw-key">
              <span><span style={{ width: 16, height: 2, background: '#1F4DEB' }} />Actual</span>
              <span><span style={{ width: 16, borderTop: '2px dashed #9A9A9A' }} />Forecast</span>
            </div>
          </div>
          <div className="cw-plot cw-fill" role="img" aria-label={N.dem.aria} onPointerMove={N.dem.move} onPointerLeave={N.dem.leave}>
            <svg viewBox="0 0 600 200" preserveAspectRatio="none" aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}>
              <path d="M0 0.5H600M0 100H600" stroke="#F4F4F5" strokeWidth={1} vectorEffect="non-scaling-stroke" fill="none" />
              <path d="M0 199.5H600" stroke="#D9D9D9" strokeWidth={1} vectorEffect="non-scaling-stroke" fill="none" />
              <path d={N.dem.area} fill="#1F4DEB" fillOpacity={0.07} />
              <path d={N.dem.lim} stroke="#E5395C" strokeWidth={1.5} strokeDasharray="5 4" vectorEffect="non-scaling-stroke" fill="none" />
              <path d={N.dem.line2} stroke="#9A9A9A" strokeWidth={2} strokeDasharray="6 5" vectorEffect="non-scaling-stroke" fill="none" />
              <path d={N.dem.line} stroke="#1F4DEB" strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" fill="none" />
            </svg>
            {N.dem.yt.map((y) => <span key={y.l} className="cw-yt tnum" style={{ top: y.top }}>{y.l}</span>)}
            <span className="cw-now" style={{ left: N.dem.dotLeft, top: N.dem.dotTop }} />
            {N.dem.hv ? (
              <>
                <span className="cw-cross" style={{ left: N.dem.hx }} />
                <span className="cw-hdot" style={{ left: N.dem.hx, top: N.dem.hy }} />
                <span className={N.dem.tipCls} style={{ left: N.dem.hx }}>
                  <span style={{ color: '#6B6B6B' }}>{N.dem.htime}</span>
                  <strong>{N.dem.hval}</strong>
                </span>
              </>
            ) : null}
          </div>
          <div className="cw-xts">
            {N.dem.xt.map((x) => <span key={x.l} className={x.cls} style={{ left: x.left }}>{x.l}</span>)}
          </div>
        </section>

        <section className="cw-card cw-side-card" aria-label="Weather">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span className="cw-k">Rain and river</span>
            <span className="cw-t">River level 3.4 m and rising, up 0.6 m in 24 hours</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 13, color: '#6B6B6B', paddingBottom: 8 }}>Rain forecast</span>
            {N.wx.map((w) => (
              <div key={w.d} className="cw-wxr">
                <span style={{ fontWeight: w.warn ? 500 : 400 }}>{w.d}</span>
                <span className="cw-meter"><i style={{ width: w.wpct, background: w.bar }} /></span>
                <span className="tnum" style={{ textAlign: 'right', fontWeight: 500 }}>{w.mm} mm</span>
                <span style={{ color: '#6B6B6B' }}>{w.note}</span>
              </div>
            ))}
          </div>
          <div className="cw-note" style={{ marginTop: 'auto' }}>
            <span>{N.wxNote}</span>
            {N.wxAction ? <button className="cw-lnk" style={{ alignSelf: 'flex-start', fontSize: 14 }} onClick={N.goCh}>Check alum stock</button> : null}
          </div>
        </section>
      </div>
    </>
  );
}
