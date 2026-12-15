// Generated from the Clearwell design (Main.dc.html). Edit freely: this file is now source.
import { Fragment, type CSSProperties } from 'react';
import type { View } from '../view/buildView';
import Modal from '../Modal';

export default function OverviewPage({ V }: { V: View }) {
  return (
    <>
      <section className="cw-ph">
        <div style={{ display: "flex", flexDirection: "column", gap: "10px", minWidth: "0" }}>
          <h1 className="cw-h1">
            Kestrel Bend Water Treatment Works
          </h1>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <span className="cw-dot" style={{ width: "11px", height: "11px", background: V.ov.dot }} />
            <span style={{ fontSize: "16px", fontWeight: "500" }}>
              {V.ov.status}
            </span>
            <span className="cw-sub">
              {"Sat 12 Dec 2026, "}{V.clock}
            </span>
          </div>
        </div>
      </section>
      <section className="cw-panel" aria-label="Key figures">
        <div className="cw-cell" style={{ background: V.kf.outBg }}>
          <span className="k" style={{ color: "#DCE4FF" }}>
            Supplied to town
          </span>
          <div style={{ display: "flex", alignItems: "flex-end", gap: "8px" }}>
            <span className="px tnum" style={{ fontSize: "clamp(30px, 2.8vw, 44px)", color: "#FFFFFF" }}>
              {V.kf.out}
            </span>
            <span style={{ fontSize: "13px", fontWeight: "500", color: "#FFFFFF", paddingBottom: "3px" }}>
              ML/d
            </span>
          </div>
          <span className="s" style={{ color: "#DCE4FF" }}>
            {V.kf.outSub}
          </span>
        </div>
        <div className="cw-cell">
          <span className="k">
            Producing
          </span>
          <div style={{ display: "flex", alignItems: "flex-end", gap: "8px" }}>
            <span className="px tnum" style={{ fontSize: "clamp(30px, 2.8vw, 44px)" }}>
              {V.kf.prod}
            </span>
            <span style={{ fontSize: "13px", fontWeight: "500", color: "#4A4A4A", paddingBottom: "3px" }}>
              ML/d
            </span>
          </div>
          <span className="s">
            {V.kf.prodSub}
          </span>
        </div>
        <div className="cw-cell">
          <span className="k">
            Stored in clearwell
          </span>
          <div style={{ display: "flex", alignItems: "flex-end", gap: "8px" }}>
            <span className="px tnum" style={{ fontSize: "clamp(30px, 2.8vw, 44px)" }}>
              {V.kf.store}
            </span>
            <span style={{ fontSize: "13px", fontWeight: "500", color: "#4A4A4A", paddingBottom: "3px" }}>
              ML
            </span>
          </div>
          <span className="s" style={{ color: V.kf.storeCol }}>
            {V.kf.storeSub}
          </span>
        </div>
        <div className="cw-cell">
          <span className="k">
            Free chlorine
          </span>
          <div style={{ display: "flex", alignItems: "flex-end", gap: "8px" }}>
            <span className="px tnum" style={{ fontSize: "clamp(30px, 2.8vw, 44px)", color: V.kf.clCol }}>
              {V.kf.cl}
            </span>
            <span style={{ fontSize: "13px", fontWeight: "500", color: "#4A4A4A", paddingBottom: "3px" }}>
              mg/L
            </span>
          </div>
          <span className="s" style={{ color: V.kf.clSubCol }}>
            {V.kf.clSub}
          </span>
        </div>
      </section>
      <section id="train" className="cw-card" style={{ display: "flex", flexDirection: "column", gap: "16px", padding: "26px 26px 24px" }} aria-label="Process overview">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "14px 24px", flexWrap: "wrap" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <span className="cw-k">
              Process overview
            </span>
            <span className="cw-t">
              {V.procSub}
            </span>
          </div>
          <div className="cw-legend" aria-label="Pipe colours">
            <span>
              <i style={{ background: "#9C8762" }} />
              Raw water
            </span>
            <span>
              <i style={{ background: "#4799F5" }} />
              Settled
            </span>
            <span>
              <i style={{ background: "#1F4DEB" }} />
              Treated
            </span>
            <span>
              <i style={{ background: "#D9822B" }} />
              Backwash and sludge
            </span>
            <span>
              <i style={{ background: "#D9D9D9" }} />
              No flow
            </span>
          </div>
        </div>
        <div className="cw-mwrap">
          <div className="cw-scroll">
            <div className="cw-stage">
              <div className={V.zwCls} style={{ "--txn": V.z.txn, "--txw": V.z.txw, "--ty": V.z.ty, "--s": V.z.s } as CSSProperties}>
                <svg viewBox="0 -50 1500 640" preserveAspectRatio="xMidYMid meet" role="img" aria-label={V.mimicAria}>
                  <defs>
                    <pattern id="cw-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                      <rect width="6" height="6" fill="#F3F3F3" />
                      <line x1="0" y1="0" x2="0" y2="6" stroke="#D9D9D9" strokeWidth="2" />
                    </pattern>
                    <pattern id="cw-sand" width="7" height="6" patternUnits="userSpaceOnUse">
                      <rect width="7" height="6" fill="#EBDDBB" />
                      <circle cx="2" cy="2" r="0.9" fill="#CDB98C" />
                      <circle cx="5.5" cy="4.6" r="0.8" fill="#D6C59E" />
                    </pattern>
                    <pattern id="cw-grav" width="8" height="6" patternUnits="userSpaceOnUse">
                      <rect width="8" height="6" fill="#D8CBAE" />
                      <circle cx="2" cy="3" r="1.6" fill="#C2B391" />
                      <circle cx="6" cy="1.5" r="1.2" fill="#CBBD9C" />
                    </pattern>
                    <clipPath id="cw-clip-cw">
                      <rect x="1195" y="180" width="140" height="150" rx="7" />
                    </clipPath>
                    <clipPath id="cw-clip-riv">
                      <path d="M0 118 H40 C 62 160, 30 200, 52 240 C 70 280, 36 330, 56 372 C 64 392, 52 404, 46 412 H0 Z" />
                    </clipPath>
                  </defs>
                  <line x1="90" y1="334.5" x2="1350" y2="334.5" stroke="#E7E7E7" strokeWidth="1" />
                  <g className={`${V.dm.intake} cw-u`}>
                    <g className={`cw-an ${V.an.intake}`}>
                      <path d="M0 118 H40 C 62 160, 30 200, 52 240 C 70 280, 36 330, 56 372 C 64 392, 52 404, 46 412 H0 Z" fill="#E4D8BF" />
                      <g clipPath="url(#cw-clip-riv)">
                        <path className="cw-cur" d="M10 100 C 18 160, 4 220, 16 280 S 6 380, 14 430" fill="none" stroke="#F5EEDD" strokeWidth="1.6" strokeLinecap="round" style={{ animationDelay: "-0s" }} />
                        <path className="cw-cur" d="M22 100 C 30 160, 16 220, 28 280 S 18 380, 26 430" fill="none" stroke="#F5EEDD" strokeWidth="1.6" strokeLinecap="round" style={{ animationDelay: "-0.8s" }} />
                        <path className="cw-cur" d="M34 100 C 42 160, 28 220, 40 280 S 30 380, 38 430" fill="none" stroke="#F5EEDD" strokeWidth="1.6" strokeLinecap="round" style={{ animationDelay: "-1.6s" }} />
                        <path className="cw-cur" d="M16 100 C 24 160, 10 220, 22 280 S 12 380, 20 430" fill="none" stroke="#F5EEDD" strokeWidth="1.6" strokeLinecap="round" style={{ animationDelay: "-2.2s" }} />
                        <path className="cw-cur" d="M28 100 C 36 160, 22 220, 34 280 S 24 380, 32 430" fill="none" stroke="#F5EEDD" strokeWidth="1.6" strokeLinecap="round" style={{ animationDelay: "-3.0s" }} />
                      </g>
                      <text transform="translate(26 318) rotate(-90)" className="cw-un" style={{ fill: "#7A6A4E" }}>
                        Kestrel River
                      </text>
                    </g>
                  </g>
                  <g className={`${V.dm.pipes} cw-u`}>
                    <path d="M58 255 H130" className="cw-pc" />
                    <path d="M220 255 H270" className="cw-pc" />
                    <path d="M350 255 H390" className="cw-pc" />
                    <path d="M500 255 H544" className="cw-pc" />
                    <path d="M698 255 H735 V178 H971" className="cw-pc" />
                    <path d="M791 178 V192" className="cw-pc sm" />
                    <path d="M791 328 V336" className="cw-pc sm" />
                    <path d="M827 178 V192" className="cw-pc sm" />
                    <path d="M827 328 V336" className="cw-pc sm" />
                    <path d="M863 178 V192" className="cw-pc sm" />
                    <path d="M863 328 V336" className="cw-pc sm" />
                    <path d="M899 178 V192" className="cw-pc sm" />
                    <path d="M899 328 V336" className="cw-pc sm" />
                    <path d="M935 178 V192" className="cw-pc sm" />
                    <path d="M935 328 V336" className="cw-pc sm" />
                    <path d="M971 178 V192" className="cw-pc sm" />
                    <path d="M971 328 V336" className="cw-pc sm" />
                    <path d="M791 336 H1020 V255 H1060" className="cw-pc" />
                    <path d="M1150 255 H1190" className="cw-pc" />
                    <path d="M1340 255 H1356" className="cw-pc" />
                    <path d="M1356 215 V295" className="cw-pc" />
                    <path d="M1356 215 H1374" className="cw-pc sm" />
                    <path d="M1396 215 H1414" className="cw-pc sm" />
                    <path d="M1356 255 H1374" className="cw-pc sm" />
                    <path d="M1396 255 H1414" className="cw-pc sm" />
                    <path d="M1356 295 H1374" className="cw-pc sm" />
                    <path d="M1396 295 H1414" className="cw-pc sm" />
                    <path d="M1414 215 V295" className="cw-pc" />
                    <path d="M1414 255 H1486" className="cw-pc" />
                    <path d="M568 330 V342" className="cw-pc sm" />
                    <path d="M622 330 V342" className="cw-pc sm" />
                    <path d="M676 330 V342" className="cw-pc sm" />
                    <path d="M568 342 H682 V420" className="cw-pc sm" />
                    <path d="M944 336 V420" className="cw-pc sm" />
                    <path d="M790 470 H742 V530 H245 V262" className="cw-pc sm" />
                    <path d="M58 255 H130" className={`cw-pi ${V.po.raw}`} stroke="#A38E66" />
                    <path d="M220 255 H270" className={`cw-pi ${V.po.raw}`} stroke="#A38E66" />
                    <path d="M350 255 H390" className={`cw-pi ${V.po.mix}`} stroke="#A38E66" />
                    <path d="M500 255 H544" className={`cw-pi ${V.po.mix}`} stroke="#A38E66" />
                    <path d="M698 255 H735 V178 H971" className={`cw-pi ${V.po.set}`} stroke="#5AA2F2" />
                    <path d="M791 178 V192" className={`cw-pi sm ${V.po.si1}`} stroke="#5AA2F2" />
                    <path d="M791 328 V336" className={`cw-pi sm ${V.po.fo1}`} stroke="#1F4DEB" />
                    <path d="M827 178 V192" className={`cw-pi sm ${V.po.si2}`} stroke="#5AA2F2" />
                    <path d="M827 328 V336" className={`cw-pi sm ${V.po.fo2}`} stroke="#1F4DEB" />
                    <path d="M863 178 V192" className={`cw-pi sm ${V.po.si3}`} stroke="#5AA2F2" />
                    <path d="M863 328 V336" className={`cw-pi sm ${V.po.fo3}`} stroke="#1F4DEB" />
                    <path d="M899 178 V192" className={`cw-pi sm ${V.po.si4}`} stroke="#5AA2F2" />
                    <path d="M899 328 V336" className={`cw-pi sm ${V.po.fo4}`} stroke="#1F4DEB" />
                    <path d="M935 178 V192" className={`cw-pi sm ${V.po.si5}`} stroke="#5AA2F2" />
                    <path d="M935 328 V336" className={`cw-pi sm ${V.po.fo5}`} stroke="#1F4DEB" />
                    <path d="M971 178 V192" className={`cw-pi sm ${V.po.si6}`} stroke="#5AA2F2" />
                    <path d="M971 328 V336" className={`cw-pi sm ${V.po.fo6}`} stroke="#1F4DEB" />
                    <path d="M791 336 H1020 V255 H1060" className={`cw-pi ${V.po.fil}`} stroke="#1F4DEB" />
                    <path d="M1150 255 H1190" className={`cw-pi ${V.po.cwin}`} stroke="#1F4DEB" />
                    <path d="M1340 255 H1356" className={`cw-pi ${V.po.hin}`} stroke="#1F4DEB" />
                    <path d="M1356 215 V295" className={`cw-pi ${V.po.hman}`} stroke="#1F4DEB" />
                    <path d="M1356 215 H1374" className={`cw-pi sm ${V.po.h1}`} stroke="#1F4DEB" />
                    <path d="M1396 215 H1414" className={`cw-pi sm ${V.po.h1}`} stroke="#1F4DEB" />
                    <path d="M1356 255 H1374" className={`cw-pi sm ${V.po.h2}`} stroke="#1F4DEB" />
                    <path d="M1396 255 H1414" className={`cw-pi sm ${V.po.h2}`} stroke="#1F4DEB" />
                    <path d="M1356 295 H1374" className={`cw-pi sm ${V.po.h3}`} stroke="#1F4DEB" />
                    <path d="M1396 295 H1414" className={`cw-pi sm ${V.po.h3}`} stroke="#1F4DEB" />
                    <path d="M1414 215 V295" className={`cw-pi ${V.po.hout}`} stroke="#1F4DEB" />
                    <path d="M1414 255 H1486" className={`cw-pi ${V.po.out}`} stroke="#1F4DEB" />
                    <path d="M568 330 V342" className={`cw-pi sm ${V.po.sl}`} stroke="#D9822B" />
                    <path d="M622 330 V342" className={`cw-pi sm ${V.po.sl}`} stroke="#D9822B" />
                    <path d="M676 330 V342" className={`cw-pi sm ${V.po.sl}`} stroke="#D9822B" />
                    <path d="M568 342 H682 V420" className={`cw-pi sm ${V.po.sl}`} stroke="#D9822B" />
                    <path d="M944 336 V420" className={`cw-pi sm ${V.po.bw}`} stroke="#D9822B" />
                    <path d="M790 470 H742 V530 H245 V262" className={`cw-pi sm ${V.po.rc}`} stroke="#D9822B" />
                    <path d="M58 255 H130" className={V.pf.raw} />
                    <path d="M220 255 H270" className={V.pf.raw} />
                    <path d="M350 255 H390" className={V.pf.mix} />
                    <path d="M500 255 H544" className={V.pf.mix} />
                    <path d="M698 255 H735 V178 H971" className={V.pf.set} />
                    <path d="M791 178 V192" className={`${V.pf.si1} sm`} />
                    <path d="M791 328 V336" className={`${V.pf.fo1} sm`} />
                    <path d="M827 178 V192" className={`${V.pf.si2} sm`} />
                    <path d="M827 328 V336" className={`${V.pf.fo2} sm`} />
                    <path d="M863 178 V192" className={`${V.pf.si3} sm`} />
                    <path d="M863 328 V336" className={`${V.pf.fo3} sm`} />
                    <path d="M899 178 V192" className={`${V.pf.si4} sm`} />
                    <path d="M899 328 V336" className={`${V.pf.fo4} sm`} />
                    <path d="M935 178 V192" className={`${V.pf.si5} sm`} />
                    <path d="M935 328 V336" className={`${V.pf.fo5} sm`} />
                    <path d="M971 178 V192" className={`${V.pf.si6} sm`} />
                    <path d="M971 328 V336" className={`${V.pf.fo6} sm`} />
                    <path d="M791 336 H1020 V255 H1060" className={V.pf.fil} />
                    <path d="M1150 255 H1190" className={V.pf.cwin} />
                    <path d="M1340 255 H1356" className={V.pf.hin} />
                    <path d="M1356 215 V295" className={V.pf.hman} />
                    <path d="M1356 215 H1374" className={`${V.pf.h1} sm`} />
                    <path d="M1396 215 H1414" className={`${V.pf.h1} sm`} />
                    <path d="M1356 255 H1374" className={`${V.pf.h2} sm`} />
                    <path d="M1396 255 H1414" className={`${V.pf.h2} sm`} />
                    <path d="M1356 295 H1374" className={`${V.pf.h3} sm`} />
                    <path d="M1396 295 H1414" className={`${V.pf.h3} sm`} />
                    <path d="M1414 215 V295" className={V.pf.hout} />
                    <path d="M1414 255 H1486" className={V.pf.out} />
                    <path d="M568 330 V342" className={`${V.pf.sl} sm`} />
                    <path d="M622 330 V342" className={`${V.pf.sl} sm`} />
                    <path d="M676 330 V342" className={`${V.pf.sl} sm`} />
                    <path d="M568 342 H682 V420" className={`${V.pf.sl} sm`} />
                    <path d="M944 336 V420" className={`${V.pf.bw} sm`} />
                    <path d="M790 470 H742 V530 H245 V262" className={`${V.pf.rc} sm`} />
                    <path d="M58 255 H130" className={`${V.pf.raw} dt`} />
                    <path d="M220 255 H270" className={`${V.pf.raw} dt`} />
                    <path d="M350 255 H390" className={`${V.pf.mix} dt`} />
                    <path d="M500 255 H544" className={`${V.pf.mix} dt`} />
                    <path d="M698 255 H735 V178 H971" className={`${V.pf.set} dt`} />
                    <path d="M791 336 H1020 V255 H1060" className={`${V.pf.fil} dt`} />
                    <path d="M1150 255 H1190" className={`${V.pf.cwin} dt`} />
                    <path d="M1340 255 H1356" className={`${V.pf.hin} dt`} />
                    <path d="M1356 215 V295" className={`${V.pf.hman} dt`} />
                    <path d="M1414 215 V295" className={`${V.pf.hout} dt`} />
                    <path d="M1414 255 H1486" className={`${V.pf.out} dt`} />
                    <rect x="62" y="246.5" width="4" height="17" rx="1" className="cw-fln" />
                    <rect x="128" y="246.5" width="4" height="17" rx="1" className="cw-fln" />
                    <rect x="218" y="246.5" width="4" height="17" rx="1" className="cw-fln" />
                    <rect x="268" y="246.5" width="4" height="17" rx="1" className="cw-fln" />
                    <rect x="348" y="246.5" width="4" height="17" rx="1" className="cw-fln" />
                    <rect x="388" y="246.5" width="4" height="17" rx="1" className="cw-fln" />
                    <rect x="498" y="246.5" width="4" height="17" rx="1" className="cw-fln" />
                    <rect x="542" y="246.5" width="4" height="17" rx="1" className="cw-fln" />
                    <rect x="696" y="246.5" width="4" height="17" rx="1" className="cw-fln" />
                    <rect x="1058" y="246.5" width="4" height="17" rx="1" className="cw-fln" />
                    <rect x="1148" y="246.5" width="4" height="17" rx="1" className="cw-fln" />
                    <rect x="1188" y="246.5" width="4" height="17" rx="1" className="cw-fln" />
                    <rect x="1338" y="246.5" width="4" height="17" rx="1" className="cw-fln" />
                    <path d="M1484 247 L1498 255 L1484 263 Z" className={`cw-arrowhead ${V.po.out}`} />
                  </g>
                  <g className={`${V.dm.intake} cw-u`}>
                    <g className={`cw-an ${V.an.intake}`}>
                      <rect x="130" y="190" width="90" height="140" rx="10" className="cw-wall" />
                      <rect x="133" y="193" width="84" height="134" rx="7" className="cw-inner" />
                      <clipPath id="cw-c-in">
                        <rect x="133" y="193" width="84" height="134" rx="6" />
                      </clipPath>
                      <g clipPath="url(#cw-c-in)">
                        <rect x="133" y="238" width="84" height="89" fill="#CDB993" />
                        <rect x="133" y="238" width="84" height="10" fill="#D9C8A6" />
                        <path className="cw-wv" d="M113 238 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0" fill="none" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="1.5" strokeLinecap="round" style={{ "--p": "10px" } as CSSProperties} />
                      </g>
                      <circle cx="151" cy="246" r="1.4" fill="#8A7650" className="cw-deb" style={{ animationDelay: "0s" }} />
                      <circle cx="151" cy="246" r="1.4" fill="#8A7650" className="cw-deb" style={{ animationDelay: "1.2s" }} />
                      <circle cx="151" cy="246" r="1.4" fill="#8A7650" className="cw-deb" style={{ animationDelay: "2.3s" }} />
                    </g>
                    <g className={V.pc.SCR}>
                      <line className="scr" x1="147" y1="198" x2="147" y2="322" />
                      <line className="scr" x1="151" y1="198" x2="151" y2="322" />
                      <line className="scr" x1="155" y1="198" x2="155" y2="322" />
                    </g>
                    <line x1="150" y1="186" x2="150" y2="262" className="cw-suc" />
                    <rect x="146" y="260" width="8" height="5" rx="1.5" className="cw-suc2" />
                    <line x1="175" y1="186" x2="175" y2="262" className="cw-suc" />
                    <rect x="171" y="260" width="8" height="5" rx="1.5" className="cw-suc2" />
                    <line x1="200" y1="186" x2="200" y2="262" className="cw-suc" />
                    <rect x="196" y="260" width="8" height="5" rx="1.5" className="cw-suc2" />
                    <g className={V.pc.P101}>
                      <rect className="pn" x="153" y="159" width="7" height="8" rx="1.5" />
                      <rect className="pbase" x="141" y="182" width="18" height="4" rx="1.5" />
                      <circle className="pb" cx="150" cy="174" r="10.5" />
                      <g className="bl" style={{ transformOrigin: "150px 174px" }}>
                        <path d="M150 174 C152 171 151 168 149 167 M150 174 C146.4 174 144 176.2 144.4 178.3 M150 174 C151.6 177 155 177.6 156.6 176.7" />
                      </g>
                      <circle className="hub" cx="150" cy="174" r="2.2" />
                    </g>
                    <g className={V.pc.P102}>
                      <rect className="pn" x="178" y="159" width="7" height="8" rx="1.5" />
                      <rect className="pbase" x="166" y="182" width="18" height="4" rx="1.5" />
                      <circle className="pb" cx="175" cy="174" r="10.5" />
                      <g className="bl" style={{ transformOrigin: "175px 174px" }}>
                        <path d="M175 174 C177 171 176 168 174 167 M175 174 C171.4 174 169 176.2 169.4 178.3 M175 174 C176.6 177 180 177.6 181.6 176.7" />
                      </g>
                      <circle className="hub" cx="175" cy="174" r="2.2" />
                    </g>
                    <g className={V.pc.P103}>
                      <rect className="pn" x="203" y="159" width="7" height="8" rx="1.5" />
                      <rect className="pbase" x="191" y="182" width="18" height="4" rx="1.5" />
                      <circle className="pb" cx="200" cy="174" r="10.5" />
                      <g className="bl" style={{ transformOrigin: "200px 174px" }}>
                        <path d="M200 174 C202 171 201 168 199 167 M200 174 C196.4 174 194 176.2 194.4 178.3 M200 174 C201.6 177 205 177.6 206.6 176.7" />
                      </g>
                      <circle className="hub" cx="200" cy="174" r="2.2" />
                    </g>
                    <rect x="130" y="351" width="8" height="8" rx="2" fill={V.uf.intake} />
                    <text x="144" y="360" className="cw-un">
                      Intake
                    </text>
                    <text x="130" y="380" className="cw-uv" fill={V.uc.intake}>
                      {V.uv.intake}
                    </text>
                    <g className={`cw-z ${V.zv.intake}`}>
                      <text x="150" y="151" textAnchor="middle" className="cw-zt" style={{ fontSize: "6.5px" }}>
                        P-101
                      </text>
                      <text x="175" y="151" textAnchor="middle" className="cw-zt" style={{ fontSize: "6.5px" }}>
                        P-102
                      </text>
                      <text x="200" y="151" textAnchor="middle" className="cw-zt" style={{ fontSize: "6.5px" }}>
                        P-103
                      </text>
                      <text x="150" y="144" textAnchor="middle" className="cw-zt" style={{ fontSize: "6px" }}>
                        {V.zt.P101}
                      </text>
                      <text x="175" y="144" textAnchor="middle" className="cw-zt" style={{ fontSize: "6px" }}>
                        {V.zt.P102}
                      </text>
                      <text x="200" y="144" textAnchor="middle" className="cw-zt" style={{ fontSize: "6px" }}>
                        {V.zt.P103}
                      </text>
                      <text x="160" y="300" textAnchor="start" className="cw-zt" style={{ fontSize: "6.5px" }}>
                        SCR-101
                      </text>
                      <text x="160" y="309" textAnchor="start" className="cw-zt" style={{ fontSize: "6px" }}>
                        {V.zt.SCR}
                      </text>
                    </g>
                  </g>
                  <g className={`${V.dm.coag} cw-u`}>
                    <g className={`cw-an ${V.an.intake}`}>
                      <rect x="270" y="190" width="80" height="140" rx="10" className="cw-wall" />
                      <rect x="273" y="193" width="74" height="134" rx="7" className="cw-inner" />
                      <clipPath id="cw-c-cg">
                        <rect x="273" y="193" width="74" height="134" rx="6" />
                      </clipPath>
                      <g clipPath="url(#cw-c-cg)">
                        <rect x="273" y="216" width="74" height="111" fill="#CBBB98" />
                        <rect x="273" y="216" width="74" height="10" fill="#D7C9AA" />
                        <path className="cw-wv" d="M253 216 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0" fill="none" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="1.5" strokeLinecap="round" style={{ "--p": "10px" } as CSSProperties} />
                      </g>
                    </g>
                    <g className={V.pc.MX201}>
                      <rect className="mot" x="286" y="164" width="20" height="18" rx="3" />
                      <line className="sh" x1="296" y1="182" x2="296" y2="300" />
                      <g className="sw">
                        <ellipse cx="296" cy="300" rx="20" ry="5.5" fill="none" stroke="#FFFFFF" strokeOpacity=".75" strokeWidth="1.3" strokeDasharray="7 9" />
                        <ellipse cx="296" cy="276" rx="15" ry="4" fill="none" stroke="#FFFFFF" strokeOpacity=".6" strokeWidth="1.2" strokeDasharray="5 8" />
                        <ellipse cx="296" cy="252" rx="11" ry="3" fill="none" stroke="#FFFFFF" strokeOpacity=".45" strokeWidth="1.1" strokeDasharray="4 7" />
                      </g>
                      <g className="mxb" style={{ transformOrigin: "296px 300px" }}>
                        <line x1="282" y1="300" x2="310" y2="300" strokeWidth="3.5" strokeLinecap="round" />
                      </g>
                    </g>
                    <rect x="300" y="62" width="60" height="78" rx="10" className="cw-wall" />
                    <rect x="304" y="122" width="52" height="15" rx="4" fill="#F7CDD7" />
                    <clipPath id="cw-c-alum"><rect x="304" y="66" width="52" height="70" rx="6" /></clipPath>
                    <g clipPath="url(#cw-c-alum)"><path className="cw-wv" d="M288 122 q 2.0 -1.2 4.0 0 t 4.0 0 q 2.0 -1.2 4.0 0 t 4.0 0 q 2.0 -1.2 4.0 0 t 4.0 0 q 2.0 -1.2 4.0 0 t 4.0 0 q 2.0 -1.2 4.0 0 t 4.0 0 q 2.0 -1.2 4.0 0 t 4.0 0 q 2.0 -1.2 4.0 0 t 4.0 0 q 2.0 -1.2 4.0 0 t 4.0 0 q 2.0 -1.2 4.0 0 t 4.0 0 q 2.0 -1.2 4.0 0 t 4.0 0 q 2.0 -1.2 4.0 0 t 4.0 0" fill="none" stroke="#E5395C" strokeOpacity="0.8" strokeWidth="1.3" strokeLinecap="round" style={{ "--p": "8px" } as CSSProperties} /></g>
                    <rect x="300" y="62" width="60" height="78" rx="10" fill="none" stroke="#C9CDD3" strokeWidth="2" />
                    <text x="368" y="88" className="cw-un">
                      Alum
                    </text>
                    <text x="368" y="105" className="cw-uv" fill="#B81E45">
                      6.1 days
                    </text>
                    <path d="M336 140 V190" className="cw-chp" />
                    <path d="M336 140 V190" className={`cw-ch ${V.an.alum}`} stroke="#E5395C" />
                    <g className={V.pc.DP201}>
                      <rect className="pbase" x="327" y="173" width="18" height="4" rx="1.5" />
                      <circle className="pb" cx="336" cy="165" r="10.5" />
                      <g className="bl" style={{ transformOrigin: "336px 165px" }}>
                        <path d="M336 165 C338 162 337 159 335 158 M336 165 C332.4 165 330 167.2 330.4 169.3 M336 165 C337.6 168 341 168.6 342.6 167.7" />
                      </g>
                      <circle className="hub" cx="336" cy="165" r="2.2" />
                    </g>
                    <g className={`cw-an ${V.an.alum}`}>
                      <path d="M336 186 q 2.4 3.6 0 5.2 q -2.4 -1.6 0 -5.2 Z" fill="#E5395C" className="cw-dr" style={{ animationDelay: "0s" }} />
                      <path d="M336 186 q 2.4 3.6 0 5.2 q -2.4 -1.6 0 -5.2 Z" fill="#E5395C" className="cw-dr" style={{ animationDelay: "0.45s" }} />
                      <path d="M336 186 q 2.4 3.6 0 5.2 q -2.4 -1.6 0 -5.2 Z" fill="#E5395C" className="cw-dr" style={{ animationDelay: "0.9s" }} />
                    </g>
                    <rect x="270" y="351" width="8" height="8" rx="2" fill={V.uf.coag} />
                    <text x="284" y="360" className="cw-un">
                      Rapid mix
                    </text>
                    <text x="270" y="380" className="cw-uv" fill={V.uc.coag}>
                      {V.uv.coag}
                    </text>
                    <g className={`cw-z ${V.zv.coag}`}>
                      <text x="322" y="160" textAnchor="end" className="cw-zt" style={{ fontSize: "6.5px" }}>
                        DP-201
                      </text>
                      <text x="322" y="168" textAnchor="end" className="cw-zt" style={{ fontSize: "6px" }}>
                        {V.zt.DP201}
                      </text>
                      <text x="312" y="176" textAnchor="start" className="cw-zt" style={{ fontSize: "6.5px" }}>
                        MX-201
                      </text>
                      <text x="312" y="184" textAnchor="start" className="cw-zt" style={{ fontSize: "6px" }}>
                        {V.zt.MX201}
                      </text>
                    </g>
                  </g>
                  <g className={`${V.dm.settle} cw-u`}>
                    <g className={`cw-an ${V.an.intake}`}>
                      <rect x="390" y="190" width="110" height="140" rx="10" className="cw-wall" />
                      <rect x="393" y="193" width="104" height="134" rx="7" className="cw-inner" />
                      <clipPath id="cw-c-fl">
                        <rect x="393" y="193" width="104" height="134" rx="6" />
                      </clipPath>
                      <g clipPath="url(#cw-c-fl)">
                        <rect x="393" y="216" width="104" height="111" fill="#D2C8AC" />
                        <rect x="393" y="216" width="104" height="10" fill="#DDD5BD" />
                        <path className="cw-wv" d="M373 216 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0" fill="none" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="1.5" strokeLinecap="round" style={{ "--p": "10px" } as CSSProperties} />
                      </g>
                    </g>
                    <line x1="431.5" y1="228" x2="431.5" y2="327" stroke="#C9CDD3" strokeWidth="2.5" />
                    <line x1="458.5" y1="228" x2="458.5" y2="327" stroke="#C9CDD3" strokeWidth="2.5" />
                    <g className={V.pc.FM1}>
                      <g className="fp" style={{ transformOrigin: "418px 268px" }}>
                        <circle cx="433.0" cy="268.0" r="0.9" fill="#8E7A55" fillOpacity=".75" />
                        <circle cx="422.1" cy="279.3" r="0.9" fill="#8E7A55" fillOpacity=".75" />
                        <circle cx="405.7" cy="278.3" r="0.9" fill="#8E7A55" fillOpacity=".75" />
                        <circle cx="407.4" cy="260.5" r="0.9" fill="#8E7A55" fillOpacity=".75" />
                        <circle cx="423.3" cy="253.4" r="0.9" fill="#8E7A55" fillOpacity=".75" />
                      </g>
                      <g className="pad" style={{ transformOrigin: "418px 268px" }}>
                        <circle cx="418" cy="268" r="10" fill="none" strokeWidth="1.6" />
                        <path d="M408 268 H428 M418 258 V278 M411 261 L425 275 M425 261 L411 275" strokeWidth="1.3" />
                      </g>
                    </g>
                    <g className={V.pc.FM2}>
                      <g className="fp" style={{ transformOrigin: "445px 268px" }}>
                        <circle cx="460.0" cy="268.0" r="1.35" fill="#8E7A55" fillOpacity=".75" />
                        <circle cx="449.1" cy="279.3" r="1.35" fill="#8E7A55" fillOpacity=".75" />
                        <circle cx="432.7" cy="278.3" r="1.35" fill="#8E7A55" fillOpacity=".75" />
                        <circle cx="434.4" cy="260.5" r="1.35" fill="#8E7A55" fillOpacity=".75" />
                        <circle cx="450.3" cy="253.4" r="1.35" fill="#8E7A55" fillOpacity=".75" />
                      </g>
                      <g className="pad" style={{ transformOrigin: "445px 268px" }}>
                        <circle cx="445" cy="268" r="10" fill="none" strokeWidth="1.6" />
                        <path d="M435 268 H455 M445 258 V278 M438 261 L452 275 M452 261 L438 275" strokeWidth="1.3" />
                      </g>
                    </g>
                    <g className={V.pc.FM3}>
                      <g className="fp" style={{ transformOrigin: "472px 268px" }}>
                        <circle cx="487.0" cy="268.0" r="1.9" fill="#8E7A55" fillOpacity=".75" />
                        <circle cx="476.1" cy="279.3" r="1.9" fill="#8E7A55" fillOpacity=".75" />
                        <circle cx="459.7" cy="278.3" r="1.9" fill="#8E7A55" fillOpacity=".75" />
                        <circle cx="461.4" cy="260.5" r="1.9" fill="#8E7A55" fillOpacity=".75" />
                        <circle cx="477.3" cy="253.4" r="1.9" fill="#8E7A55" fillOpacity=".75" />
                      </g>
                      <g className="pad" style={{ transformOrigin: "472px 268px" }}>
                        <circle cx="472" cy="268" r="10" fill="none" strokeWidth="1.6" />
                        <path d="M462 268 H482 M472 258 V278 M465 261 L479 275 M479 261 L465 275" strokeWidth="1.3" />
                      </g>
                    </g>
                    <line x1="390" y1="206" x2="500" y2="206" stroke="#B5BAC2" strokeWidth="2" />
                    <text x="390" y="360" className="cw-un">
                      Flocculation
                    </text>
                    <text x="390" y="380" className="cw-uv" fill={V.uc.flocc}>
                      {V.uv.flocc}
                    </text>
                    <g className={V.pc.CL1}>
                      <path d="M544 190 H592 V290 L568 330 L544 290 Z" className="cw-wallp" strokeLinejoin="round" />
                      <clipPath id="cw-c-cl0">
                        <path d="M547 194 H589 V289 L568 326 L547 289 Z" />
                      </clipPath>
                      <g clipPath="url(#cw-c-cl0)">
                        <rect className="cw-clw" x="544" y="206" width="48" height="130" />
                        <rect className="cw-clm" x="544" y="262" width="48" height="30" />
                        <path className="cw-cld" d="M544 296 H592 V340 H544 Z" />
                        <path className="cw-wv" d="M528 206 q 2.0 -1.4 4.0 0 t 4.0 0 q 2.0 -1.4 4.0 0 t 4.0 0 q 2.0 -1.4 4.0 0 t 4.0 0 q 2.0 -1.4 4.0 0 t 4.0 0 q 2.0 -1.4 4.0 0 t 4.0 0 q 2.0 -1.4 4.0 0 t 4.0 0 q 2.0 -1.4 4.0 0 t 4.0 0 q 2.0 -1.4 4.0 0 t 4.0 0 q 2.0 -1.4 4.0 0 t 4.0 0 q 2.0 -1.4 4.0 0 t 4.0 0 q 2.0 -1.4 4.0 0 t 4.0 0" fill="none" stroke="#FFFFFF" strokeOpacity="0.8" strokeWidth="1.3" strokeLinecap="round" style={{ "--p": "8px" } as CSSProperties} />
                        <line className="cw-lam" x1="552" y1="278" x2="561" y2="230" strokeWidth="1.4" />
                        <line className="cw-lam" x1="561" y1="278" x2="570" y2="230" strokeWidth="1.4" />
                        <line className="cw-lam" x1="570" y1="278" x2="579" y2="230" strokeWidth="1.4" />
                        <line className="cw-lam" x1="579" y1="278" x2="588" y2="230" strokeWidth="1.4" />
                        <g className={`cw-an ${V.an.clar}`}>
                          <circle cx="554" cy="232" r="1.3" fill="#8E7A55" className="cw-set" style={{ animationDelay: "0s" }} />
                          <circle cx="564" cy="232" r="1.3" fill="#8E7A55" className="cw-set" style={{ animationDelay: "1.1s" }} />
                          <circle cx="574" cy="232" r="1.3" fill="#8E7A55" className="cw-set" style={{ animationDelay: "0.5s" }} />
                          <circle cx="582" cy="232" r="1.3" fill="#8E7A55" className="cw-set" style={{ animationDelay: "1.7s" }} />
                          <circle cx="559" cy="232" r="1.3" fill="#8E7A55" className="cw-set" style={{ animationDelay: "2.2s" }} />
                          <circle cx="570" cy="232" r="1.3" fill="#8E7A55" className="cw-set" style={{ animationDelay: "2.8s" }} />
                        </g>
                      </g>
                      <path d="M544 190 H592 V290 L568 330 L544 290 Z" fill="none" className="cfr" strokeWidth="2" strokeLinejoin="round" />
                      <rect x="548" y="200" width="40" height="4" rx="1.5" fill="#C9CDD3" />
                    </g>
                    <g className={V.pc.CL2}>
                      <path d="M598 190 H646 V290 L622 330 L598 290 Z" className="cw-wallp" strokeLinejoin="round" />
                      <clipPath id="cw-c-cl1">
                        <path d="M601 194 H643 V289 L622 326 L601 289 Z" />
                      </clipPath>
                      <g clipPath="url(#cw-c-cl1)">
                        <rect className="cw-clw" x="598" y="206" width="48" height="130" />
                        <rect className="cw-clm" x="598" y="262" width="48" height="30" />
                        <path className="cw-cld" d="M598 296 H646 V340 H598 Z" />
                        <path className="cw-wv" d="M582 206 q 2.0 -1.4 4.0 0 t 4.0 0 q 2.0 -1.4 4.0 0 t 4.0 0 q 2.0 -1.4 4.0 0 t 4.0 0 q 2.0 -1.4 4.0 0 t 4.0 0 q 2.0 -1.4 4.0 0 t 4.0 0 q 2.0 -1.4 4.0 0 t 4.0 0 q 2.0 -1.4 4.0 0 t 4.0 0 q 2.0 -1.4 4.0 0 t 4.0 0 q 2.0 -1.4 4.0 0 t 4.0 0 q 2.0 -1.4 4.0 0 t 4.0 0 q 2.0 -1.4 4.0 0 t 4.0 0" fill="none" stroke="#FFFFFF" strokeOpacity="0.8" strokeWidth="1.3" strokeLinecap="round" style={{ "--p": "8px" } as CSSProperties} />
                        <line className="cw-lam" x1="606" y1="278" x2="615" y2="230" strokeWidth="1.4" />
                        <line className="cw-lam" x1="615" y1="278" x2="624" y2="230" strokeWidth="1.4" />
                        <line className="cw-lam" x1="624" y1="278" x2="633" y2="230" strokeWidth="1.4" />
                        <line className="cw-lam" x1="633" y1="278" x2="642" y2="230" strokeWidth="1.4" />
                        <g className={`cw-an ${V.an.clar}`}>
                          <circle cx="608" cy="232" r="1.3" fill="#8E7A55" className="cw-set" style={{ animationDelay: "0s" }} />
                          <circle cx="618" cy="232" r="1.3" fill="#8E7A55" className="cw-set" style={{ animationDelay: "1.1s" }} />
                          <circle cx="628" cy="232" r="1.3" fill="#8E7A55" className="cw-set" style={{ animationDelay: "0.5s" }} />
                          <circle cx="636" cy="232" r="1.3" fill="#8E7A55" className="cw-set" style={{ animationDelay: "1.7s" }} />
                          <circle cx="613" cy="232" r="1.3" fill="#8E7A55" className="cw-set" style={{ animationDelay: "2.2s" }} />
                          <circle cx="624" cy="232" r="1.3" fill="#8E7A55" className="cw-set" style={{ animationDelay: "2.8s" }} />
                        </g>
                      </g>
                      <path d="M598 190 H646 V290 L622 330 L598 290 Z" fill="none" className="cfr" strokeWidth="2" strokeLinejoin="round" />
                      <rect x="602" y="200" width="40" height="4" rx="1.5" fill="#C9CDD3" />
                    </g>
                    <g className={V.pc.CL3}>
                      <path d="M652 190 H700 V290 L676 330 L652 290 Z" className="cw-wallp" strokeLinejoin="round" />
                      <clipPath id="cw-c-cl2">
                        <path d="M655 194 H697 V289 L676 326 L655 289 Z" />
                      </clipPath>
                      <g clipPath="url(#cw-c-cl2)">
                        <rect className="cw-clw" x="652" y="206" width="48" height="130" />
                        <rect className="cw-clm" x="652" y="262" width="48" height="30" />
                        <path className="cw-cld" d="M652 296 H700 V340 H652 Z" />
                        <path className="cw-wv" d="M636 206 q 2.0 -1.4 4.0 0 t 4.0 0 q 2.0 -1.4 4.0 0 t 4.0 0 q 2.0 -1.4 4.0 0 t 4.0 0 q 2.0 -1.4 4.0 0 t 4.0 0 q 2.0 -1.4 4.0 0 t 4.0 0 q 2.0 -1.4 4.0 0 t 4.0 0 q 2.0 -1.4 4.0 0 t 4.0 0 q 2.0 -1.4 4.0 0 t 4.0 0 q 2.0 -1.4 4.0 0 t 4.0 0 q 2.0 -1.4 4.0 0 t 4.0 0 q 2.0 -1.4 4.0 0 t 4.0 0" fill="none" stroke="#FFFFFF" strokeOpacity="0.8" strokeWidth="1.3" strokeLinecap="round" style={{ "--p": "8px" } as CSSProperties} />
                        <line className="cw-lam" x1="660" y1="278" x2="669" y2="230" strokeWidth="1.4" />
                        <line className="cw-lam" x1="669" y1="278" x2="678" y2="230" strokeWidth="1.4" />
                        <line className="cw-lam" x1="678" y1="278" x2="687" y2="230" strokeWidth="1.4" />
                        <line className="cw-lam" x1="687" y1="278" x2="696" y2="230" strokeWidth="1.4" />
                        <g className={`cw-an ${V.an.clar}`}>
                          <circle cx="662" cy="232" r="1.3" fill="#8E7A55" className="cw-set" style={{ animationDelay: "0s" }} />
                          <circle cx="672" cy="232" r="1.3" fill="#8E7A55" className="cw-set" style={{ animationDelay: "1.1s" }} />
                          <circle cx="682" cy="232" r="1.3" fill="#8E7A55" className="cw-set" style={{ animationDelay: "0.5s" }} />
                          <circle cx="690" cy="232" r="1.3" fill="#8E7A55" className="cw-set" style={{ animationDelay: "1.7s" }} />
                          <circle cx="667" cy="232" r="1.3" fill="#8E7A55" className="cw-set" style={{ animationDelay: "2.2s" }} />
                          <circle cx="678" cy="232" r="1.3" fill="#8E7A55" className="cw-set" style={{ animationDelay: "2.8s" }} />
                        </g>
                      </g>
                      <path d="M652 190 H700 V290 L676 330 L652 290 Z" fill="none" className="cfr" strokeWidth="2" strokeLinejoin="round" />
                      <rect x="656" y="200" width="40" height="4" rx="1.5" fill="#C9CDD3" />
                    </g>
                    <text x="544" y="360" className="cw-un">
                      Clarifiers
                    </text>
                    <text x="544" y="380" className="cw-uv" fill={V.uc.clar}>
                      {V.uv.clar}
                    </text>
                    <path d="M550 420 H694 L679 492 H565 Z" className="cw-wallp" strokeLinejoin="round" />
                    <path d="M553 433 H691 L679 489 H565 Z" fill="#D7C39C" />
                    <path className="cw-wv s" d="M532 433 q 3.0 -1.2 6.0 0 t 6.0 0 q 3.0 -1.2 6.0 0 t 6.0 0 q 3.0 -1.2 6.0 0 t 6.0 0 q 3.0 -1.2 6.0 0 t 6.0 0 q 3.0 -1.2 6.0 0 t 6.0 0 q 3.0 -1.2 6.0 0 t 6.0 0 q 3.0 -1.2 6.0 0 t 6.0 0 q 3.0 -1.2 6.0 0 t 6.0 0 q 3.0 -1.2 6.0 0 t 6.0 0 q 3.0 -1.2 6.0 0 t 6.0 0 q 3.0 -1.2 6.0 0 t 6.0 0 q 3.0 -1.2 6.0 0 t 6.0 0 q 3.0 -1.2 6.0 0 t 6.0 0 q 3.0 -1.2 6.0 0 t 6.0 0 q 3.0 -1.2 6.0 0 t 6.0 0 q 3.0 -1.2 6.0 0 t 6.0 0" fill="none" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="1.2" strokeLinecap="round" style={{ "--p": "12px" } as CSSProperties} />
                    <path d="M550 420 H694 L679 492 H565 Z" fill="none" stroke="#C9CDD3" strokeWidth="2" strokeLinejoin="round" />
                    <text x="550" y="512" className="cw-uv" fill="#4A4A4A">
                      Sludge lagoon 2 · 82%
                    </text>
                    <g className={V.pc.SP}>
                      <rect className="pbase" x="673" y="400" width="18" height="4" rx="1.5" />
                      <circle className="pb" cx="682" cy="392" r="10.5" />
                      <g className="bl" style={{ transformOrigin: "682px 392px" }}>
                        <path d="M682 392 C684 389 683 386 681 385 M682 392 C678.4 392 676 394.2 676.4 396.3 M682 392 C683.6 395 687 395.6 688.6 394.7" />
                      </g>
                      <circle className="hub" cx="682" cy="392" r="2.2" />
                    </g>
                    <g className={`cw-z ${V.zv.settle}`}>
                      <text x="418" y="247" textAnchor="middle" className="cw-zt" style={{ fontSize: "5.2px" }}>
                        FM-301
                      </text>
                      <text x="418" y="293" textAnchor="middle" className="cw-zt" style={{ fontSize: "5.2px" }}>
                        {V.zt.FM1}
                      </text>
                      <text x="445" y="247" textAnchor="middle" className="cw-zt" style={{ fontSize: "5.2px" }}>
                        FM-302
                      </text>
                      <text x="445" y="293" textAnchor="middle" className="cw-zt" style={{ fontSize: "5.2px" }}>
                        {V.zt.FM2}
                      </text>
                      <text x="472" y="247" textAnchor="middle" className="cw-zt" style={{ fontSize: "5.2px" }}>
                        FM-303
                      </text>
                      <text x="472" y="293" textAnchor="middle" className="cw-zt" style={{ fontSize: "5.2px" }}>
                        {V.zt.FM3}
                      </text>
                      <text x="568" y="218" textAnchor="middle" className="cw-zt" style={{ fontSize: "6.5px" }}>
                        CL-1
                      </text>
                      <text x="568" y="226" textAnchor="middle" className="cw-zt" style={{ fontSize: "6px" }}>
                        {V.zt.CL1}
                      </text>
                      <text x="622" y="218" textAnchor="middle" className="cw-zt" style={{ fontSize: "6.5px" }}>
                        CL-2
                      </text>
                      <text x="622" y="226" textAnchor="middle" className="cw-zt" style={{ fontSize: "6px" }}>
                        {V.zt.CL2}
                      </text>
                      <text x="676" y="218" textAnchor="middle" className="cw-zt" style={{ fontSize: "6.5px" }}>
                        CL-3
                      </text>
                      <text x="676" y="226" textAnchor="middle" className="cw-zt" style={{ fontSize: "6px" }}>
                        {V.zt.CL3}
                      </text>
                      <text x="698" y="390" textAnchor="start" className="cw-zt" style={{ fontSize: "6.5px" }}>
                        SP-301
                      </text>
                      <text x="698" y="398" textAnchor="start" className="cw-zt" style={{ fontSize: "6px" }}>
                        {V.zt.SP}
                      </text>
                    </g>
                  </g>
                  <g className={`${V.dm.filt} cw-u`}>
                    <g className={`cw-an ${V.an.filt}`}>
                      <rect x="768" y="186" width="226" height="148" rx="8" fill="#EEF0F3" />
                      <g className={V.fc.F1}>
                        <rect className="fr" x="776" y="190" width="30" height="140" rx="4" fill="#FFFFFF" />
                        <clipPath id="cw-c-f0">
                          <rect x="779" y="193" width="24" height="134" rx="2" />
                        </clipPath>
                        <g clipPath="url(#cw-c-f0)">
                          <g className="fwg">
                            <rect className="fw" x="779" y="204" width="24" height="60" />
                            <path className="cw-wv f" d="M767 204 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0" fill="none" stroke="#FFFFFF" strokeOpacity="0.85" strokeWidth="1.2" strokeLinecap="round" style={{ "--p": "6px" } as CSSProperties} />
                          </g>
                          <rect x="779" y="260" width="24" height="40" fill="url(#cw-sand)" />
                          <rect x="779" y="300" width="24" height="22" fill="url(#cw-grav)" />
                          <rect x="779" y="322" width="24" height="5" fill="#B9BEC6" />
                          <circle className="dr" cx="784" cy="262" r="1.1" fill="#4F8FE6" style={{ animationDelay: "0s" }} />
                          <circle className="dr" cx="792" cy="262" r="1.1" fill="#4F8FE6" style={{ animationDelay: "0.6s" }} />
                          <circle className="dr" cx="798" cy="262" r="1.1" fill="#4F8FE6" style={{ animationDelay: "1.2s" }} />
                          <circle className="dr" cx="788" cy="262" r="1.1" fill="#4F8FE6" style={{ animationDelay: "1.6s" }} />
                          <rect className="fh" x="779" y="193" width="24" height="134" fill="url(#cw-hatch)" />
                          <g className="fb">
                            <circle cx="785" cy="254" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "0s" }} />
                            <circle cx="793" cy="250" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "0.35s" }} />
                            <circle cx="789" cy="246" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "0.7s" }} />
                            <circle cx="797" cy="256" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "1.05s" }} />
                            <circle cx="782" cy="252" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "0.5s" }} />
                            <circle cx="800" cy="248" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "0.9s" }} />
                          </g>
                        </g>
                        <rect className="fr2" x="776" y="190" width="30" height="140" rx="4" fill="none" />
                        <text x="791" y="216" textAnchor="middle" className="cw-fl">
                          F1
                        </text>
                      </g>
                      <g className={V.fc.F2}>
                        <rect className="fr" x="812" y="190" width="30" height="140" rx="4" fill="#FFFFFF" />
                        <clipPath id="cw-c-f1">
                          <rect x="815" y="193" width="24" height="134" rx="2" />
                        </clipPath>
                        <g clipPath="url(#cw-c-f1)">
                          <g className="fwg">
                            <rect className="fw" x="815" y="204" width="24" height="60" />
                            <path className="cw-wv f" d="M803 204 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0" fill="none" stroke="#FFFFFF" strokeOpacity="0.85" strokeWidth="1.2" strokeLinecap="round" style={{ "--p": "6px" } as CSSProperties} />
                          </g>
                          <rect x="815" y="260" width="24" height="40" fill="url(#cw-sand)" />
                          <rect x="815" y="300" width="24" height="22" fill="url(#cw-grav)" />
                          <rect x="815" y="322" width="24" height="5" fill="#B9BEC6" />
                          <circle className="dr" cx="820" cy="262" r="1.1" fill="#4F8FE6" style={{ animationDelay: "0s" }} />
                          <circle className="dr" cx="828" cy="262" r="1.1" fill="#4F8FE6" style={{ animationDelay: "0.6s" }} />
                          <circle className="dr" cx="834" cy="262" r="1.1" fill="#4F8FE6" style={{ animationDelay: "1.2s" }} />
                          <circle className="dr" cx="824" cy="262" r="1.1" fill="#4F8FE6" style={{ animationDelay: "1.6s" }} />
                          <rect className="fh" x="815" y="193" width="24" height="134" fill="url(#cw-hatch)" />
                          <g className="fb">
                            <circle cx="821" cy="254" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "0s" }} />
                            <circle cx="829" cy="250" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "0.35s" }} />
                            <circle cx="825" cy="246" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "0.7s" }} />
                            <circle cx="833" cy="256" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "1.05s" }} />
                            <circle cx="818" cy="252" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "0.5s" }} />
                            <circle cx="836" cy="248" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "0.9s" }} />
                          </g>
                        </g>
                        <rect className="fr2" x="812" y="190" width="30" height="140" rx="4" fill="none" />
                        <text x="827" y="216" textAnchor="middle" className="cw-fl">
                          F2
                        </text>
                      </g>
                      <g className={V.fc.F3}>
                        <rect className="fr" x="848" y="190" width="30" height="140" rx="4" fill="#FFFFFF" />
                        <clipPath id="cw-c-f2">
                          <rect x="851" y="193" width="24" height="134" rx="2" />
                        </clipPath>
                        <g clipPath="url(#cw-c-f2)">
                          <g className="fwg">
                            <rect className="fw" x="851" y="204" width="24" height="60" />
                            <path className="cw-wv f" d="M839 204 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0" fill="none" stroke="#FFFFFF" strokeOpacity="0.85" strokeWidth="1.2" strokeLinecap="round" style={{ "--p": "6px" } as CSSProperties} />
                          </g>
                          <rect x="851" y="260" width="24" height="40" fill="url(#cw-sand)" />
                          <rect x="851" y="300" width="24" height="22" fill="url(#cw-grav)" />
                          <rect x="851" y="322" width="24" height="5" fill="#B9BEC6" />
                          <circle className="dr" cx="856" cy="262" r="1.1" fill="#4F8FE6" style={{ animationDelay: "0s" }} />
                          <circle className="dr" cx="864" cy="262" r="1.1" fill="#4F8FE6" style={{ animationDelay: "0.6s" }} />
                          <circle className="dr" cx="870" cy="262" r="1.1" fill="#4F8FE6" style={{ animationDelay: "1.2s" }} />
                          <circle className="dr" cx="860" cy="262" r="1.1" fill="#4F8FE6" style={{ animationDelay: "1.6s" }} />
                          <rect className="fh" x="851" y="193" width="24" height="134" fill="url(#cw-hatch)" />
                          <g className="fb">
                            <circle cx="857" cy="254" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "0s" }} />
                            <circle cx="865" cy="250" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "0.35s" }} />
                            <circle cx="861" cy="246" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "0.7s" }} />
                            <circle cx="869" cy="256" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "1.05s" }} />
                            <circle cx="854" cy="252" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "0.5s" }} />
                            <circle cx="872" cy="248" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "0.9s" }} />
                          </g>
                        </g>
                        <rect className="fr2" x="848" y="190" width="30" height="140" rx="4" fill="none" />
                        <text x="863" y="216" textAnchor="middle" className="cw-fl">
                          F3
                        </text>
                      </g>
                      <g className={V.fc.F4}>
                        <rect className="fr" x="884" y="190" width="30" height="140" rx="4" fill="#FFFFFF" />
                        <clipPath id="cw-c-f3">
                          <rect x="887" y="193" width="24" height="134" rx="2" />
                        </clipPath>
                        <g clipPath="url(#cw-c-f3)">
                          <g className="fwg">
                            <rect className="fw" x="887" y="204" width="24" height="60" />
                            <path className="cw-wv f" d="M875 204 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0" fill="none" stroke="#FFFFFF" strokeOpacity="0.85" strokeWidth="1.2" strokeLinecap="round" style={{ "--p": "6px" } as CSSProperties} />
                          </g>
                          <rect x="887" y="260" width="24" height="40" fill="url(#cw-sand)" />
                          <rect x="887" y="300" width="24" height="22" fill="url(#cw-grav)" />
                          <rect x="887" y="322" width="24" height="5" fill="#B9BEC6" />
                          <circle className="dr" cx="892" cy="262" r="1.1" fill="#4F8FE6" style={{ animationDelay: "0s" }} />
                          <circle className="dr" cx="900" cy="262" r="1.1" fill="#4F8FE6" style={{ animationDelay: "0.6s" }} />
                          <circle className="dr" cx="906" cy="262" r="1.1" fill="#4F8FE6" style={{ animationDelay: "1.2s" }} />
                          <circle className="dr" cx="896" cy="262" r="1.1" fill="#4F8FE6" style={{ animationDelay: "1.6s" }} />
                          <rect className="fh" x="887" y="193" width="24" height="134" fill="url(#cw-hatch)" />
                          <g className="fb">
                            <circle cx="893" cy="254" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "0s" }} />
                            <circle cx="901" cy="250" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "0.35s" }} />
                            <circle cx="897" cy="246" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "0.7s" }} />
                            <circle cx="905" cy="256" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "1.05s" }} />
                            <circle cx="890" cy="252" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "0.5s" }} />
                            <circle cx="908" cy="248" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "0.9s" }} />
                          </g>
                        </g>
                        <rect className="fr2" x="884" y="190" width="30" height="140" rx="4" fill="none" />
                        <text x="899" y="216" textAnchor="middle" className="cw-fl">
                          F4
                        </text>
                      </g>
                      <g className={V.fc.F5}>
                        <rect className="fr" x="920" y="190" width="30" height="140" rx="4" fill="#FFFFFF" />
                        <clipPath id="cw-c-f4">
                          <rect x="923" y="193" width="24" height="134" rx="2" />
                        </clipPath>
                        <g clipPath="url(#cw-c-f4)">
                          <g className="fwg">
                            <rect className="fw" x="923" y="204" width="24" height="60" />
                            <path className="cw-wv f" d="M911 204 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0" fill="none" stroke="#FFFFFF" strokeOpacity="0.85" strokeWidth="1.2" strokeLinecap="round" style={{ "--p": "6px" } as CSSProperties} />
                          </g>
                          <rect x="923" y="260" width="24" height="40" fill="url(#cw-sand)" />
                          <rect x="923" y="300" width="24" height="22" fill="url(#cw-grav)" />
                          <rect x="923" y="322" width="24" height="5" fill="#B9BEC6" />
                          <circle className="dr" cx="928" cy="262" r="1.1" fill="#4F8FE6" style={{ animationDelay: "0s" }} />
                          <circle className="dr" cx="936" cy="262" r="1.1" fill="#4F8FE6" style={{ animationDelay: "0.6s" }} />
                          <circle className="dr" cx="942" cy="262" r="1.1" fill="#4F8FE6" style={{ animationDelay: "1.2s" }} />
                          <circle className="dr" cx="932" cy="262" r="1.1" fill="#4F8FE6" style={{ animationDelay: "1.6s" }} />
                          <rect className="fh" x="923" y="193" width="24" height="134" fill="url(#cw-hatch)" />
                          <g className="fb">
                            <circle cx="929" cy="254" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "0s" }} />
                            <circle cx="937" cy="250" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "0.35s" }} />
                            <circle cx="933" cy="246" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "0.7s" }} />
                            <circle cx="941" cy="256" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "1.05s" }} />
                            <circle cx="926" cy="252" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "0.5s" }} />
                            <circle cx="944" cy="248" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "0.9s" }} />
                          </g>
                        </g>
                        <rect className="fr2" x="920" y="190" width="30" height="140" rx="4" fill="none" />
                        <text x="935" y="216" textAnchor="middle" className="cw-fl">
                          F5
                        </text>
                      </g>
                      <g className={V.fc.F6}>
                        <rect className="fr" x="956" y="190" width="30" height="140" rx="4" fill="#FFFFFF" />
                        <clipPath id="cw-c-f5">
                          <rect x="959" y="193" width="24" height="134" rx="2" />
                        </clipPath>
                        <g clipPath="url(#cw-c-f5)">
                          <g className="fwg">
                            <rect className="fw" x="959" y="204" width="24" height="60" />
                            <path className="cw-wv f" d="M947 204 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0 q 1.5 -1.2 3.0 0 t 3.0 0" fill="none" stroke="#FFFFFF" strokeOpacity="0.85" strokeWidth="1.2" strokeLinecap="round" style={{ "--p": "6px" } as CSSProperties} />
                          </g>
                          <rect x="959" y="260" width="24" height="40" fill="url(#cw-sand)" />
                          <rect x="959" y="300" width="24" height="22" fill="url(#cw-grav)" />
                          <rect x="959" y="322" width="24" height="5" fill="#B9BEC6" />
                          <circle className="dr" cx="964" cy="262" r="1.1" fill="#4F8FE6" style={{ animationDelay: "0s" }} />
                          <circle className="dr" cx="972" cy="262" r="1.1" fill="#4F8FE6" style={{ animationDelay: "0.6s" }} />
                          <circle className="dr" cx="978" cy="262" r="1.1" fill="#4F8FE6" style={{ animationDelay: "1.2s" }} />
                          <circle className="dr" cx="968" cy="262" r="1.1" fill="#4F8FE6" style={{ animationDelay: "1.6s" }} />
                          <rect className="fh" x="959" y="193" width="24" height="134" fill="url(#cw-hatch)" />
                          <g className="fb">
                            <circle cx="965" cy="254" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "0s" }} />
                            <circle cx="973" cy="250" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "0.35s" }} />
                            <circle cx="969" cy="246" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "0.7s" }} />
                            <circle cx="977" cy="256" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "1.05s" }} />
                            <circle cx="962" cy="252" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "0.5s" }} />
                            <circle cx="980" cy="248" r="1.8" fill="#FFFFFF" className="cw-bub" style={{ animationDelay: "0.9s" }} />
                          </g>
                        </g>
                        <rect className="fr2" x="956" y="190" width="30" height="140" rx="4" fill="none" />
                        <text x="971" y="216" textAnchor="middle" className="cw-fl">
                          F6
                        </text>
                      </g>
                    </g>
                    <rect x="770" y="351" width="8" height="8" rx="2" fill={V.uf.filt} />
                    <text x="784" y="360" className="cw-un">
                      Filters
                    </text>
                    <text x="770" y="380" className="cw-uv" fill={V.uc.filt}>
                      {V.uv.filt}
                    </text>
                    <rect x="790" y="420" width="170" height="72" rx="10" className="cw-wall" />
                    <rect x="795" y="452" width="160" height="35" rx="5" fill="#EDD7BC" />
                    <path className="cw-wv s" d="M771 452 q 3.0 -1.4 6.0 0 t 6.0 0 q 3.0 -1.4 6.0 0 t 6.0 0 q 3.0 -1.4 6.0 0 t 6.0 0 q 3.0 -1.4 6.0 0 t 6.0 0 q 3.0 -1.4 6.0 0 t 6.0 0 q 3.0 -1.4 6.0 0 t 6.0 0 q 3.0 -1.4 6.0 0 t 6.0 0 q 3.0 -1.4 6.0 0 t 6.0 0 q 3.0 -1.4 6.0 0 t 6.0 0 q 3.0 -1.4 6.0 0 t 6.0 0 q 3.0 -1.4 6.0 0 t 6.0 0 q 3.0 -1.4 6.0 0 t 6.0 0 q 3.0 -1.4 6.0 0 t 6.0 0 q 3.0 -1.4 6.0 0 t 6.0 0 q 3.0 -1.4 6.0 0 t 6.0 0 q 3.0 -1.4 6.0 0 t 6.0 0 q 3.0 -1.4 6.0 0 t 6.0 0 q 3.0 -1.4 6.0 0 t 6.0 0" fill="none" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="1.3" strokeLinecap="round" style={{ "--p": "12px" } as CSSProperties} />
                    <rect x="790" y="420" width="170" height="72" rx="10" fill="none" stroke="#C9CDD3" strokeWidth="2" />
                    <text x="790" y="512" className="cw-uv" fill="#4A4A4A">
                      Backwash recovery tank
                    </text>
                    <g className={`cw-z ${V.zv.filt}`}>
                      <text x="791" y="186" textAnchor="middle" className="cw-zt" style={{ fontSize: "6px" }}>
                        {V.zt.F1}
                      </text>
                      <text x="827" y="186" textAnchor="middle" className="cw-zt" style={{ fontSize: "6px" }}>
                        {V.zt.F2}
                      </text>
                      <text x="863" y="186" textAnchor="middle" className="cw-zt" style={{ fontSize: "6px" }}>
                        {V.zt.F3}
                      </text>
                      <text x="899" y="186" textAnchor="middle" className="cw-zt" style={{ fontSize: "6px" }}>
                        {V.zt.F4}
                      </text>
                      <text x="935" y="186" textAnchor="middle" className="cw-zt" style={{ fontSize: "6px" }}>
                        {V.zt.F5}
                      </text>
                      <text x="971" y="186" textAnchor="middle" className="cw-zt" style={{ fontSize: "6px" }}>
                        {V.zt.F6}
                      </text>
                      <text x="875" y="434" textAnchor="middle" className="cw-zt" style={{ fontSize: "6.5px" }}>
                        {V.zt.BWP}
                      </text>
                      <text x="875" y="444" textAnchor="middle" className="cw-zt" style={{ fontSize: "6.5px" }}>
                        {V.zt.AB}
                      </text>
                    </g>
                  </g>
                  <g className={`${V.dm.dis} cw-u`}>
                    <g className={`cw-an ${V.an.dis}`}>
                      <rect x="1060" y="190" width="90" height="140" rx="10" className="cw-wall" />
                      <rect x="1063" y="193" width="84" height="134" rx="7" className="cw-inner" />
                      <clipPath id="cw-c-ct">
                        <rect x="1063" y="193" width="84" height="134" rx="6" />
                      </clipPath>
                      <g clipPath="url(#cw-c-ct)">
                        <rect x="1063" y="214" width="84" height="113" fill="#C9DCFA" />
                        <rect x="1063" y="214" width="84" height="10" fill="#D7E5FB" />
                        <path className="cw-wv" d="M1043 214 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0 q 2.5 -2.0 5.0 0 t 5.0 0" fill="none" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="1.5" strokeLinecap="round" style={{ "--p": "10px" } as CSSProperties} />
                      </g>
                      <path className="cw-serp" d="M1073 222 V313 H1094 V228 H1116 V313 H1137 V222" fill="none" stroke="#FFFFFF" strokeOpacity=".85" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </g>
                    <line x1="1083" y1="205" x2="1083" y2="300" stroke="#AFC2E2" strokeWidth="3" strokeLinecap="round" />
                    <line x1="1105" y1="238" x2="1105" y2="327" stroke="#AFC2E2" strokeWidth="3" strokeLinecap="round" />
                    <line x1="1127" y1="205" x2="1127" y2="300" stroke="#AFC2E2" strokeWidth="3" strokeLinecap="round" />
                    <rect x="1090" y="62" width="60" height="78" rx="10" className="cw-wall" />
                    <rect x="1094" y="94" width="52" height="43" rx="4" fill="#CDEFF7" />
                    <clipPath id="cw-c-hypo"><rect x="1094" y="66" width="52" height="70" rx="6" /></clipPath>
                    <g clipPath="url(#cw-c-hypo)"><path className="cw-wv" d="M1078 94 q 2.0 -1.2 4.0 0 t 4.0 0 q 2.0 -1.2 4.0 0 t 4.0 0 q 2.0 -1.2 4.0 0 t 4.0 0 q 2.0 -1.2 4.0 0 t 4.0 0 q 2.0 -1.2 4.0 0 t 4.0 0 q 2.0 -1.2 4.0 0 t 4.0 0 q 2.0 -1.2 4.0 0 t 4.0 0 q 2.0 -1.2 4.0 0 t 4.0 0 q 2.0 -1.2 4.0 0 t 4.0 0 q 2.0 -1.2 4.0 0 t 4.0 0 q 2.0 -1.2 4.0 0 t 4.0 0" fill="none" stroke="#2BB8E0" strokeOpacity="0.8" strokeWidth="1.3" strokeLinecap="round" style={{ "--p": "8px" } as CSSProperties} /></g>
                    <rect x="1090" y="62" width="60" height="78" rx="10" fill="none" stroke="#C9CDD3" strokeWidth="2" />
                    <text x="1158" y="88" className="cw-un">
                      Hypo
                    </text>
                    <text x="1158" y="105" className="cw-uv" fill="#6B6B6B">
                      18 days
                    </text>
                    <path d="M1120 140 V190" className="cw-chp" />
                    <path d="M1120 140 V190" className={`cw-ch ${V.an.hypo}`} stroke="#2BB8E0" />
                    <g className={V.pc.DP501}>
                      <rect className="pbase" x="1111" y="173" width="18" height="4" rx="1.5" />
                      <circle className="pb" cx="1120" cy="165" r="10.5" />
                      <g className="bl" style={{ transformOrigin: "1120px 165px" }}>
                        <path d="M1120 165 C1122 162 1121 159 1119 158 M1120 165 C1116.4 165 1114 167.2 1114.4 169.3 M1120 165 C1121.6 168 1125 168.6 1126.6 167.7" />
                      </g>
                      <circle className="hub" cx="1120" cy="165" r="2.2" />
                    </g>
                    <g className={`cw-an ${V.an.hypo}`}>
                      <path d="M1120 186 q 2.4 3.6 0 5.2 q -2.4 -1.6 0 -5.2 Z" fill="#2BB8E0" className="cw-dr" style={{ animationDelay: "0s" }} />
                      <path d="M1120 186 q 2.4 3.6 0 5.2 q -2.4 -1.6 0 -5.2 Z" fill="#2BB8E0" className="cw-dr" style={{ animationDelay: "0.45s" }} />
                      <path d="M1120 186 q 2.4 3.6 0 5.2 q -2.4 -1.6 0 -5.2 Z" fill="#2BB8E0" className="cw-dr" style={{ animationDelay: "0.9s" }} />
                    </g>
                    <rect x="1060" y="351" width="8" height="8" rx="2" fill={V.uf.dis} />
                    <text x="1074" y="360" className="cw-un">
                      Contact tank
                    </text>
                    <text x="1060" y="380" className="cw-uv" fill={V.uc.dis}>
                      {V.uv.dis}
                    </text>
                    <g className={`cw-z ${V.zv.dis}`}>
                      <text x="1106" y="160" textAnchor="end" className="cw-zt" style={{ fontSize: "6.5px" }}>
                        DP-501
                      </text>
                      <text x="1106" y="168" textAnchor="end" className="cw-zt" style={{ fontSize: "6px" }}>
                        {V.zt.DP501}
                      </text>
                    </g>
                  </g>
                  <g className={`${V.dm.cw} cw-u`}>
                    <rect x="1190" y="175" width="150" height="160" rx="12" className="cw-wall" />
                    <rect x="1193" y="178" width="144" height="154" rx="9" className="cw-inner" />
                    <g clipPath="url(#cw-clip-cw)">
                      <g className="cw-lvl" style={{ transform: `translateY(${V.cwY}px)` }}>
                        <rect x="1195" y="180" width="140" height="300" fill="#BFD2FF" />
                        <rect x="1195" y="180" width="140" height="12" fill="#CCDBFF" />
                        <path className="cw-wv s" d="M1159 180 q 4.5 -2.6 9.0 0 t 9.0 0 q 4.5 -2.6 9.0 0 t 9.0 0 q 4.5 -2.6 9.0 0 t 9.0 0 q 4.5 -2.6 9.0 0 t 9.0 0 q 4.5 -2.6 9.0 0 t 9.0 0 q 4.5 -2.6 9.0 0 t 9.0 0 q 4.5 -2.6 9.0 0 t 9.0 0 q 4.5 -2.6 9.0 0 t 9.0 0 q 4.5 -2.6 9.0 0 t 9.0 0 q 4.5 -2.6 9.0 0 t 9.0 0 q 4.5 -2.6 9.0 0 t 9.0 0 q 4.5 -2.6 9.0 0 t 9.0 0" fill="none" stroke="#1F4DEB" strokeOpacity="0.9" strokeWidth="2" strokeLinecap="round" style={{ "--p": "18px" } as CSSProperties} />
                      </g>
                      <g className={`cw-an ${V.an.cw}`}>
                        <line x1="1200" y1="186" x2="1200" y2="198" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" className="cw-pour" style={{ animationDelay: "0s" }} />
                        <line x1="1205" y1="186" x2="1205" y2="198" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" className="cw-pour" style={{ animationDelay: "0.3s" }} />
                        <line x1="1210" y1="186" x2="1210" y2="198" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" className="cw-pour" style={{ animationDelay: "0.6s" }} />
                      </g>
                    </g>
                    <line x1="1340" y1="292.5" x2="1346" y2="292.5" stroke="#B5BAC2" strokeWidth="1.2" />
                    <line x1="1340" y1="255.0" x2="1346" y2="255.0" stroke="#B5BAC2" strokeWidth="1.2" />
                    <line x1="1340" y1="217.5" x2="1346" y2="217.5" stroke="#B5BAC2" strokeWidth="1.2" />
                    <line x1="1199" y1="270" x2="1331" y2="270" stroke="#7C8DB8" strokeWidth="1.2" strokeDasharray="4 4" />
                    <text x="1329" y="284" textAnchor="end" className="cw-fl" fill="#3B4A73" style={{ fontWeight: "400" }}>
                      low 40%
                    </text>
                    <text x="1265" y="254" textAnchor="middle" className="cw-big">
                      {V.cwPct}%
                    </text>
                    <text x="1265" y="314" textAnchor="middle" className="cw-uv" fill="#1639B8">
                      {V.cwVol}{" of 12.0 ML"}
                    </text>
                    <g className={V.pc.V12}>
                      <path className="vb" d="M1160 246 L1170 255 L1160 264 Z M1180 246 L1170 255 L1180 264 Z" />
                      <line className="vs" x1="1170" y1="255" x2="1170" y2="240" />
                      <rect className="vs2" x="1163" y="234" width="14" height="7" rx="1.5" />
                    </g>
                    <text x="1190" y="360" className="cw-un">
                      Clearwell
                    </text>
                    <text x="1190" y="380" className="cw-uv" fill={V.uc.cw}>
                      {V.uv.cw}
                    </text>
                    <g className={`cw-z ${V.zv.cw}`}>
                      <text x="1170" y="229" textAnchor="middle" className="cw-zt" style={{ fontSize: "6.5px" }}>
                        V-12
                      </text>
                      <text x="1170" y="276" textAnchor="middle" className="cw-zt" style={{ fontSize: "6px" }}>
                        {V.zt.V12}
                      </text>
                      <text x="1265" y="332" textAnchor="middle" className="cw-zt" style={{ fontSize: "6.5px" }}>
                        {V.zt.CWNET}
                      </text>
                    </g>
                  </g>
                  <g className={`${V.dm.dist} cw-u`}>
                    <g className={V.pc.H1}>
                      <rect className="pn" x="1388" y="200" width="7" height="8" rx="1.5" />
                      <rect className="pbase" x="1376" y="223" width="18" height="4" rx="1.5" />
                      <circle className="pb" cx="1385" cy="215" r="10.5" />
                      <g className="bl" style={{ transformOrigin: "1385px 215px" }}>
                        <path d="M1385 215 C1387 212 1386 209 1384 208 M1385 215 C1381.4 215 1379 217.2 1379.4 219.3 M1385 215 C1386.6 218 1390 218.6 1391.6 217.7" />
                      </g>
                      <circle className="hub" cx="1385" cy="215" r="2.2" />
                    </g>
                    <g className={V.pc.H2}>
                      <rect className="pn" x="1388" y="240" width="7" height="8" rx="1.5" />
                      <rect className="pbase" x="1376" y="263" width="18" height="4" rx="1.5" />
                      <circle className="pb" cx="1385" cy="255" r="10.5" />
                      <g className="bl" style={{ transformOrigin: "1385px 255px" }}>
                        <path d="M1385 255 C1387 252 1386 249 1384 248 M1385 255 C1381.4 255 1379 257.2 1379.4 259.3 M1385 255 C1386.6 258 1390 258.6 1391.6 257.7" />
                      </g>
                      <circle className="hub" cx="1385" cy="255" r="2.2" />
                    </g>
                    <g className={V.pc.H3}>
                      <rect className="pn" x="1388" y="280" width="7" height="8" rx="1.5" />
                      <rect className="pbase" x="1376" y="303" width="18" height="4" rx="1.5" />
                      <circle className="pb" cx="1385" cy="295" r="10.5" />
                      <g className="bl" style={{ transformOrigin: "1385px 295px" }}>
                        <path d="M1385 295 C1387 292 1386 289 1384 288 M1385 295 C1381.4 295 1379 297.2 1379.4 299.3 M1385 295 C1386.6 298 1390 298.6 1391.6 297.7" />
                      </g>
                      <circle className="hub" cx="1385" cy="295" r="2.2" />
                    </g>
                    <rect x="1356" y="351" width="8" height="8" rx="2" fill={V.uf.dist} />
                    <text x="1370" y="360" className="cw-un">
                      High-lift
                    </text>
                    <text x="1356" y="380" className="cw-uv" fill={V.uc.dist}>
                      {V.uv.dist}
                    </text>
                    <g fill="#DDE1E7">
                      <rect x="1428" y="282" width="14" height="22" rx="1.5" />
                      <path d="M1446 304 V290 L1455 283 L1464 290 V304 Z" />
                      <rect x="1468" y="274" width="12" height="30" rx="1.5" />
                      <rect x="1483" y="288" width="13" height="16" rx="1.5" />
                    </g>
                    <g fill="#FFFFFF">
                      <rect x="1432" y="287" width="3" height="3" />
                      <rect x="1437" y="287" width="3" height="3" />
                      <rect x="1432" y="294" width="3" height="3" />
                      <rect x="1471" y="279" width="3" height="3" />
                      <rect x="1476" y="279" width="3" height="3" />
                      <rect x="1471" y="286" width="3" height="3" />
                      <rect x="1453" y="294" width="4" height="10" />
                    </g>
                    <text x="1498" y="322" textAnchor="end" className="cw-uv" fill="#4A4A4A">
                      {"Town · "}{V.townP}
                    </text>
                    <g className={`cw-z ${V.zv.dist}`}>
                      <text x="1385" y="236" textAnchor="middle" className="cw-zt" style={{ fontSize: "6.5px" }}>
                        HLP-01
                      </text>
                      <text x="1385" y="243" textAnchor="middle" className="cw-zt" style={{ fontSize: "5.5px" }}>
                        {V.zt.H1}
                      </text>
                      <text x="1385" y="276" textAnchor="middle" className="cw-zt" style={{ fontSize: "6.5px" }}>
                        HLP-02
                      </text>
                      <text x="1385" y="283" textAnchor="middle" className="cw-zt" style={{ fontSize: "5.5px" }}>
                        {V.zt.H2}
                      </text>
                      <text x="1385" y="316" textAnchor="middle" className="cw-zt" style={{ fontSize: "6.5px" }}>
                        HLP-03
                      </text>
                      <text x="1385" y="323" textAnchor="middle" className="cw-zt" style={{ fontSize: "5.5px" }}>
                        {V.zt.H3}
                      </text>
                    </g>
                  </g>
                  <g className={`${V.dm.pipes} cw-u`}>
                    <g className="cw-tag">
                      <rect x="57.0" y="244" width="74" height="22" rx="11" />
                      <text x="94" y="259.5" textAnchor="middle" className="cw-tg">
                        {V.tg.raw}
                      </text>
                    </g>
                    <g className="cw-tag">
                      <rect x="823.0" y="147" width="74" height="22" rx="11" />
                      <text x="860" y="162.5" textAnchor="middle" className="cw-tg">
                        {V.tg.set}
                      </text>
                    </g>
                    <g className="cw-tag">
                      <rect x="983.0" y="285" width="74" height="22" rx="11" />
                      <text x="1020" y="300.5" textAnchor="middle" className="cw-tg">
                        {V.tg.fil}
                      </text>
                    </g>
                    <g className="cw-tag">
                      <rect x="1415.0" y="221" width="74" height="22" rx="11" />
                      <text x="1452" y="236.5" textAnchor="middle" className="cw-tg">
                        {V.tg.out}
                      </text>
                    </g>
                    <g className="cw-tag">
                      <rect x="597.0" y="393" width="70" height="22" rx="11" />
                      <text x="632" y="408.5" textAnchor="middle" className="cw-tg">
                        {V.tg.sl}
                      </text>
                    </g>
                    <g className="cw-tag">
                      <rect x="894.0" y="389" width="100" height="22" rx="11" />
                      <text x="944" y="404.5" textAnchor="middle" className="cw-tg">
                        {V.tg.bw}
                      </text>
                    </g>
                    <g className="cw-tag">
                      <rect x="399.0" y="519" width="142" height="22" rx="11" />
                      <text x="470" y="534.5" textAnchor="middle" className="cw-tg">
                        {V.tg.rc}
                      </text>
                    </g>
                  </g>
                </svg>
                <div className="cw-ov">
                  {V.units.map((u, i0) => (
                    <Fragment key={i0}>
                      <button className={u.cls} style={{ left: u.l, top: u.t, width: u.w, height: u.h }} aria-label={u.aria} title={u.aria} tabIndex={u.tab} onClick={u.pick} />
                    </Fragment>
                  ))}
                  {V.hots.map((h, i1) => (
                    <Fragment key={i1}>
                      <button className={h.cls} style={{ left: h.l, top: h.t, width: h.w, height: h.h }} aria-label={h.aria} title={h.aria} tabIndex={h.tab} onClick={h.pick} />
                    </Fragment>
                  ))}
                </div>
              </div>
              <button className={V.backCls} onClick={V.zoomOut} tabIndex={V.backTab}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M15 6l-6 6 6 6" />
                </svg>
                Whole plant
              </button>
              <div className={V.hintCls}>
                Click any unit to zoom in and control it
              </div>
            </div>
          </div>
          <aside className={V.drawerCls} aria-label="Unit controls">
            <div className="cw-dh">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
                <span className="tnum" style={{ fontSize: "13px", color: "#6B6B6B" }}>
                  {"Stage "}{V.dr.num}{" · "}{V.dr.count}{" controls"}
                </span>
                <button className="cw-ibtn" style={{ width: "36px", height: "36px" }} aria-label="Close and zoom out" onClick={V.zoomOut}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </div>
              <h3 className="cw-h2" style={{ fontSize: "22px" }}>
                {V.dr.name}
              </h3>
              <span className="cw-sub tnum">
                {V.dr.summary}
              </span>
              {V.dr.hasWarn ? (
                <>
                  <div className="cw-mini" style={{ background: "#FDF1F4", color: "#8F1736" }}>
                    <span className="cw-dot" style={{ background: "#E5395C" }} />
                    <span>
                      {V.dr.warn}
                    </span>
                  </div>
                </>
              ) : null}
            </div>
            <div className="cw-dl">
              {V.items.map((it, i2) => (
                <Fragment key={i2}>
                  <div className={it.cls} id={it.dom}>
                    <div className="cw-ith">
                      <span className="cw-dot" style={{ background: it.dot, transition: "background-color .4s" }} />
                      <button className="cw-itb" onClick={it.pick} aria-expanded={it.sel}>
                        <span style={{ fontSize: "15px", fontWeight: "500" }}>
                          {it.name}
                        </span>
                        <span className="tnum" style={{ fontSize: "13px", color: "#6B6B6B" }}>
                          {it.id}{" · "}{it.status}
                        </span>
                      </button>
                      {it.hasSw ? (
                        <>
                          <label className={it.swCls}>
                            <input type="checkbox" checked={it.on} disabled={it.swDis} onChange={it.toggle} aria-label={it.swAria} />
                            <i />
                          </label>
                        </>
                      ) : null}
                      {it.isFilter ? (
                        <>
                          <span className={it.chipCls}>
                            {it.chip}
                          </span>
                        </>
                      ) : null}
                    </div>
                    {it.hasMsg ? (
                      <>
                        <p style={{ margin: "8px 0 0 21px", fontSize: "13px", lineHeight: "1.4", color: it.msgCol }}>
                          {it.msg}
                        </p>
                      </>
                    ) : null}
                    {it.hasConfirm ? (
                      <>
                        <Modal question={it.cfText} danger={it.cfCls.includes('red')}
                          confirmLabel={it.cfBtn} confirmCls={it.cfBtnCls.replace(' sm', '')} onConfirm={it.confirm} onCancel={it.cancel} />
                      </>
                    ) : null}
                    {it.sel ? (
                      <>
                        <div className="cw-itx">
                          {it.hasSp ? (
                            <>
                              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "10px" }}>
                                  <span style={{ fontSize: "13px", color: "#4A4A4A" }}>
                                    {it.spLabel}
                                  </span>
                                  <span className="tnum" style={{ fontSize: "13px", color: "#6B6B6B" }}>
                                    {"Now "}{it.spNow}
                                  </span>
                                </div>
                                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                                  <span className="px tnum" style={{ fontSize: "32px", minWidth: "84px", color: it.spCol }}>
                                    {it.spDraft}
                                  </span>
                                  <input type="range" min={it.min} max={it.max} step={it.step} value={it.spDraftNum} onChange={it.spInput} disabled={it.spDis} aria-label={it.spLabel} style={{ flex: "1", minWidth: "0", accentColor: "#1F4DEB" }} />
                                </div>
                                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                                  <button className="cw-primary sm" disabled={it.spApplyDis} onClick={it.spApply}>
                                    Apply
                                  </button>
                                  <span style={{ fontSize: "13px", color: "#6B6B6B" }}>
                                    {it.unitS}
                                  </span>
                                </div>
                              </div>
                            </>
                          ) : null}
                          {it.isFilter ? (
                            <>
                              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                                {it.fbtns.map((b, i3) => (
                                  <Fragment key={i3}>
                                    <button className={b.cls} disabled={b.dis} onClick={b.go}>
                                      {b.label}
                                    </button>
                                  </Fragment>
                                ))}
                              </div>
                              {it.bwOn ? (
                                <>
                                  <div style={{ display: "grid", gridTemplateColumns: "repeat(6, minmax(0, 1fr))", gap: "4px" }} role="img" aria-label={it.bwText}>
                                    {it.bwBars.map((x, i4) => (
                                      <Fragment key={i4}>
                                        <span style={{ height: "6px", borderRadius: "3px", background: x, transition: "background-color .3s" }} />
                                      </Fragment>
                                    ))}
                                  </div>
                                  <span style={{ fontSize: "13px", color: "#1F4DEB" }}>
                                    {it.bwText}
                                  </span>
                                </>
                              ) : null}
                            </>
                          ) : null}
                          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "1px", background: "#ECECEC", borderRadius: "12px", overflow: "hidden", border: "1px solid #ECECEC" }}>
                            {it.reads.map((r, i5) => (
                              <Fragment key={i5}>
                                <div style={{ background: "#FFFFFF", padding: "9px 12px", display: "flex", flexDirection: "column", gap: "2px" }}>
                                  <span style={{ fontSize: "12px", color: "#6B6B6B" }}>
                                    {r.l}
                                  </span>
                                  <span className="tnum" style={{ fontSize: "14px", fontWeight: "500" }}>
                                    {r.v}
                                  </span>
                                </div>
                              </Fragment>
                            ))}
                          </div>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", fontSize: "13px", color: "#4A4A4A" }}>
                            <span>
                              {it.modeText}
                            </span>
                            {it.isManual ? (
                              <>
                                <button className="cw-lnk" style={{ fontSize: "13px" }} onClick={it.toAuto}>
                                  Return to Auto
                                </button>
                              </>
                            ) : null}
                          </div>
                        </div>
                      </>
                    ) : null}
                  </div>
                </Fragment>
              ))}
            </div>
            <div style={{ padding: "12px 20px", borderTop: "1px solid #F0F0F0", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
              <button className="cw-lnk" style={{ fontSize: "14px" }} onClick={V.toEq}>
                All controls
              </button>
              <span className="cw-sub tnum" style={{ fontSize: "13px" }}>
                {V.dr.flow}
              </span>
            </div>
          </aside>
        </div>
      </section>
      <section className="cw-card" style={{ display: "flex", flexDirection: "column", gap: "6px" }} aria-label="Needs attention">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "12px", flexWrap: "wrap", paddingBottom: "8px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <span className="cw-k">
              Needs attention
            </span>
            <span className="cw-t">
              {V.att.sub}
            </span>
          </div>
          <button className="cw-lnk" onClick={V.go.al}>
            All alarms
          </button>
        </div>
        {V.att.items.map((a, i6) => (
          <Fragment key={i6}>
            <div className="cw-attn">
              <span className="cw-dot" style={{ background: a.dot, marginTop: "7px" }} />
              <div style={{ display: "flex", flexDirection: "column", gap: "3px", minWidth: "0", flex: "1 1 260px" }}>
                <span style={{ fontSize: "15px", fontWeight: "500" }}>
                  {a.title}
                </span>
                <span className="cw-sub" style={{ fontSize: "14px" }}>
                  {a.why}
                </span>
              </div>
              <button className={a.btnCls} disabled={a.dis} onClick={a.go}>
                {a.btn}
              </button>
            </div>
          </Fragment>
        ))}
        {V.att.none ? (
          <>
            <p className="cw-sub" style={{ margin: "0", padding: "12px 0" }}>
              Nothing needs you right now. Every stage is inside its limits.
            </p>
          </>
        ) : null}
      </section>
      <section className="cw-sys" aria-label="Across the site">
        {V.ovx.map((o, i7) => (
          <Fragment key={i7}>
            <button className="cw-sysb" onClick={o.go}>
              <span style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", color: "#6B6B6B" }}>
                <span className="cw-dot" style={{ background: o.dot }} />
                {o.k}
              </span>
              <span style={{ fontSize: "16px", fontWeight: "600", lineHeight: "1.3" }}>
                {o.v}
              </span>
              <span style={{ fontSize: "13px", color: "#4A4A4A" }}>
                {o.s}
              </span>
            </button>
          </Fragment>
        ))}
      </section>
      <section className="cw-card cw-scenarios" aria-label="Guided walkthroughs">
        <div className="cw-cardh">
          <span className="cw-k">Guided walkthroughs</span>
          <span className="cw-sub" style={{ fontSize: "13px" }}>Four routes through the simulated plant, by role</span>
        </div>
        <div className="cw-scenario-grid">
          {[
            { title: 'Respond to changing water quality', role: 'Shift operator · water quality officer', text: 'Review turbidity and chlorine trends, then record a verification sample.', action: 'Review water quality', go: V.go.wq },
            { title: 'Resolve a pump fault', role: 'Maintenance technician', text: 'Review high-lift pump 3’s vibration work order and record inspection progress.', action: 'Open work orders', go: V.go.wo },
            { title: 'Investigate a suspected leak', role: 'Distribution technician', text: 'Compare Old Town’s overnight demand and explore the affected supply area.', action: 'Explore the network', go: V.go.nw },
            { title: 'Hand over an unfinished shift', role: 'Shift supervisor · incoming operator', text: 'Review checks, carry unresolved issues forward, and sign off your notes.', action: 'Prepare handover', go: V.go.ho },
          ].map((scenario) => (
            <article className="cw-scenario" key={scenario.title}>
              <span className="cw-scenario-role">{scenario.role}</span>
              <h3>{scenario.title}</h3>
              <p>{scenario.text}</p>
              <button className="cw-lnk" onClick={scenario.go}>{scenario.action} <span aria-hidden="true">→</span></button>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
