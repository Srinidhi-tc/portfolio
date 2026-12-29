/* StraboSpot iPad prototype: four switchable views on one 1366 x 1024 screen.
   Real: map, rock types, coordinates, elevations, contours, travel estimates (scripts/sf-geology).
   Placeholder: anything in [brackets], and the rock textures standing in for photos.
   Preview at /portfolio/strabo-ipad.html, optionally with #map, #compare, #gallery, #reach, #sync, #partners or #notes.
   ?still&step=n shows the bare screen frozen at one step of its loop, for exports. */
import React, { useEffect, useRef, useState } from "react";
import { SANS } from "./Space150CaseStudy";
import { Rock } from "./StraboSpotCaseStudy";
import SfGeologyMap, { INK, unit, type RockId } from "../../components/maps/SfGeologyMap";
import legacy from "../../assets/str6.jpg";
import outcrop from "../../assets/strabo-gallery/outcrop.webp";
import closeUp from "../../assets/strabo-gallery/close-up.webp";
import handSample from "../../assets/strabo-gallery/hand-sample.webp";
import rockKit from "../../assets/strabo-gallery/rock-kit.webp";
import headlands from "../../assets/strabo-gallery/headlands.webp";
import { BLUE, BOX, CENTRE, Demo, DIM, GLASS, H, Pin, Selected, ROCKS, SITES, VIEWBOX, W, coords, groundAt, reset, rockName, useReducedMotion, useSteps, type Site } from "./straboIpadKit";
import { Notes, Partners, Radar, Sync } from "./StraboSpotLoops";

/* ═════════ view 1 · workspace and map switcher ═════════ */

const MODES = [
  { id: "field", t: "StraboField", s: "Topo and stations", rocks: 0, structure: 0, contours: 1 },
  { id: "spot", t: "StraboSpot", s: "Faults and folds", rocks: 0.32, structure: 1, contours: 0 },
  { id: "geo", t: "StraboGeo", s: "Franciscan lithology", rocks: 1, structure: 0.3, contours: 0 },
] as const;

function Workspace({ open, picked }: { open: (s: Site) => void; picked: Site | null }) {
  const [m, setM] = useState(2);
  const [rock, setRock] = useState<RockId | null>(null);
  const [q, setQ] = useState("");
  const [at, setAt] = useState(CENTRE);
  const mode = MODES[m];
  useSteps([() => setM(0), () => setM(1), () => setM(2), () => setRock("sp"), () => setRock("ch"), () => setRock(null)], 2000);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = SITES.filter((s) => (!rock || s.u === rock) && words.every((w) => `${s.id} ${s.name} ${rockName(s.u)} ${s.bearing}`.toLowerCase().includes(w)));
  const on = new Set(shown.map((s) => s.id));
  return (
    <div style={{ position: "absolute", inset: 0 }} onPointerMove={(e) => {
      const b = e.currentTarget.getBoundingClientRect();
      setAt(groundAt(BOX.x + ((e.clientX - b.left) / b.width) * BOX.w, BOX.y + ((e.clientY - b.top) / b.height) * BOX.h));
    }} onPointerLeave={() => setAt(CENTRE)}>
      <SfGeologyMap viewBox={VIEWBOX} rocks={mode.rocks} structure={mode.structure} contours={mode.contours} hi={mode.id === "geo" ? rock : null} dim={0.3} />
      <svg viewBox={VIEWBOX} preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        {SITES.map((s) => <Pin key={s.id} s={s} faded={!on.has(s.id)} tag={mode.id === "field"} onOpen={() => open(s)} />)}
        {picked && on.has(picked.id) ? <Selected s={picked} /> : null}
      </svg>

      <div style={{ ...GLASS, position: "absolute", left: 20, top: 20, width: 240, borderRadius: 20, padding: 12, boxSizing: "border-box" }}>
        <label style={{ display: "flex", alignItems: "center", gap: 8, height: 44, padding: "0 12px", borderRadius: 12, background: "rgba(255,255,255,0.1)" }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={DIM} strokeWidth="1.6" strokeLinecap="round" aria-hidden><circle cx="7" cy="7" r="4.5" /><path d="M10.5 10.5 14 14" /></svg>
          <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search units, spots or azimuth" placeholder="Unit, spot or azimuth" style={{ font: "inherit", fontSize: 15, color: "#fff", background: "none", border: 0, outline: "none", width: "100%" }} />
        </label>
        <div style={{ fontSize: 13, color: DIM, margin: "14px 6px 4px" }}>Rock type</div>
        {ROCKS.map(({ u, t }) => (
          <button key={u} type="button" aria-pressed={rock === u} onClick={() => setRock(rock === u ? null : u)} style={{ ...reset, display: "flex", alignItems: "center", gap: 10, width: "100%", height: 44, padding: "0 8px", borderRadius: 10, fontSize: 14, whiteSpace: "nowrap", background: rock === u ? "rgba(255,255,255,0.16)" : "none" }}>
            <span style={{ width: 20, height: 20, borderRadius: 6, background: unit(u).color, border: "1px solid rgba(255,255,255,0.35)" }} />{t}
            <span style={{ marginLeft: "auto", color: DIM }}>{SITES.filter((s) => s.u === u).length}</span>
          </button>
        ))}
        <div style={{ borderTop: "1px solid rgba(255,255,255,0.12)", margin: "10px 6px 0", paddingTop: 10, fontSize: 13, color: DIM }}>{shown.length ? `${shown.length} of ${SITES.length} spots` : "No spots match. Try a rock or place name."}</div>
        <div className="ipad-scroll" style={{ maxHeight: 288, overflowY: "auto" }}>
          {shown.map((s) => (
            <button key={s.id} type="button" onClick={() => open(s)} style={{ ...reset, display: "block", width: "100%", minHeight: 48, padding: "6px 8px", borderRadius: 10 }}>
              <span style={{ display: "block", fontSize: 14, lineHeight: 1.25 }}>{s.name}</span>
              <span style={{ fontSize: 12, color: DIM }}>{s.id}, {s.elev} m</span>
            </button>
          ))}
        </div>
      </div>

      <div style={{ ...GLASS, position: "absolute", right: 20, top: 20, width: 250, borderRadius: 20, padding: "14px 18px", boxSizing: "border-box" }}>
        <div style={{ fontSize: 16, fontWeight: 600 }}>{coords(at.lat, at.lon)}</div>
        {[["Elevation", `${at.elev} m`], ["Datum", "WGS84"], ["Dataset", `SF Peninsula, ${SITES.length} spots`]].map(([a, b]) => (
          <div key={a} style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 13 }}><span style={{ color: DIM }}>{a}</span><span>{b}</span></div>
        ))}
      </div>

      <div role="group" aria-label="Map" style={{ ...GLASS, position: "absolute", left: "50%", bottom: 34, width: 600, marginLeft: -300, height: 68, borderRadius: 34, padding: 6, boxSizing: "border-box", display: "grid", gridTemplateColumns: "repeat(3, 1fr)" }}>
        <span aria-hidden style={{ position: "absolute", left: 6, top: 6, bottom: 6, width: 195.3, borderRadius: 28, background: "rgba(255,255,255,0.18)", transform: `translateX(${m * 100}%)`, transition: "transform 420ms cubic-bezier(0.3, 1.2, 0.4, 1)" }} />
        {MODES.map((x, i) => (
          <button key={x.id} type="button" aria-pressed={i === m} onClick={() => setM(i)} style={{ ...reset, position: "relative", textAlign: "center", borderRadius: 28 }}>
            <span style={{ display: "block", fontSize: 16, fontWeight: 600 }}>{x.t}</span>
            <span style={{ fontSize: 12.5, color: i === m ? "#E6E3DB" : DIM }}>{x.s}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ═════════ view 2 · before and after ═════════ */

const GROUPS: { u: RockId; x: number; y: number }[] = [
  { u: "ch", x: 440, y: 112 }, { u: "gs", x: 548, y: 228 }, { u: "ss", x: 520, y: 432 }, { u: "col", x: 325, y: 362 }, { u: "sp", x: 700, y: 172 },
];

function Compare() {
  const { step } = React.useContext(Demo);
  const still = useReducedMotion() || step !== null;
  const [p, setP] = useState(50);
  const [held, setHeld] = useState(still);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (held) return;
    let f = 0;
    const t0 = performance.now();
    const tick = (t: number) => { setP(50 + 38 * Math.sin((t - t0) / 1500)); f = requestAnimationFrame(tick); };
    f = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(f);
  }, [held]);
  const move = (e: React.PointerEvent) => {
    const b = box.current!.getBoundingClientRect();
    setP(Math.min(97, Math.max(3, ((e.clientX - b.left) / b.width) * 100)));
  };
  const k = 2.62; // the slide's map crop, scaled to fill the screen
  const tag: React.CSSProperties = { ...GLASS, position: "absolute", top: 24, borderRadius: 16, padding: "12px 18px" };
  return (
    <div ref={box} style={{ position: "absolute", inset: 0, touchAction: "none", cursor: "ew-resize", userSelect: "none" }} onPointerDown={(e) => { setHeld(true); e.currentTarget.setPointerCapture(e.pointerId); move(e); }} onPointerMove={(e) => { if (e.buttons) move(e); }}>
      <SfGeologyMap viewBox={VIEWBOX} structure={0.25} />
      {GROUPS.map((g) => (
        <div key={g.u} style={{ ...GLASS, position: "absolute", left: `${((g.x - BOX.x) / BOX.w) * 100}%`, top: `${((g.y - BOX.y) / BOX.h) * 100}%`, transform: "translate(-50%, -50%)", display: "flex", alignItems: "center", gap: 9, borderRadius: 22, padding: "9px 15px 9px 10px", fontSize: 16, fontWeight: 600, whiteSpace: "nowrap" }}>
          <span style={{ width: 22, height: 22, borderRadius: "50%", background: unit(g.u).color, border: "2px solid #fff" }} />{rockName(g.u)}<span style={{ color: DIM }}>{SITES.filter((s) => s.u === g.u).length}</span>
        </div>
      ))}
      <div style={{ ...tag, right: 24 }}>
        <div style={{ fontSize: 17, fontWeight: 600 }}>After</div>
        <div style={{ fontSize: 13, color: DIM }}>San Francisco, spots grouped by rock</div>
      </div>
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#6FC8EE", clipPath: `inset(0 ${100 - p}% 0 0)` }}>
        <img src={legacy} alt="Legacy StraboSpot search map with overlapping file names" draggable={false} style={{ position: "absolute", maxWidth: "none", width: 1500 * k, height: 844 * k, left: -80 * k, top: -170 * k, borderRadius: 0 }} />
        <div style={{ ...tag, left: 24 }}>
          <div style={{ fontSize: 17, fontWeight: 600 }}>Before</div>
          <div style={{ fontSize: 13, color: DIM }}>Legacy search map, western US</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: `${p}%`, top: 0, bottom: 0, width: 3, marginLeft: -1.5, background: "#fff", boxShadow: "0 0 12px rgba(0,0,0,0.35)" }}>
        <div role="slider" tabIndex={0} aria-label="Compare before and after" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p)} onKeyDown={(e) => {
          const d = e.key === "ArrowLeft" ? -4 : e.key === "ArrowRight" ? 4 : 0;
          if (d) { e.preventDefault(); setHeld(true); setP((v) => Math.min(97, Math.max(3, v + d))); }
        }} style={{ position: "absolute", left: -26.5, top: "50%", width: 56, height: 56, marginTop: -28, borderRadius: "50%", background: "#fff", display: "grid", placeItems: "center", boxShadow: "0 6px 20px rgba(0,0,0,0.35)" }}>
          <svg width="26" height="16" viewBox="0 0 26 16" fill="none" stroke={INK.navy} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M8 2 2 8l6 6M18 2l6 6-6 6" /></svg>
        </div>
      </div>
      <div style={{ ...GLASS, position: "absolute", left: "50%", bottom: 40, transform: "translateX(-50%)", borderRadius: 24, padding: "12px 22px", fontSize: 16, whiteSpace: "nowrap" }}><b>[68%]</b> fewer elements on screen</div>
    </div>
  );
}

/* ═════════ view 3 · outcrop gallery ═════════ */

/* Photos were collected from the web: sample images, not taken at these spots. Clear rights before publishing. */
type Photo = { t: string; src?: string; alt?: string; at?: string };
const SHOTS: Photo[] = [
  { t: "Outcrop", src: outcrop, alt: "Grey gravel and broken rock slope under a cloudy sky", at: "50% 38%" },
  { t: "Hand lens", src: closeUp, alt: "Loose grey stones with a US quarter for scale", at: "50% 55%" },
  { t: "Hand sample", src: handSample, alt: "Two hands holding small grey stones and sand", at: "50% 50%" },
  { t: "Rock kit", src: rockKit, alt: "Labelled tubs of limestone, basalt and gabbro samples", at: "50% 62%" },
  { t: "Thin section 40×" },
  { t: "Landscape", src: headlands, alt: "Coastal hills with the Golden Gate Bridge in fog" },
  { t: "Field context" },
];
const LENS = 1, THIN = 4, MAP = SHOTS.length - 1;
/* 5 cm on the close-up: the quarter is 24.26 mm and 118 px wide in a 1280 px photo shown 1150 px wide */
const FIVE_CM = Math.round((118 * (1150 / 1280) * 50) / 24.26);

function Shot({ s, i, big }: { s: Site; i: number; big?: boolean }) {
  const x = SHOTS[i];
  if (x.src) return <img src={x.src} alt={big ? x.alt : ""} draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", maxWidth: "none", objectFit: "cover", objectPosition: x.at, borderRadius: 0 }} />;
  if (i === MAP) return <SfGeologyMap viewBox={`${s.x - 64} ${s.y - 44} 128 88`} labels={false} credit={!!big} line={0.5} spots={[{ x: s.x, y: s.y, u: s.u }]} />;
  return (
    <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", background: "#0C0D0F" }}>
      <Rock u={s.u} seed={23} style={{ height: "94%", aspectRatio: "1", borderRadius: "50%", filter: "saturate(1.7) contrast(1.2)" }} />
    </div>
  );
}

function Gallery({ s, close, partners }: { s: Site; close: () => void; partners?: boolean }) {
  const foot = partners ? 336 : 146;
  const [i, setI] = useState(0);
  const [note, setNote] = useState(false);
  useSteps(partners ? [0, 0, LENS, 2, THIN, THIN].map((k) => () => setI(k)) : SHOTS.map((_, k) => () => setI(k)), 2000);
  const { embed } = React.useContext(Demo);
  const root = useRef<HTMLDivElement>(null);
  const go = (d: number) => setI((v) => (v + d + SHOTS.length) % SHOTS.length);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (embed && !root.current?.contains(document.activeElement)) return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); go(1); }
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); go(-1); }
      else if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [close, embed]);
  const arrow = (d: number): React.CSSProperties => ({ ...reset, ...GLASS, position: "absolute", top: "50%", marginTop: -26, [d < 0 ? "left" : "right"]: 18, width: 52, height: 52, borderRadius: "50%", display: "grid", placeItems: "center" });
  return (
    <div ref={root} style={{ position: "absolute", inset: 0, background: "#121316", color: "#F4F2EC" }}>
      <div style={{ position: "absolute", left: 24, right: 24, top: 18, height: 60, display: "flex", alignItems: "center", gap: 16 }}>
        <button type="button" onClick={close} style={{ ...reset, display: "flex", alignItems: "center", gap: 8, height: 44, padding: "0 16px 0 10px", borderRadius: 22, background: "rgba(255,255,255,0.1)", fontSize: 16 }}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 4 6 10l6 6" /></svg>Map
        </button>
        <div>
          <div style={{ fontSize: 21, fontWeight: 600 }}>{s.name}</div>
          <div style={{ fontSize: 14, color: DIM }}>{s.id}, {rockName(s.u).toLowerCase()}</div>
        </div>
        <div style={{ marginLeft: "auto", textAlign: "right", fontSize: 14 }}>{coords(s.lat, s.lon)}<div style={{ color: DIM }}>{s.elev} m</div></div>
      </div>

      <div style={{ position: "absolute", left: 24, top: 94, width: 148, bottom: foot, display: "flex", flexDirection: "column", gap: 12 }}>
        {SHOTS.map((x, k) => (
          <button key={x.t} type="button" aria-pressed={k === i} onClick={() => setI(k)} style={{ ...reset, flex: 1, position: "relative", overflow: "hidden", borderRadius: 14, outline: k === i ? `3px solid ${BLUE}` : "1px solid rgba(255,255,255,0.14)", outlineOffset: k === i ? 2 : 0 }}>
            <Shot s={s} i={k} />
            <span style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "22px 10px 8px", fontSize: 13, fontWeight: 600, color: "#fff", background: "linear-gradient(transparent, rgba(0,0,0,0.78))" }}>{x.t}</span>
          </button>
        ))}
      </div>

      <div style={{ position: "absolute", left: 192, right: 24, top: 94, bottom: foot, overflow: "hidden", borderRadius: 18 }}>
        <div key={i} className="ipad-fade" style={{ position: "absolute", inset: 0 }}><Shot s={s} i={i} big /></div>
        <div style={{ ...GLASS, position: "absolute", left: 18, top: 18, borderRadius: 12, padding: "9px 14px", fontSize: 14 }}>{i === MAP ? "Real map, close up" : i === THIN ? "Stand-in image, photo to come" : "Sample photo, not from this spot"}</div>
        {i === 0 ? <div style={{ ...GLASS, position: "absolute", right: 18, top: 18, borderRadius: 12, padding: "9px 14px", fontSize: 15 }}>[N34°W / 62°NE]</div> : null}
        {i === LENS ? (
          <div style={{ ...GLASS, position: "absolute", left: 18, bottom: 18, borderRadius: 12, padding: "11px 14px" }}>
            <div style={{ width: FIVE_CM, height: 8, boxSizing: "border-box", border: "1.5px solid #fff", background: "linear-gradient(90deg, #fff 20%, transparent 20% 40%, #fff 40% 60%, transparent 60% 80%, #fff 80%)" }} />
            <div style={{ marginTop: 5, fontSize: 13 }}>5 cm, measured from the coin</div>
          </div>
        ) : null}
        <button type="button" aria-label="Previous image" onClick={() => go(-1)} style={arrow(-1)}><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4 6 10l6 6" /></svg></button>
        <button type="button" aria-label="Next image" onClick={() => go(1)} style={arrow(1)}><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m8 4 6 6-6 6" /></svg></button>
      </div>

      <div style={{ position: "absolute", left: 24, right: 24, bottom: foot - 112, height: 94, display: "flex", alignItems: "center", gap: 26, padding: "0 24px", boxSizing: "border-box", borderRadius: 18, background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)" }}>
        <div>
          <div style={{ fontSize: 16, fontWeight: 600 }}>Dr. Doug</div>
          <div style={{ fontSize: 14, color: DIM }}>StraboSpot leadership</div>
        </div>
        <button type="button" onClick={() => setNote(true)} style={{ ...reset, marginLeft: "auto", height: 48, padding: "0 22px", borderRadius: 24, background: "#2563EB", color: "#fff", fontSize: 16, fontWeight: 600 }}>Export field notes PDF</button>
        <div role="status" style={{ position: "absolute", right: 0, bottom: 104 }}>{note ? <div style={{ ...GLASS, borderRadius: 14, padding: "12px 18px", fontSize: 15 }}>Prototype only, no PDF is made yet</div> : null}</div>
      </div>
      {partners ? <Partners chemistry={i >= 2 && i <= THIN} /> : null}
    </div>
  );
}

/* ═════════ shell ═════════ */

const VIEWS = [["map", "Workspace"], ["compare", "Before and after"], ["gallery", "Gallery"], ["reach", "Compass"], ["sync", "Offline"], ["partners", "Partners"], ["notes", "Field notes"]] as const;
export type View = (typeof VIEWS)[number][0];

/** The bare 1366 x 1024 screen, scaled by k. `embed` keeps arrow keys to the screen that has focus. */
export function IpadScreen({ view, show, play, step = null, k, embed, onTake }: { view: View; show: (v: View) => void; play: boolean; step?: number | null; k: number; embed?: boolean; onTake: () => void }) {
  const [site, setSite] = useState(SITES.find((s) => s.id === "SF-14")!);
  const [picked, setPicked] = useState<Site | null>(null); // the spot last opened from the map
  const now = useRef(show);
  now.current = show;
  const close = React.useCallback(() => now.current("map"), []);
  const demo = React.useMemo(() => ({ play, step, embed }), [play, step, embed]);
  return (
    <>
      <style>{`
        @keyframes ipadFade { from { opacity: 0 } }
        .ipad-fade { animation: ipadFade 320ms ease }
        @keyframes ipadPulse { from { transform: scale(1); opacity: 0.9 } to { transform: scale(2); opacity: 0 } }
        .ipad-pulse { animation: ipadPulse 1.5s ease-out infinite; transform-box: fill-box; transform-origin: center }
        .ipad-pin:focus { outline: none } .ipad-pin:focus-visible .ring, .ipad-pin:hover .ring { stroke: ${BLUE}; stroke-width: 3 }
        .ipad-scroll { scrollbar-width: thin; scrollbar-color: rgba(255,255,255,0.3) transparent }
        .ipad button:focus-visible, .ipad label:focus-within, .ipad [role=slider]:focus-visible { outline: 3px solid ${BLUE}; outline-offset: 2px }
        .ipad-still *, .ipad-still { animation: none !important; transition: none !important }
        @media (prefers-reduced-motion: reduce) { .ipad *, .ipad { animation: none !important; transition: none !important } }
      `}</style>
      <Demo.Provider value={demo}>
        <div className={step !== null ? "ipad ipad-still" : "ipad"} onPointerDown={onTake} onKeyDown={onTake} style={{ position: "relative", width: W, height: H, overflow: "hidden", transform: `scale(${k})`, transformOrigin: "0 0", background: "#121316" }}>
          {view === "map" ? <Workspace picked={picked} open={(s) => { setSite(s); setPicked(s); show("gallery"); }} /> : view === "compare" ? <Compare /> : view === "gallery" ? <Gallery key={site.id} s={site} close={close} /> : view === "partners" ? <Gallery key="partners" s={SITES.find((s) => s.id === "SF-14")!} close={close} partners /> : view === "reach" ? <Radar /> : view === "sync" ? <Sync /> : <Notes />}
          <div aria-hidden style={{ position: "absolute", left: "50%", bottom: 9, width: 380, height: 5, marginLeft: -190, borderRadius: 3, background: view === "gallery" || view === "partners" || view === "notes" ? "rgba(255,255,255,0.7)" : "rgba(20,21,24,0.75)", pointerEvents: "none" }} />
        </div>
      </Demo.Provider>
    </>
  );
}

export default function StraboSpotIpad() {
  const first = window.location.hash.slice(1) as View;
  const url = new URLSearchParams(window.location.search);
  const still = url.has("still");
  const step = still && url.has("step") ? Number(url.get("step")) : null;
  const [play, setPlay] = useState(false);
  const [view, setView] = useState<View>(VIEWS.some(([v]) => v === first) ? first : "map");
  const [k, setK] = useState(1);
  useEffect(() => {
    const fit = () => setK(still ? 1 : Math.min((window.innerWidth - 24) / W, (window.innerHeight - 88) / H));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [still]);
  const show = (v: View) => { setView(v); window.history.replaceState(null, "", `#${v}`); };
  return (
    <div style={{ minHeight: "100vh", background: "#000", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, fontFamily: SANS, fontVariantNumeric: "tabular-nums" }}>
      <div style={{ width: W * k, height: H * k }}>
        <IpadScreen view={view} show={show} play={play} step={step} k={k} onTake={() => setPlay(false)} />
      </div>
      {/* outside the iPad screen, so it stays out of recordings */}
      {still ? null : <nav aria-label="Prototype views" style={{ display: "flex", gap: 4 }}>
        {VIEWS.map(([v, t]) => <button key={v} type="button" aria-pressed={view === v} onClick={() => show(v)} style={{ ...reset, height: 44, padding: "0 16px", borderRadius: 22, fontSize: 14, color: view === v ? "#fff" : "#A8A49B", background: view === v ? "#2A2C32" : "none" }}>{t}</button>)}
        <button type="button" aria-pressed={play} onClick={() => setPlay((p) => !p)} style={{ ...reset, height: 44, padding: "0 18px", marginLeft: 12, borderRadius: 22, fontSize: 14, fontWeight: 600, color: "#fff", background: "#2563EB" }}>{play ? "Stop loop" : "Play loop"}</button>
      </nav>}
    </div>
  );
}
