// Generated from the Clearwell design (Main.dc.html). Edit freely: this file is now source.
import type { View } from './view/buildView';
import OverviewPage from './pages/OverviewPage';
import SensorsPage from './pages/SensorsPage';
import AlarmsPage from './pages/AlarmsPage';
import TrendsPage from './pages/TrendsPage';
import WaterQualityPage from './pages/WaterQualityPage';
import MetersPage from './pages/MetersPage';
import NetworkPage from './pages/NetworkPage';
import EnergyPage from './pages/EnergyPage';
import ChemicalsPage from './pages/ChemicalsPage';
import HandoverPage from './pages/HandoverPage';
import ReportsPage from './pages/ReportsPage';
import WorkOrdersPage from './pages/WorkOrdersPage';
import PlantControlPage from './pages/PlantControlPage';
import SettingsPage from './pages/SettingsPage';
import Modal from './Modal';
import BrandMark from './BrandMark';

export default function Shell({ V }: { V: View }) {
  return (
    <>
      <div style={{ minHeight: "100vh", background: "#F4F4F5", fontFamily: "'IBM Plex Sans', system-ui, -apple-system, 'Segoe UI', sans-serif", color: "#1C1C1E" }}>
        <div className="cw-shell">
          <aside className="cw-side" aria-label="Sidebar">
            <button className="cw-logo" onClick={V.go.ov} aria-label="Clearwell overview" style={{ border: "0", background: "transparent", cursor: "pointer", textAlign: "left" }}>
              <BrandMark size={28} />
              <span className="cw-word">Clearwell</span>
            </button>
            <div className="cw-site">
              <span style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", fontWeight: "500" }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11z" />
                </svg>
                Kestrel Bend WTW
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", color: "#4A4A4A" }}>
                <span className="cw-dot cw-live" style={{ background: V.ov.dot }} />
                {"Simulation · "}{V.clock}
              </span>
            </div>
            <nav className="cw-sidenav" aria-label="Main">
              <button className={V.nav.ov} aria-current={V.navc.ov} onClick={V.go.ov}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3.5" y="3.5" width="7" height="7" rx="1.8" />
                  <rect x="13.5" y="3.5" width="7" height="7" rx="1.8" />
                  <rect x="3.5" y="13.5" width="7" height="7" rx="1.8" />
                  <rect x="13.5" y="13.5" width="7" height="7" rx="1.8" />
                </svg>
                <span style={{ flex: "1" }}>
                  Overview
                </span>
              </button>
              <span className="cw-side-h">
                Operate
              </span>
              <button className={V.nav.sn} aria-current={V.navc.sn} onClick={V.go.sn}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="13" r="2" />
                  <path d="M8.2 9.2a5.4 5.4 0 0 0 0 7.6M15.8 9.2a5.4 5.4 0 0 1 0 7.6M5.4 6.4a9.4 9.4 0 0 0 0 13.2M18.6 6.4a9.4 9.4 0 0 1 0 13.2" />
                </svg>
                <span style={{ flex: "1" }}>
                  Sensors
                </span>
                {V.cnt.snOn ? (
                  <>
                    <span className="cw-cnt amb">
                      {V.cnt.sn}
                    </span>
                  </>
                ) : null}
              </button>
              <button className={V.nav.al} aria-current={V.navc.al} onClick={V.go.al}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" />
                  <path d="M10 20.5a2 2 0 0 0 4 0" />
                </svg>
                <span style={{ flex: "1" }}>
                  Alarms
                </span>
                {V.cnt.alOn ? (
                  <>
                    <span className="cw-cnt">
                      {V.cnt.al}
                    </span>
                  </>
                ) : null}
              </button>
              <button className={V.nav.pc} aria-current={V.navc.pc} onClick={V.go.pc}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 21V14M4 10V3M12 21V12M12 8V3M20 21V16M20 12V3M1.5 14h5M9.5 8h5M17.5 16h5" />
                </svg>
                <span style={{ flex: "1" }}>
                  Plant control
                </span>
                {V.isTech ? (
                  <>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-label="Admin only">
                      <rect x="5" y="11" width="14" height="10" rx="2" />
                      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                    </svg>
                  </>
                ) : null}
              </button>
              <span className="cw-side-h">
                Monitor
              </span>
              <button className={V.nav.tr} aria-current={V.navc.tr} onClick={V.go.tr}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3.5 19.5h17" />
                  <path d="M5 15l4.5-5 3.5 3.5L19 6.5" />
                </svg>
                <span style={{ flex: "1" }}>
                  Trends
                </span>
              </button>
              <button className={V.nav.wq} aria-current={V.navc.wq} onClick={V.go.wq}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11z" />
                  <path d="M9.3 14.2l1.9 1.9 3.6-3.8" />
                </svg>
                <span style={{ flex: "1" }}>
                  Water quality
                </span>
              </button>
              <button className={V.nav.mt} aria-current={V.navc.mt} onClick={V.go.mt}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4.2 17.5a8.5 8.5 0 1 1 15.6 0" />
                  <path d="M12 13.5l3.6-4.4" />
                  <circle cx="12" cy="13.5" r="1.3" />
                </svg>
                <span style={{ flex: "1" }}>
                  Meters
                </span>
              </button>
              <button className={V.nav.nw} aria-current={V.navc.nw} onClick={V.go.nw}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="5.5" cy="12" r="2.2" />
                  <circle cx="18.5" cy="5.5" r="2.2" />
                  <circle cx="18.5" cy="18.5" r="2.2" />
                  <path d="M7.6 11l8.8-4.4M7.6 13l8.8 4.4" />
                </svg>
                <span style={{ flex: "1" }}>
                  Network
                </span>
                {V.cntx.nw ? (
                  <>
                    <span className="cw-cnt amb">
                      {V.cntx.nw}
                    </span>
                  </>
                ) : null}
              </button>
              <button className={V.nav.en} aria-current={V.navc.en} onClick={V.go.en}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M13 2.8L5.5 13.5H11l-1 7.7 7.5-10.7H12z" />
                </svg>
                <span style={{ flex: "1" }}>
                  Energy
                </span>
              </button>
              <button className={V.nav.ch} aria-current={V.navc.ch} onClick={V.go.ch}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M9.5 3h5M10.5 3v6L5 19a1.6 1.6 0 0 0 1.4 2h11.2A1.6 1.6 0 0 0 19 19l-5.5-10V3" />
                  <path d="M7.4 15h9.2" />
                </svg>
                <span style={{ flex: "1" }}>
                  Chemicals
                </span>
                {V.cntx.ch ? (
                  <>
                    <span className="cw-cnt amb">
                      {V.cntx.ch}
                    </span>
                  </>
                ) : null}
              </button>
              <span className="cw-side-h">
                Team
              </span>
              <button className={V.nav.wo} aria-current={V.navc.wo} onClick={V.go.wo}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="5" y="4.5" width="14" height="16.5" rx="2.2" />
                  <path d="M9 3h6v3H9zM8.5 11h7M8.5 15h5" />
                </svg>
                <span style={{ flex: "1" }}>
                  Work orders
                </span>
                {V.cnt.woOn ? (
                  <>
                    <span className="cw-cnt blu">
                      {V.cnt.wo}
                    </span>
                  </>
                ) : null}
              </button>
              <button className={V.nav.ho} aria-current={V.navc.ho} onClick={V.go.ho}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 8h13l-3.5-3.5M20 16H7l3.5 3.5" />
                </svg>
                <span style={{ flex: "1" }}>
                  Shift handover
                </span>
              </button>
              <button className={V.nav.rp} aria-current={V.navc.rp} onClick={V.go.rp}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
                  <path d="M14 3v5h5M9 17v-3M12 17v-5M15 17v-2" />
                </svg>
                <span style={{ flex: "1" }}>
                  Reports
                </span>
              </button>
              <button className={V.nav.st} aria-current={V.navc.st} onClick={V.go.st}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
                  <circle cx="15" cy="7" r="2" />
                  <circle cx="9" cy="17" r="2" />
                </svg>
                <span style={{ flex: "1" }}>
                  Settings
                </span>
              </button>
            </nav>
            <div className="cw-sdiv" />
            <button className={V.estopCls} onPointerDown={V.estopDown} onPointerUp={V.estopUp} onPointerLeave={V.estopUp} onPointerCancel={V.estopUp} onKeyDown={V.estopKey} onClick={V.estopClick} aria-label={V.estopAria}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" />
                  <rect x="8.5" y="8.5" width="7" height="7" rx="1" fill="currentColor" stroke="none" />
                </svg>
                {V.estopLabel}
              </span>
            </button>
            <span className="cw-estop-hint">
              {V.estopHint}
            </span>
            {V.hasSideCf ? (
              <>
                <Modal title={V.pcf.title} body={V.pcf.impact} danger={V.pcf.cls.includes('red')} hideCancel={V.pcf.btn === 'OK'}
                  confirmLabel={V.pcf.btn} confirmCls={V.pcf.btnCls.replace(' sm', '')} confirmDis={V.pcf.dis} onConfirm={V.pcGo} onCancel={V.pcCancel} />
              </>
            ) : null}
            <div className="cw-me">
              <span className="cw-av" style={{ width: "32px", height: "32px", background: V.me.bg, color: V.me.fg }}>
                {V.me.ini}
              </span>
              <span className="who">
                <b>{V.me.name}</b>
                <span>{V.me.role}</span>
              </span>
              {V.fsCan ? (
                <button aria-label={V.fsLabel} aria-pressed={V.fsOn} onClick={V.toggleFs} title={V.fsLabel}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {V.fsOn ? <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" /> : <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />}
                  </svg>
                </button>
              ) : null}
              <button aria-label="Sign out" title="Sign out" onClick={V.signOut}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 16l-4-4 4-4M6 12h10" />
                </svg>
              </button>
            </div>
          </aside>
          <main className="cw-main">
{V.pg.ov ? <OverviewPage V={V} /> : null}
{V.pg.sn ? <SensorsPage V={V} /> : null}
{V.pg.al ? <AlarmsPage V={V} /> : null}
{V.pg.tr ? <TrendsPage V={V} /> : null}
{V.pg.wq ? <WaterQualityPage V={V} /> : null}
{V.pg.nw ? <NetworkPage V={V} /> : null}
{V.pg.mt ? <MetersPage V={V} /> : null}
{V.pg.en ? <EnergyPage V={V} /> : null}
{V.pg.ch ? <ChemicalsPage V={V} /> : null}
{V.pg.ho ? <HandoverPage V={V} /> : null}
{V.pg.rp ? <ReportsPage V={V} /> : null}
{V.pg.wo ? <WorkOrdersPage V={V} /> : null}
{V.pg.pc ? <PlantControlPage V={V} /> : null}
{V.pg.st ? <SettingsPage V={V} /> : null}
          </main>
        </div>
      </div>
    </>
  );
}
