import { useState, type PointerEvent } from 'react';

export interface Trace { id: string; pts: (number | null)[]; lo?: number; hi?: number; dp: number; unit: string }

const W = 230, H = 100;

/** Vertical scale that always shows the limits, and never magnifies noise on a steady reading. */
function scaleOf({ pts, lo, hi }: Trace) {
  const all = [...pts.filter((p): p is number => p != null), ...[lo, hi].filter((l): l is number => l != null)];
  if (!all.length) all.push(0, 1);
  let a = Math.min(...all), b = Math.max(...all);
  const mid = (a + b) / 2, span = Math.max(b - a, Math.abs(mid) * 0.3, 0.01) * 1.3;
  a = mid - span / 2; b = mid + span / 2;
  return (v: number) => H - ((v - a) / (b - a)) * H;
}

/** Two hours of readings. The line turns red past a limit and breaks where nothing arrived. */
function Lines({ t, y, name }: { t: Trace; y: (v: number) => number; name: string }) {
  const x = (i: number) => (i / (t.pts.length - 1)) * W;
  let d = '', open = false;
  t.pts.forEach((p, i) => {
    if (p == null) { open = false; return; }
    d += `${open ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p).toFixed(1)}`;
    open = true;
  });
  const top = t.hi != null ? y(t.hi) : -20, bot = t.lo != null ? y(t.lo) : H + 20;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
      <clipPath id={name + '-in'}><rect x={-5} y={top} width={W + 10} height={Math.max(0, bot - top)} /></clipPath>
      <clipPath id={name + '-out'}><path d={`M-5 -20H${W + 5}V${top}H-5ZM-5 ${bot}H${W + 5}V${H + 20}H-5Z`} /></clipPath>
      {[t.hi, t.lo].map((l, i) => (l != null ? <path key={i} d={`M0 ${y(l)}H${W}`} className="lim" /> : null))}
      <path d={d} className="ln" clipPath={`url(#${name}-in)`} />
      <path d={d} className="ln bad" clipPath={`url(#${name}-out)`} />
    </svg>
  );
}

export function MiniTrace({ t }: { t: Trace }) {
  return <span className="cw-trc mini">{t.pts.every((p) => p == null) ? <span className="gap" /> : null}<Lines t={t} y={scaleOf(t)} name={'m-' + t.id} /></span>;
}

export function SensorChart({ t, label }: { t: Trace; label: string }) {
  const [at, setAt] = useState<number | null>(null);
  const y = scaleOf(t), n = t.pts.length - 1;
  const last = t.pts.reduce<number>((a, p, i) => (p != null ? i : a), -1);
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setAt(Math.max(0, Math.min(n, Math.round(((e.clientX - r.left) / r.width) * n))));
  };
  const v = at != null ? t.pts[at] : null;
  const pos = (i: number, p: number) => ({ left: (i / n) * 100 + '%', top: y(p) + '%' });
  return (
    <div>
      <div className="cw-trc" role="img" aria-label={label} onPointerMove={move} onPointerLeave={() => setAt(null)}>
        {last < n ? <span className="gap" style={{ left: (Math.max(0, last) / n) * 100 + '%' }}>{n - last > 6 ? 'No data' : ''}</span> : null}
        <Lines t={t} y={y} name="d" />
        {t.hi != null ? <span className="ll tnum" style={{ top: y(t.hi) + '%' }}>Max {t.hi}</span> : null}
        {t.lo != null ? <span className="ll under tnum" style={{ top: y(t.lo) + '%' }}>Min {t.lo}</span> : null}
        {last === n && at == null ? <span className="cw-now" style={{ ...pos(n, t.pts[n]!), background: (t.hi != null && t.pts[n]! > t.hi) || (t.lo != null && t.pts[n]! < t.lo) ? '#E5395C' : undefined }} /> : null}
        {at != null ? (
          <>
            <span className="cw-cross" style={{ left: (at / n) * 100 + '%' }} />
            {v != null ? <span className="cw-hdot" style={pos(at, v)} /> : null}
            <span className={'cw-tip' + (at > n / 2 ? ' r' : '')} style={{ left: (at / n) * 100 + '%' }}>
              <span style={{ color: '#6B6B6B' }}>{at === n ? 'Now' : Math.round(((n - at) * 120) / n) + ' min ago'}</span>
              <strong>{v != null ? v.toFixed(t.dp) + ' ' + t.unit : 'No data'}</strong>
            </span>
          </>
        ) : null}
      </div>
      <div className="cw-trc-x"><span>2 hours ago</span><span>Now</span></div>
    </div>
  );
}
