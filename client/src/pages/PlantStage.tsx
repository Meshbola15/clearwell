// The plant drawing on the overview: a section through the works, from the river to the town.
// Shapes, labels and machine states are drawn here. Everything that flows is moved by view/plantWater.ts.
import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { UB, UNITS } from '../../../shared/catalog';
import type { UnitKey } from '../../../shared/types';
import type { View } from '../view/buildView';
import { PlantWater, VH, VW, Y0, type TourTick } from '../view/plantWater';

const BOX = `0 ${Y0} ${VW} ${VH}`;
const FILT = [0, 1, 2, 3, 4, 5];

/** What happens to the water at each stage, shown while following it. */
const STORY: Record<UnitKey, string> = {
  intake: 'River water is screened, then pumped up into the works',
  coag: 'Alum goes in and the mixer spreads it through the water',
  settle: 'Slow paddles clump the silt into flocs, which sink in the clarifiers',
  filt: 'Sand and gravel hold back what did not settle',
  dis: 'Chlorine gets time to work as the water winds round the walls',
  cw: 'Clean water waits here until the town needs it',
  dist: 'High-lift pumps push it out to the town',
};

/** Grains for the filter beds, placed once so every bed has the same irregular texture. */
const GRAINS = (() => {
  let s = 7;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return { sand: Array.from({ length: 70 }, () => [r() * 24, r() * 24, 0.35 + r() * 0.5, r()]), stone: Array.from({ length: 34 }, () => [r() * 24, r() * 22, 1 + r() * 1.3, r()]) };
})();

/** An open concrete tank in section: two walls and a floor. */
const walls = (x: number, y: number, w: number, h: number, t = 5) =>
  `M${x} ${y}h${t}v${h - t - 2}q0 2 2 2h${w - 2 * t - 4}q2 0 2 -2v${-(h - t - 2)}h${t}v${h - 3}q0 3 -3 3h${-(w - 6)}q-3 0 -3 -3Z`;

function Water({ id, fill, line }: { id: string; fill: string; line: string }) {
  return (
    <>
      <path data-fill={id} className="ps-w" style={{ fill }} />
      <path data-surf={id} className="ps-s" style={{ stroke: line }} />
    </>
  );
}

function Pump({ x, y, cls, out }: { x: number; y: number; cls: string; out?: boolean }) {
  return (
    <g className={cls} transform={`translate(${x} ${y})`}>
      {out ? <rect className="pn" x="3" y="-15" width="7" height="8" rx="1.5" /> : null}
      <rect className="pbase" x="-9" y="8" width="18" height="4" rx="1.5" />
      <circle className="pb" r="10.5" />
      <g className="bl"><path d="M0 0C2-3 1-6-1-7M0 0C-3.6 0-6 2.2-5.6 4.3M0 0C1.6 3 5 3.6 6.6 2.7" /></g>
      <circle className="hub" r="2.2" />
    </g>
  );
}

/** A unit's name and its one live figure, with a status square only when there is something to flag. */
function Label({ x, name, value, flag, col }: { x: number; name: string; value: string; flag?: string; col: string }) {
  const on = !!flag && flag !== 'transparent';
  return (
    <g>
      {on ? <rect x={x} y="352" width="8" height="8" rx="2" fill={flag} /> : null}
      <text x={on ? x + 14 : x} y="361" className="cw-un">{name}</text>
      <text x={x} y="381" className="cw-uv" fill={col}>{value}</text>
    </g>
  );
}

function Tag({ x, y, w, text }: { x: number; y: number; w: number; text: string }) {
  return (
    <g className="cw-tag">
      <rect x={x - w / 2} y={y} width={w} height="22" rx="6" />
      <text x={x} y={y + 15.5} textAnchor="middle" className="cw-tg">{text}</text>
    </g>
  );
}

const Z = ({ x, y, s = 6.5, a = 'middle', children }: { x: number; y: number; s?: number; a?: 'start' | 'middle' | 'end'; children: string }) => (
  <text x={x} y={y} textAnchor={a} className="cw-zt" style={{ fontSize: s }}>{children}</text>
);

/** Every pipe run: path, which flow it carries, its colour, and whether it is a small one. */
const RUNS: [string, string, string, boolean?][] = [
  ['M58 255H135', 'raw', '#A98F61'], ['M215 255H275', 'raw', '#A98F61'], ['M345 255H395', 'mix', '#A98F61'], ['M495 255H546', 'mix', '#A98F61'],
  ['M698 255H735V178H971', 'set', '#5AA2F2'],
  ...FILT.flatMap((i): [string, string, string, boolean][] => [[`M${791 + i * 36} 178V192`, 'si' + (i + 1), '#5AA2F2', true], [`M${791 + i * 36} 328V336`, 'fo' + (i + 1), '#1F4DEB', true]]),
  ['M791 336H1020V255H1065', 'fil', '#1F4DEB'], ['M1145 255H1196', 'cwin', '#1F4DEB'], ['M1334 255H1356', 'hin', '#1F4DEB'],
  ['M1356 215V295', 'hman', '#1F4DEB'],
  ...[0, 1, 2].flatMap((i): [string, string, string, boolean][] => [[`M1356 ${215 + i * 40}H1374`, 'h' + (i + 1), '#1F4DEB', true], [`M1396 ${215 + i * 40}H1414`, 'h' + (i + 1), '#1F4DEB', true]]),
  ['M1414 215V295', 'hout', '#1F4DEB'], ['M1414 255H1486', 'out', '#1F4DEB'],
  ['M568 330V342M622 330V342M676 330V342M568 342H682V432', 'sl', '#C9812F', true],
  ['M944 336V452', 'bw', '#C9812F', true], ['M795 470H742V530H245V259', 'rc', '#C9812F', true],
];

export default function PlantStage({ V }: { V: View }) {
  const stage = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), water = useRef<PlantWater | null>(null);
  const ntu = useRef<HTMLSpanElement>(null), cl = useRef<HTMLSpanElement>(null), bar = useRef<HTMLDivElement>(null);
  const [hov, setHov] = useState<UnitKey | null>(null);
  const [tour, setTour] = useState<{ stage: number; play: boolean } | null>(null);
  const { sim, zoom, openUnit, zoomOut } = V;
  const first = useRef(sim);
  const flowing = sim.raw > 0 && sim.clar > 0 && sim.fil > 0 && sim.cwin > 0 && sim.out > 0;
  // Opening a unit, or the flow stopping, ends the trip.
  if (tour && (zoom || !flowing)) setTour(null);
  const touring = !!tour && !zoom && flowing;

  useEffect(() => {
    if (!stage.current || !canvas.current) return;
    const w = new PlantWater(stage.current, canvas.current, first.current);
    w.onTour = (t: TourTick) => {
      if (ntu.current) ntu.current.textContent = t.ntu >= 10 ? t.ntu.toFixed(0) : t.ntu >= 1 ? t.ntu.toFixed(1) : t.ntu.toFixed(2);
      if (cl.current) cl.current.textContent = t.cl === null ? 'None yet' : t.cl.toFixed(2) + ' mg/L';
      if (bar.current) bar.current.style.clipPath = `inset(0 ${(100 - t.progress * 100).toFixed(2)}% 0 0)`;
      setTour((s) => (s && s.stage !== t.stage ? { ...s, stage: t.stage } : s));
    };
    w.onTourEnd = () => setTour(null);
    water.current = w;
    return () => { w.destroy(); water.current = null; };
  }, []);
  useEffect(() => { water.current?.set(sim); }, [sim]);
  useEffect(() => {
    const aim = () => water.current?.look(zoom ? { u: zoom, box: UB[zoom].zoom, drawer: window.innerWidth >= 1000 } : null);
    aim();
    window.addEventListener('resize', aim);
    return () => window.removeEventListener('resize', aim);
  }, [zoom]);
  useEffect(() => { water.current?.light(hov); }, [hov]);
  useEffect(() => { if (!touring) water.current?.stopTour(); }, [touring]);

  const step = useCallback((d: number) => {
    if (zoom) openUnit(UNITS[(UNITS.findIndex((u) => u.u === zoom) + d + UNITS.length) % UNITS.length].u);
  }, [zoom, openUnit]);
  useEffect(() => {
    if (!zoom && !touring) return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (e.defaultPrevented || el?.closest('input, select, textarea, [role="dialog"], [role="alertdialog"]') || document.querySelector('[aria-modal="true"]')) return;
      if (e.key === 'Escape') { if (zoom) zoomOut(); else setTour(null); }
      else if (zoom && e.key === 'ArrowRight') step(1);
      else if (zoom && e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoom, touring, zoomOut, step]);

  const follow = () => { setHov(null); setTour({ stage: 0, play: water.current?.startTour() ?? false }); };
  const toStage = (i: number) => { water.current?.seek(i); setTour((s) => s && { ...s, stage: i }); };
  const playPause = () => { if (tour) { water.current?.play(!tour.play); setTour({ ...tour, play: !tour.play }); } };
  const onMove = (e: PointerEvent) => { if (e.pointerType !== 'touch') water.current?.move(e.clientX, e.clientY); };

  const lit = !zoom && !touring ? hov : null;
  const g = (u: UnitKey) => `cw-u ${V.dm[u]}${lit && lit !== u ? ' away' : ''}`;
  const tip = lit ? UB[lit] : null, tipX = tip ? tip.boxes[0][0] + tip.boxes[0][2] / 2 : 0, tipY = tip ? Math.min(...tip.boxes.map((b) => b[1])) : 0;
  const pct = (v: number, t: number) => `${((v / t) * 100).toFixed(3)}%`;
  const now = tour ? UNITS[tour.stage] : null;

  const cwText = (cls: string) => (
    <g className={cls}>
      <line x1="1200" y1="270" x2="1330" y2="270" className="lo" strokeWidth="1.2" strokeDasharray="3 4" />
      <text x="1328" y="283" textAnchor="end" className="cw-fl" style={{ fontWeight: 400 }}>low 40%</text>
      <text x="1265" y="256" textAnchor="middle" className="cw-big">{V.cwPct}%</text>
      <text x="1265" y="308" textAnchor="middle" className="cw-uv">{V.cwVol} of 12.0 ML</text>
    </g>
  );

  return (
    <>
    <div className={`cw-scroll${touring ? ' touring' : ''}`}>
      <div className="cw-stage" ref={stage} onPointerMove={onMove} onPointerLeave={() => water.current?.leave()}>
        <svg className="ps-svg" viewBox={BOX} role="img" aria-label={V.mimicAria}>
          <defs>
            <linearGradient id="ps-raw" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#CDB78C" /><stop offset="1" stopColor="#A78C5C" /></linearGradient>
            <linearGradient id="ps-river" gradientUnits="userSpaceOnUse" x1="0" y1="236" x2="0" y2="410"><stop stopColor="#C6AE80" /><stop offset="1" stopColor="#8A7146" /></linearGradient>
            <linearGradient id="ps-floc" x1="0" y1="0" x2="1" y2="0.25"><stop stopColor="#BFA777" /><stop offset="1" stopColor="#CFC3A0" /></linearGradient>
            <linearGradient id="ps-clar" gradientUnits="userSpaceOnUse" x1="0" y1="206" x2="0" y2="326"><stop stopColor="#A9D0F8" /><stop offset=".5" stopColor="#C2D3D8" /><stop offset=".78" stopColor="#C4B48C" /><stop offset="1" stopColor="#9C8150" /></linearGradient>
            <linearGradient id="ps-set" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#9ECBF9" /><stop offset="1" stopColor="#74B0F3" /></linearGradient>
            <linearGradient id="ps-dirty" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#D9BE90" /><stop offset="1" stopColor="#B99862" /></linearGradient>
            <linearGradient id="ps-con" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#86B3FA" /><stop offset="1" stopColor="#4C7FF2" /></linearGradient>
            <linearGradient id="ps-cw" gradientUnits="userSpaceOnUse" x1="0" y1="180" x2="0" y2="330"><stop stopColor="#4D83F7" /><stop offset="1" stopColor="#163CC4" /></linearGradient>
            <linearGradient id="ps-sludge" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#B4935A" /><stop offset="1" stopColor="#86683A" /></linearGradient>
            <linearGradient id="ps-earth" gradientUnits="userSpaceOnUse" x1="0" y1="334" x2="0" y2="590"><stop stopColor="#ECEBE8" /><stop offset="1" stopColor="#F5F5F4" /></linearGradient>
            <pattern id="ps-sand" width="24" height="24" patternUnits="userSpaceOnUse" x="779" y="260">
              <rect width="24" height="24" fill="#E6D3A6" />
              {GRAINS.sand.map(([x, y, r, k], i) => <circle key={i} cx={x} cy={y} r={r} fill={k > 0.6 ? '#F3E6C4' : k > 0.25 ? '#CBB27C' : '#A98E58'} />)}
            </pattern>
            <pattern id="ps-grav" width="24" height="22" patternUnits="userSpaceOnUse" x="779" y="300">
              <rect width="24" height="22" fill="#A99A7C" />
              {GRAINS.stone.map(([x, y, r, k], i) => <ellipse key={i} cx={x} cy={y} rx={r * 1.2} ry={r} fill={k > 0.6 ? '#D9CDB3' : k > 0.3 ? '#C2B392' : '#8E8064'} />)}
            </pattern>
            <pattern id="ps-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#F6F6F6" /><line y2="6" stroke="#D5D5D7" strokeWidth="2" /></pattern>
            <clipPath id="ps-c-riv"><path d="M-700 225H62V268C54 300 46 340 24 372C0 400-60 412-700 412Z" /></clipPath>
            {[0, 1, 2].map((i) => <clipPath key={i} id={`ps-c-cl${i}`}><path d={`M${547 + i * 54} 190h42v99l-21 37l-21-37Z`} /></clipPath>)}
            <clipPath id="ps-c-lag"><path d="M553 420H691L679 489H565Z" /></clipPath>
            <clipPath id="ps-c-cw"><path data-clip="cw" /></clipPath>
          </defs>
          <g data-view>
            {/* ground, with the river held behind its bank */}
            <path d="M-700 412C-60 412 0 400 24 372C46 340 54 300 62 268V222C62 217 66 215 72 215C92 215 98 240 106 272C112 300 116 334 130 334H2300V1200H-700Z" fill="url(#ps-earth)" />
            <path d="M62 222C62 217 66 215 72 215C92 215 98 240 106 272C112 300 116 334 130 334H2300" fill="none" stroke="#CFCDC8" strokeWidth="1.5" />
            <g className={g('intake')}>
              <g clipPath="url(#ps-c-riv)">
                <rect x="-700" y="240" width="662" height="180" fill="url(#ps-river)" />
                <Water id="river" fill="url(#ps-river)" line="#E8DABA" />
              </g>
              <Water id="intake" fill="url(#ps-raw)" line="#EBDDBE" />
              {[150, 175, 200].map((x) => <g key={x}><line x1={x} y1="186" x2={x} y2="264" className="cw-suc" /><rect x={x - 4} y="262" width="8" height="5" rx="1.5" className="cw-suc2" /></g>)}
            </g>
            <g className={g('coag')}>
              <Water id="coag" fill="url(#ps-raw)" line="#EBDDBE" />
              <Water id="alum" fill="#F2A9BA" line="#E5395C" />
            </g>
            <g className={g('settle')}>
              <Water id="floc" fill="url(#ps-floc)" line="#EFE6CB" />
              {[0, 1, 2].map((i) => (
                <g key={i} className={V.pc['CL' + (i + 1)]}>
                  <g clipPath={`url(#ps-c-cl${i})`}>
                    <Water id={'cl' + (i + 1)} fill="" line="#E4F1FE" />
                    {[0, 1, 2, 3].map((k) => <line key={k} className="cw-lam" x1={552 + i * 54 + k * 9} y1="278" x2={561 + i * 54 + k * 9} y2="230" strokeWidth="1.4" />)}
                  </g>
                </g>
              ))}
              <g clipPath="url(#ps-c-lag)"><Water id="lagoon" fill="url(#ps-sludge)" line="#D2B784" /></g>
            </g>
            <g className={g('filt')}>
              {FILT.map((i) => (
                <g key={i} className={V.fc['F' + (i + 1)]}>
                  <rect className="ps-cell" x={779 + i * 36} y="193" width="24" height="134" />
                  <Water id={'f' + (i + 1)} fill="" line="#E4F1FE" />
                  <g transform={`translate(${i * 36} 0)`}>
                    <rect x="779" y="260" width="24" height="40" fill="url(#ps-sand)" className="ps-bed" />
                    <rect x="779" y="300" width="24" height="22" fill="url(#ps-grav)" />
                    <rect x="779" y="322" width="24" height="5" fill="#7F8793" />
                    <rect className="fh" x="779" y="193" width="24" height="134" fill="url(#ps-hatch)" />
                  </g>
                </g>
              ))}
              <Water id="recov" fill="url(#ps-dirty)" line="#EAD6B2" />
            </g>
            <g className={g('dis')}>
              <Water id="contact" fill="url(#ps-con)" line="#DCE9FF" />
              <Water id="hypo" fill="#9BDFF0" line="#2BB8E0" />
            </g>
            <g className={g('cw')}>
              <rect x="1196" y="180" width="138" height="150" fill="#F3F5F9" />
              {cwText('ps-cwt')}
              <Water id="cw" fill="url(#ps-cw)" line="#BFD3FF" />
              <g clipPath="url(#ps-c-cw)">{cwText('ps-cwt wet')}</g>
            </g>
            <g className={`cw-u ${V.dm.pipes}`}>
              {RUNS.map(([d, , , sm]) => <path key={d} d={d} className={`ps-case${sm ? ' sm' : ''}`} />)}
              {RUNS.map(([d, k, c, sm]) => <path key={d} d={d} className={`cw-pi ${sm ? 'sm ' : ''}${V.po[k]}`} stroke={c} />)}
              <path d="M1484 246L1499 255L1484 264Z" className={`cw-arrowhead ${V.po.out}`} />
            </g>
          </g>
        </svg>
        <canvas ref={canvas} className="ps-canvas" aria-hidden="true" />
        <svg className="ps-svg" viewBox={BOX} aria-hidden="true">
          <g data-view>
            <g className={g('intake')}>
              <text x="4" y="205" className="cw-un">Kestrel River</text>
              <path d={walls(130, 190, 90, 144)} className="ps-wall" />
              <g className={V.pc.SCR}>{[143, 147, 151, 155].map((x) => <line key={x} className="scr" x1={x - 2} y1="196" x2={x - 2} y2="326" />)}</g>
              {[0, 1, 2].map((i) => <Pump key={i} x={150 + i * 25} y={174} cls={V.pc['P10' + (i + 1)]} out />)}
              <Label x={130} name="Intake" value={V.uv.intake} flag={V.uf.intake} col={V.uc.intake} />
              <g className={`cw-z ${V.zv.intake}`}>
                {[1, 2, 3].map((i) => <g key={i}><Z x={125 + i * 25} y={151}>{'P-10' + i}</Z><Z x={125 + i * 25} y={144} s={6}>{V.zt['P10' + i]}</Z></g>)}
                <Z x={161} y={303} a="start">SCR-101</Z><Z x={161} y={311} s={6} a="start">{V.zt.SCR}</Z>
              </g>
            </g>
            <g className={g('coag')}>
              <path d={walls(270, 190, 80, 144)} className="ps-wall" />
              <g className={V.pc.MX201}>
                <rect className="mot" x="286" y="164" width="20" height="18" rx="3" />
                <line className="sh" x1="296" y1="182" x2="296" y2="300" />
                <g className="mxb" style={{ transformOrigin: '296px 300px' }}><line x1="282" y1="300" x2="310" y2="300" strokeWidth="3.5" strokeLinecap="round" /></g>
              </g>
              <path d={walls(300, 62, 60, 78, 4)} className="ps-wall" />
              <path d="M336 140V188" className="cw-chp" />
              <Pump x={336} y={165} cls={V.pc.DP201} />
              <text x="368" y="88" className="cw-un">Alum</text>
              <text x="368" y="106" className="cw-uv" fill="#B81E45">6.1 days</text>
              <Label x={270} name="Rapid mix" value={V.uv.coag} flag={V.uf.coag} col={V.uc.coag} />
              <g className={`cw-z ${V.zv.coag}`}>
                <Z x={352} y={163} a="start">DP-201</Z><Z x={352} y={171} s={6} a="start">{V.zt.DP201}</Z>
                <Z x={282} y={170} a="end">MX-201</Z><Z x={282} y={178} s={6} a="end">{V.zt.MX201}</Z>
              </g>
            </g>
            <g className={g('settle')}>
              <path d={walls(390, 190, 110, 144)} className="ps-wall" />
              <path d="M431.5 226V329M458.5 226V329" stroke="#D3D6DB" strokeWidth="2.5" />
              {[418, 445, 472].map((x, i) => (
                <g key={x} className={V.pc['FM' + (i + 1)]}>
                  <g className="pad" style={{ transformOrigin: `${x}px 268px` }}>
                    <circle cx={x} cy="268" r="10.5" fill="none" strokeWidth="1.6" />
                    <path d={`M${x - 10.5} 268h21M${x} 257.5v21M${x - 7.4} 260.6l14.8 14.8M${x + 7.4} 260.6l-14.8 14.8`} strokeWidth="1.3" />
                  </g>
                </g>
              ))}
              <Label x={390} name="Flocculation" value={V.uv.flocc} col={V.uc.flocc} />
              {[0, 1, 2].map((i) => (
                <g key={i}>
                  <path d={`M${544 + i * 54} 190h48v100l-24 41l-24-41Z`} className="ps-hop" />
                  <rect x={549 + i * 54} y="199" width="38" height="4" rx="1.5" fill="#D3D6DB" />
                </g>
              ))}
              <Label x={544} name="Clarifiers" value={V.uv.clar} col={V.uc.clar} />
              <path d="M550 420L564 492H680L694 420" className="ps-hop" />
              <text x="550" y="512" className="cw-uv" fill="#4A4A4A">Sludge lagoon 2 · 82%</text>
              <Pump x={682} y={392} cls={V.pc.SP} />
              <g className={`cw-z ${V.zv.settle}`}>
                {[418, 445, 472].map((x, i) => <g key={x}><Z x={x} y={248} s={5.2}>{'FM-30' + (i + 1)}</Z><Z x={x} y={293} s={5.2}>{V.zt['FM' + (i + 1)]}</Z></g>)}
                {[568, 622, 676].map((x, i) => <g key={x}><Z x={x} y={218}>{'CL-' + (i + 1)}</Z><Z x={x} y={226} s={6}>{V.zt['CL' + (i + 1)]}</Z></g>)}
                <Z x={698} y={390} a="start">SP-301</Z><Z x={698} y={398} s={6} a="start">{V.zt.SP}</Z>
              </g>
            </g>
            <g className={g('filt')}>
              {FILT.map((i) => (
                <g key={i} className={V.fc['F' + (i + 1)]}>
                  <rect className="fr2" x={776 + i * 36} y="190" width="30" height="140" rx="3" fill="none" />
                  <text x={791 + i * 36} y="221" textAnchor="middle" className="cw-fl">F{i + 1}</text>
                </g>
              ))}
              <Label x={770} name="Filters" value={V.uv.filt} flag={V.uf.filt} col={V.uc.filt} />
              <path d={walls(790, 420, 170, 73)} className="ps-wall" />
              <text x="790" y="512" className="cw-uv" fill="#4A4A4A">Backwash recovery tank</text>
              <g className={`cw-z ${V.zv.filt}`}>
                {FILT.map((i) => <Z key={i} x={791 + i * 36} y={231} s={6}>{V.zt['F' + (i + 1)]}</Z>)}
                <Z x={860} y={434}>{V.zt.BWP}</Z><Z x={860} y={444}>{V.zt.AB}</Z>
              </g>
            </g>
            <g className={g('dis')}>
              <path d={walls(1060, 190, 90, 144)} className="ps-wall" />
              <path d="M1084 205V300M1105 238V329M1127 205V300" stroke="#DCE3EE" strokeWidth="3" strokeLinecap="round" />
              <path d={walls(1090, 62, 60, 78, 4)} className="ps-wall" />
              <path d="M1120 140V188" className="cw-chp" />
              <Pump x={1120} y={165} cls={V.pc.DP501} />
              <text x="1158" y="88" className="cw-un">Hypo</text>
              <text x="1158" y="106" className="cw-uv" fill="#6B6B6B">18 days</text>
              <Label x={1060} name="Contact tank" value={V.uv.dis} flag={V.uf.dis} col={V.uc.dis} />
              <g className={`cw-z ${V.zv.dis}`}><Z x={1104} y={163} a="end">DP-501</Z><Z x={1104} y={171} s={6} a="end">{V.zt.DP501}</Z></g>
            </g>
            <g className={g('cw')}>
              <path d={walls(1190, 176, 150, 159, 6)} className="ps-wall" />
              <g className={V.pc.V12}>
                <path className="vb" d="M1160 246L1170 255L1160 264ZM1180 246L1170 255L1180 264Z" />
                <line className="vs" x1="1170" y1="255" x2="1170" y2="240" /><rect className="vs2" x="1163" y="234" width="14" height="7" rx="1.5" />
              </g>
              <Label x={1190} name="Clearwell" value={V.uv.cw} col={V.uc.cw} />
              <g className={`cw-z ${V.zv.cw}`}><Z x={1170} y={229}>V-12</Z><Z x={1170} y={276} s={6}>{V.zt.V12}</Z><text x="1265" y="321" textAnchor="middle" className="cw-zt" style={{ fontSize: 6.5, fill: '#FFFFFF' }}>{V.zt.CWNET}</text></g>
            </g>
            <g className={g('dist')}>
              {[0, 1, 2].map((i) => <Pump key={i} x={1385} y={215 + i * 40} cls={V.pc['H' + (i + 1)]} out />)}
              <Label x={1356} name="High-lift" value={V.uv.dist} flag={V.uf.dist} col={V.uc.dist} />
              <g className={`ps-town${sim.out > 0 ? ' on' : ''}`}>
                <path d="M1424 334V296H1440V334ZM1443 334V306L1453 297L1463 306V334ZM1466 334V284H1480V334ZM1483 334V309L1491 302L1499 309V334Z" />
                {[[1427, 301], [1434, 301], [1427, 310], [1434, 319], [1448, 311], [1455, 311], [1469, 290], [1474, 290], [1469, 299], [1474, 308], [1469, 317], [1489, 314]].map(([x, y], i) => <rect key={i} x={x} y={y} width="3.5" height="4.5" style={{ transitionDelay: `${i * 90}ms` }} />)}
              </g>
              <text x="1490" y="402" textAnchor="end" className="cw-uv" fill="#4A4A4A">Town · {V.townP}</text>
              <g className={`cw-z ${V.zv.dist}`}>
                {[0, 1, 2].map((i) => <g key={i}><Z x={1385} y={236 + i * 40}>{'HLP-0' + (i + 1)}</Z><Z x={1385} y={243 + i * 40} s={5.5}>{V.zt['H' + (i + 1)]}</Z></g>)}
              </g>
            </g>
            <g className={`cw-u ${V.dm.pipes}`}>
              <Tag x={84} y={282} w={74} text={V.tg.raw} />
              <Tag x={881} y={146} w={74} text={V.tg.set} />
              <Tag x={1020} y={285} w={74} text={V.tg.fil} />
              <Tag x={1456} y={222} w={74} text={V.tg.out} />
              <Tag x={632} y={393} w={70} text={V.tg.sl} />
              <Tag x={944} y={391} w={84} text={V.tg.bw} />
              <Tag x={470} y={519} w={136} text={V.tg.rc} />
            </g>
          </g>
        </svg>

        <div className="cw-ov" data-over onClick={(e) => water.current?.splash(e.clientX, e.clientY)}>
          {V.units.map((u, i) => (
            <button key={i} className={u.cls + (touring ? ' hide' : '')} style={{ left: u.l, top: u.t, width: u.w, height: u.h }} aria-label={u.aria} tabIndex={touring ? -1 : u.tab}
              onClick={u.pick} onPointerEnter={(e) => { if (e.pointerType !== 'touch') setHov(u.u); }} onPointerLeave={() => setHov(null)} onFocus={(e) => { if (e.target.matches(':focus-visible')) setHov(u.u); }} onBlur={() => setHov(null)} />
          ))}
          {V.hots.map((h, i) => <button key={i} className={h.cls} style={{ left: h.l, top: h.t, width: h.w, height: h.h }} aria-label={h.aria} title={h.aria} tabIndex={h.tab} onClick={h.pick} />)}
        </div>

        {tip ? (
          <div className="ps-tip" key={tip.u} aria-hidden="true" style={{ left: `clamp(148px, ${pct(tipX, VW)}, calc(100% - 148px))` }}>
            <span>{tip.name}</span>
            <small className="tnum">{V.sumTxt[tip.u]}</small>
          </div>
        ) : null}
        {tip ? <i className="ps-lead" key={tip.u + 'l'} style={{ left: pct(tipX, VW), height: `calc(${pct(tipY - Y0 + 6, VH)} - 70px)` }} /> : null}
      </div>
    </div>
      <div className={`ps-nav${zoom ? ' show' : ''}`}>
        <button onClick={zoomOut} tabIndex={zoom ? 0 : -1}>Whole plant</button>
        <button className="sq" onClick={() => step(-1)} tabIndex={zoom ? 0 : -1} aria-label="Previous stage"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg></button>
        <button className="sq" onClick={() => step(1)} tabIndex={zoom ? 0 : -1} aria-label="Next stage"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg></button>
      </div>

      <div className={`ps-start${zoom || touring ? ' hide' : ''}`}>
        <span>Select a stage to open its controls</span>
        <button onClick={follow} disabled={!flowing} tabIndex={zoom || touring ? -1 : 0}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5c3.5 4 6 7 6 10.200a6 6 0 0 1-12 0c0-3.200 2.5-6.200 6-10.200Z" /></svg>
          {flowing ? 'Follow the water' : 'No water moving through'}
        </button>
      </div>

      {touring && now && tour ? (
        <div className="ps-hud" role="group" aria-label="Following the water">
          <div className="row">
            <div className="txt" key={now.u} aria-live="polite"><strong>{now.name}</strong><span>{STORY[now.u]}</span></div>
            <dl className="tnum">
              <div><dt>Turbidity</dt><dd><span ref={ntu} /> NTU</dd></div>
              <div><dt>Free chlorine</dt><dd><span ref={cl} /></dd></div>
            </dl>
            <button onClick={playPause} aria-label={tour.play ? 'Pause' : 'Play'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={tour.play ? 'M9 6v12M15 6v12' : 'M8 5.5v13l10-6.5Z'} /></svg></button>
            <button onClick={() => setTour(null)} aria-label="Stop following"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
          </div>
          <div className="trk">
            <div className="bar" ref={bar} />
            {UNITS.map((u, i) => <button key={u.u} onClick={() => toStage(i)} aria-label={`Go to ${u.name}`} aria-current={i === tour.stage ? 'step' : undefined} title={u.name} />)}
          </div>
        </div>
      ) : null}
    </>
  );
}
