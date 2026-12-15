import type { Kpi } from '../view/more';

/** The row of key figures at the top of a page, in the pixel figure face. */
export function KpiPanel({ kpi }: { kpi: Kpi[] }) {
  return (
    <section className="cw-panel" aria-label="Key figures">
      {kpi.map((q) => (
        <div key={q.k} className="cw-cell">
          <span className="k">{q.k}</span>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, minWidth: 0 }}>
            <span className="px tnum" style={{ fontSize: 'clamp(28px, 2.5vw, 40px)', color: q.vCol, whiteSpace: 'nowrap' }}>{q.v}</span>
            <span style={{ fontSize: 13.5, fontWeight: 500, color: '#4A4A4A', paddingBottom: 3 }}>{q.u}</span>
          </div>
          <span className="s">{q.s}</span>
        </div>
      ))}
    </section>
  );
}
