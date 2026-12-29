/* StraboSpot iPad prototype, cards 08, 09, 10 and 13.
   Measured: travel from San Bruno Station (scripts/sf-geology/station.py), map tile sizes (132 OpenFreeMap vector tiles,
   zoom 10 to 14, covering this map: 12.8 MB raw, 8.2 MB gzipped), photo file sizes.
   Placeholder: anything in [brackets]. Partners are unnamed because no company has agreed to anything. */
import React, { useContext, useEffect, useRef, useState } from "react";
import { RIM, vivid } from "../../components/maps/SfGeologyMap";
import { Rock } from "./StraboSpotCaseStudy";
import SfGeologyMap, { INK, unit } from "../../components/maps/SfGeologyMap";
import station from "../../data/sfStation.json";
import outcrop from "../../assets/strabo-gallery/outcrop.webp";
import closeUp from "../../assets/strabo-gallery/close-up.webp";
import handSample from "../../assets/strabo-gallery/hand-sample.webp";
import rockKit from "../../assets/strabo-gallery/rock-kit.webp";
import { BLUE, Demo, DIM, GLASS, Pin, Selected, SITES, VIEWBOX, compass16, reset, rockName, useSteps, type Site } from "./straboIpadKit";

const AMBER = "#F5B041";
const Tick = ({ c = "#4ADE80", s = 20 }: { c?: string; s?: number }) => <svg width={s} height={s} viewBox="0 0 20 20" fill="none" stroke={c} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m4 10.5 4 4 8-9" /></svg>;
const cover: React.CSSProperties = { width: "100%", height: "100%", maxWidth: "none", objectFit: "cover", borderRadius: 0, display: "block" };

/* ═════════ card 08 · travel time and compass ═════════ */

type Leg = { id: string; bearing: number; drive: [number, number] | null; hike: [number, number] | null };
const LEGS = station.spots as unknown as Leg[];
const legOf = (id: string) => LEGS.find((l) => l.id === id)!;
const S0 = station.start;
const NEAR = { x: 190, y: 20, w: 800, h: 600 }; // map frame shifted east, so Hunters Point clears the compass
const NEARBOX = `${NEAR.x} ${NEAR.y} ${NEAR.w} ${NEAR.h}`;
const MI = (d: number) => (d * 21.49) / 1000 / 1.609344; // map units to miles
const LIMITS = ["15", "30", "45"] as const;
type Limit = (typeof LIMITS)[number];

function CompassDial({ s, reach, onPick }: { s: Site; reach: (x: Site) => boolean; onPick: (id: string) => void }) {
  const [face, setFace] = useState(0); // which way the iPad points
  const drag = useRef<number | null>(null);
  const R = 104, far = 9.5; // miles at the rim
  const b = legOf(s.id).bearing;
  const off = ((b - face + 540) % 360) - 180;
  const at = (e: React.PointerEvent<SVGSVGElement>) => { const q = e.currentTarget.getBoundingClientRect(); return (Math.atan2(e.clientX - q.left - q.width / 2, -(e.clientY - q.top - q.height / 2)) * 180) / Math.PI; };
  const turn = (d: number) => setFace((f) => (f + d + 360) % 360);
  useEffect(() => setFace(0), [s.id]);
  return (
    <>
      <svg viewBox="-125 -125 250 250" width="250" height="250" role="slider" tabIndex={0} aria-label="Direction the iPad is facing" aria-valuemin={0} aria-valuemax={359} aria-valuenow={Math.round(face)} aria-valuetext={`${Math.round(face)} degrees`} style={{ display: "block", margin: "0 auto", touchAction: "none", cursor: "grab" }}
        onPointerDown={(e) => { drag.current = at(e) + face; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { if (drag.current !== null && e.buttons) setFace((drag.current - at(e) + 720) % 360); }}
        onPointerUp={() => { drag.current = null; }}
        onKeyDown={(e) => { const d = e.key === "ArrowRight" ? 5 : e.key === "ArrowLeft" ? -5 : 0; if (d) { e.preventDefault(); turn(d); } }}>
        <circle r="118" fill="#0E1013" stroke="rgba(255,255,255,0.2)" />
        <g style={{ transform: `rotate(${-face}deg)`, transition: drag.current === null ? "transform 420ms ease" : "none" }}>
          {[3, 6].map((m) => <circle key={m} r={(m / far) * R} fill="none" stroke="rgba(255,255,255,0.14)" />)}
          {Array.from({ length: 72 }, (_, i) => <path key={i} d={`M0,-117V${i % 6 ? -112 : -107}`} transform={`rotate(${i * 5})`} stroke={i % 6 ? "rgba(255,255,255,0.35)" : "#fff"} strokeWidth="1.2" />)}
          {["N", "E", "S", "W"].map((c, i) => <text key={c} transform={`rotate(${i * 90}) translate(0 -91) rotate(${-i * 90 + face})`} textAnchor="middle" dominantBaseline="central" fontSize="16" fontWeight="700" fill={i ? "#fff" : "#FF6B5E"}>{c}</text>)}
          <g style={{ transform: `rotate(${b}deg)`, transition: "transform 420ms ease" }}><path d="M0,-6V-78" stroke={BLUE} strokeWidth="2.5" /><path d="M0,-88 8,-70H-8Z" fill={BLUE} /></g>
          {SITES.map((x) => {
            const d = Math.min(MI(Math.hypot(x.x - S0.x, x.y - S0.y)) / far, 0.97) * R, t = (legOf(x.id).bearing * Math.PI) / 180;
            return <circle key={x.id} cx={d * Math.sin(t)} cy={-d * Math.cos(t)} r={x.id === s.id ? 6 : 4} fill={unit(x.u).color} stroke={x.id === s.id ? "#fff" : "#0E1013"} strokeWidth="1.6" opacity={reach(x) ? 1 : 0.35} style={{ cursor: "pointer" }} onClick={() => onPick(x.id)} />;
          })}
        </g>
        <circle r="5" fill="#fff" />
        <path d="M0,-124 6,-114H-6Z" fill="#fff" />
      </svg>
      <div style={{ textAlign: "center", fontSize: 14, color: DIM, marginTop: 8 }}>{Math.abs(off) < 3 ? "You are facing it" : `Turn ${Math.round(Math.abs(off))}° ${off > 0 ? "right" : "left"} to face it`}</div>
    </>
  );
}

export function Radar() {
  const [lim, setLim] = useState<Limit>("15");
  const [id, setId] = useState("SF-14");
  const s = SITES.find((x) => x.id === id)!;
  const leg = legOf(id);
  const ok = (x: Site) => !!legOf(x.id).drive && legOf(x.id).drive![0] <= +lim;
  const n = SITES.filter(ok).length;
  useSteps([() => { setLim("15"); setId("SF-14"); }, () => setLim("30"), () => setId("SF-07"), () => { setLim("15"); setId("SF-12"); }, () => setId("SF-11")], 2200);
  const area = station.iso.drive[lim], walk = station.iso.hike[lim];
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <SfGeologyMap viewBox={NEARBOX} rocks={0.75} structure={0}>
        <path key={lim} className="ipad-fade" d={`M0,0H1000V760H0Z${area}`} fill="#12151B" fillOpacity="0.42" fillRule="evenodd" />
        <path key={`d${lim}`} className="ipad-fade" d={area} fill={BLUE} fillOpacity="0.1" fillRule="evenodd" stroke="#2563EB" strokeWidth="1.8" strokeLinejoin="round" />
        <path key={`h${lim}`} className="ipad-fade" d={walk} fill={AMBER} fillOpacity="0.3" fillRule="evenodd" stroke="#C77700" strokeWidth="1.8" strokeLinejoin="round" />
        <path d={`M${S0.x},${S0.y}L${s.x},${s.y}`} stroke="#fff" strokeWidth="4" strokeOpacity="0.8" />
        <path d={`M${S0.x},${S0.y}L${s.x},${s.y}`} stroke="#2563EB" strokeWidth="1.8" strokeDasharray="5 4" />
      </SfGeologyMap>
      <svg viewBox={NEARBOX} preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        {SITES.map((x) => <Pin key={x.id} s={x} faded={!ok(x) && x.id !== id} onOpen={() => setId(x.id)} />)}
        <Selected key={id} s={s} />
      </svg>
      <div style={{ ...GLASS, position: "absolute", left: 690, bottom: 20, borderRadius: 16, padding: "10px 16px", fontSize: 15, fontWeight: 600, whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 9 }}>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="#8DB8FF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M7 2v10M3 8l4 4 4-4" /></svg>San Bruno Station, {MI(S0.y - NEAR.y - NEAR.h).toFixed(1)} mi south
      </div>

      <div style={{ ...GLASS, position: "absolute", right: 20, top: 20, width: 290, borderRadius: 24, padding: "18px 20px", boxSizing: "border-box" }}>
        <div style={{ fontSize: 19, fontWeight: 600 }}>{s.name}</div>
        <div style={{ fontSize: 14, color: DIM, margin: "2px 0 14px" }}>{s.id}, {rockName(s.u).toLowerCase()}</div>
        <CompassDial s={s} reach={ok} onPick={setId} />
        {[["Direction", `${leg.bearing}° ${compass16(leg.bearing)}`], ["By road", `${leg.drive![1]} mi`], ["Drive", `${leg.drive![0]} min`]].map(([a, v]) => (
          <div key={a} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderTop: "1px solid rgba(255,255,255,0.12)", marginTop: 10, paddingTop: 10 }}><span style={{ fontSize: 15, color: DIM }}>{a}</span><span style={{ fontSize: 19, fontWeight: 600 }}>{v}</span></div>
        ))}
      </div>

      <div style={{ ...GLASS, position: "absolute", left: 20, bottom: 34, width: 316, borderRadius: 26, padding: 14, boxSizing: "border-box" }}>
        <div role="group" aria-label="Time limit" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 4 }}>
          {LIMITS.map((x) => <button key={x} type="button" aria-pressed={lim === x} onClick={() => setLim(x)} style={{ ...reset, height: 48, borderRadius: 24, textAlign: "center", fontSize: 17, fontWeight: 600, background: lim === x ? "#2563EB" : "none", color: lim === x ? "#fff" : "#E6E3DB", transition: "background 200ms ease" }}>{x} min</button>)}
        </div>
        <div role="status" style={{ margin: "14px 8px 0", fontSize: 18, fontWeight: 600 }}>{n === SITES.length ? `All ${n}` : `${n} of ${SITES.length}`} outcrops in reach</div>
        <div style={{ display: "flex", gap: 18, margin: "8px 8px 0", fontSize: 14, color: DIM }}>
          {[["Drive", BLUE], ["Hike", AMBER]].map(([t, c]) => <span key={t} style={{ display: "flex", alignItems: "center", gap: 7 }}><span style={{ width: 14, height: 14, borderRadius: 4, border: `2px solid ${c}`, boxSizing: "border-box" }} />{t}</span>)}
        </div>
        <div style={{ margin: "8px 8px 2px", fontSize: 13, color: DIM }}>Estimated, no live traffic</div>
      </div>
    </div>
  );
}

/* ═════════ card 09 · offline and reconnect ═════════ */

const QUEUE = [
  { t: "Outcrop photo", spot: "SF-08", src: outcrop, kb: 460 }, { t: "Close-up photo", spot: "SF-08", src: closeUp, kb: 523 },
  { t: "Hand sample photo", spot: "SF-09", src: handSample, kb: 145 }, { t: "Rock kit photo", spot: "SF-10", src: rockKit, kb: 76 },
];
const RAW = 12.8, PACKED = 8.2;

/* n: 0 online, 1 to 4 photos captured offline, 5 waiting, 6 to 9 uploading, 10 merging, 11 done */
export function Sync() {
  const { play, step } = useContext(Demo);
  const [n, setN] = useState(step ?? 0);
  useEffect(() => {
    if (step !== null) return;
    const wait = n === 0 ? (play ? 1800 : 0) : n === 5 ? (play ? 2400 : 0) : n === 11 ? (play ? 3200 : 0) : 850;
    if (!wait) return;
    const t = setTimeout(() => setN((n + 1) % 12), wait);
    return () => clearTimeout(t);
  }, [n, play, step]);
  const off = n >= 1 && n <= 5;
  const got = Math.min(n, 4), sent = Math.max(0, Math.min(n - 6, 4));
  const list = QUEUE.slice(0, n === 0 ? 0 : got);
  const left = list.slice(sent), size = left.reduce((a, q) => a + q.kb, 0);
  const spots = SITES.filter((s) => ["SF-08", "SF-09", "SF-10"].includes(s.id));
  const [vx, vy, vw, vh] = [400, 330, 240, 180];
  const row: React.CSSProperties = { borderTop: "1px solid rgba(255,255,255,0.12)", marginTop: 16, paddingTop: 14 };
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <SfGeologyMap viewBox={`${vx} ${vy} ${vw} ${vh}`} rocks={0.55} structure={0.5} contours={1} labels={false} line={0.5} />
      {spots.map((s) => {
        const mine = list.map((q, i) => ({ q, i })).filter(({ q }) => q.spot === s.id);
        return (
          <div key={s.id} style={{ position: "absolute", left: `${((s.x - vx) / vw) * 100}%`, top: `${((s.y - vy) / vh) * 100}%` }}>
            <span style={{ position: "absolute", left: -13, top: -13, width: 26, height: 26, borderRadius: "50%", background: vivid(s.u), boxShadow: `0 0 0 1.5px ${RIM}, 0 0 0 4px #FFFFFF` }} />
            <span style={{ position: "absolute", left: 24, top: -15, background: INK.navy, color: "#fff", borderRadius: 8, padding: "5px 10px", fontSize: 15, fontWeight: 600, whiteSpace: "nowrap" }}>{s.id}</span>
            <div style={{ position: "absolute", left: -15, top: 28, display: "flex", gap: 8 }}>
              {mine.map(({ q, i }) => <div key={q.t} className="ipad-fade" style={{ position: "relative", width: 84, height: 84, borderRadius: 12, overflow: "hidden", outline: `3px solid ${i < sent ? "#4ADE80" : AMBER}`, flexShrink: 0 }}><img src={q.src} alt="" style={cover} /></div>)}
            </div>
          </div>
        );
      })}

      <div role="status" style={{ ...GLASS, position: "absolute", left: 20, top: 20, height: 56, padding: "0 20px", borderRadius: 28, display: "flex", alignItems: "center", gap: 14, fontSize: 17, fontWeight: 600, borderColor: off ? "rgba(245,176,65,0.7)" : "rgba(255,255,255,0.12)" }}>
        <svg width="24" height="18" viewBox="0 0 24 18" aria-hidden>{[0, 1, 2, 3].map((i) => <rect key={i} x={i * 6} y={12 - i * 4} width="4" height={6 + i * 4} rx="1" fill={off ? "rgba(255,255,255,0.25)" : "#fff"} />)}</svg>
        {off ? <span style={{ color: AMBER }}>No signal{list.length ? `, ${list.length} ${list.length > 1 ? "photos" : "photo"} waiting, ${(size / 1000).toFixed(1)} MB` : ""}</span> : n >= 6 && n < 11 ? "Signal is back, uploading" : n === 11 ? "Everything is uploaded" : "Online"}
      </div>

      <div style={{ ...GLASS, position: "absolute", right: 20, top: 20, width: 400, borderRadius: 24, padding: 20, boxSizing: "border-box" }}>
        <div role="group" aria-label="Connection" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4, padding: 4, borderRadius: 26, background: "rgba(255,255,255,0.08)" }}>
          {[["Go offline", 1, off], ["Reconnect", 6, !off]].map(([t, to, on]) => (
            <button key={t as string} type="button" aria-pressed={on as boolean} onClick={() => setN(to === 6 && !off ? n : (to as number))} style={{ ...reset, height: 46, borderRadius: 23, textAlign: "center", fontSize: 16, fontWeight: 600, background: on ? (t === "Go offline" ? AMBER : "#2563EB") : "none", color: on && t === "Go offline" ? "#241700" : "#fff" }}>{t as string}</button>
          ))}
        </div>

        <div style={{ ...row, borderTop: 0, marginTop: 6 }}>
          <div style={{ fontSize: 17, fontWeight: 600 }}>{n === 0 ? "Nothing waiting" : n === 11 ? "Uploaded" : off ? "Waiting on this iPad" : "Uploading"}</div>
          {QUEUE.map((q, i) => {
            const state = i >= list.length ? "empty" : i < sent ? "sent" : n >= 6 && i === sent ? "now" : "wait";
            return (
              <div key={q.t} style={{ display: "flex", alignItems: "center", gap: 12, height: 58, opacity: state === "empty" ? 0.35 : 1, transition: "opacity 300ms ease" }}>
                <span style={{ width: 42, height: 42, borderRadius: 9, overflow: "hidden", background: "rgba(255,255,255,0.12)", flexShrink: 0 }}>{state === "empty" ? null : <img src={q.src} alt="" style={cover} />}</span>
                <span style={{ flex: 1 }}>
                  <span style={{ display: "block", fontSize: 15, fontWeight: 500 }}>{q.t}</span>
                  <span style={{ fontSize: 13, color: DIM }}>{q.spot}, {q.kb} KB</span>
                </span>
                {state === "sent" ? <Tick /> : <span style={{ fontSize: 13, color: state === "now" ? "#8DB8FF" : DIM }}>{state === "now" ? "Uploading" : state === "wait" ? "Saved" : ""}</span>}
              </div>
            );
          })}
        </div>

        <div style={row}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 17, fontWeight: 600 }}><span>Map saved for offline</span><span>132 tiles</span></div>
          {[["As data", RAW, "rgba(255,255,255,0.35)"], ["Compressed", PACKED, BLUE]].map(([t, mb, c]) => (
            <div key={t as string} style={{ display: "grid", gridTemplateColumns: "96px 1fr 66px", alignItems: "center", marginTop: 10, fontSize: 14 }}>
              <span style={{ color: DIM }}>{t}</span><span style={{ height: 10, borderRadius: 3, width: `${((mb as number) / RAW) * 100}%`, background: c as string }} /><span style={{ textAlign: "right" }}>{(mb as number).toFixed(1)} MB</span>
            </div>
          ))}
        </div>

        <div style={row}>
          <div style={{ fontSize: 17, fontWeight: 600 }}>SF-08 was edited by two people</div>
          {[["Your photo", "Outcrop"], ["[Teammate]’s note", "[Fresh surface on the east side]"]].map(([a, v]) => (
            <div key={a} style={{ display: "flex", alignItems: "center", gap: 10, minHeight: 34, fontSize: 14 }}><span style={{ width: 128, color: DIM }}>{a}</span><span style={{ flex: 1 }}>{v}</span>{n === 11 ? <Tick s={17} /> : null}</div>
          ))}
          <div style={{ marginTop: 6, fontSize: 14, fontWeight: 600, color: n === 11 ? "#4ADE80" : DIM }}>{n === 11 ? "Both edits kept" : "Merged when the signal is back"}</div>
        </div>
      </div>
    </div>
  );
}

/* ═════════ card 10 · partner offers, shown under the gallery ═════════ */

const OFFERS = [
  { id: "field", by: "[Compass maker]", big: "[Field course grant]", d: "Compasses for a university class", code: "[CODE]", why: "Shown with outcrop readings" },
  { id: "lab", by: "[XRF lab partner]", big: "[20%] off rock chemistry", d: "For university lab work", code: "STRABO-SF", why: "Shown with samples and thin sections" },
];

export function Partners({ chemistry }: { chemistry: boolean }) {
  const [saved, setSaved] = useState<string[]>([]);
  const [why, setWhy] = useState(false);
  const save = (id: string) => setSaved((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id]));
  useSteps([() => { setSaved([]); setWhy(false); }, () => setSaved(["field"]), () => {}, () => {}, () => setSaved(["field", "lab"]), () => setWhy(true)], 2000);
  return (
    <div style={{ position: "absolute", left: 24, right: 24, bottom: 34, height: 172 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: 44 }}>
        <span style={{ fontSize: 16, fontWeight: 600 }}>Offers from sponsors</span>
        <button type="button" aria-expanded={why} onClick={() => setWhy(!why)} style={{ ...reset, height: 44, padding: "0 4px", fontSize: 15, color: "#8DB8FF" }}>{why ? "Hide" : "Why am I seeing this?"}</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {OFFERS.map((o) => {
          const on = (o.id === "lab") === chemistry, has = saved.includes(o.id);
          return (
            <div key={o.id} style={{ position: "relative", height: 124, display: "flex", borderRadius: 14, color: "#1B1A17", background: "#F3EEE3", opacity: on ? 1 : 0.86, transition: "opacity 300ms ease", WebkitMask: "radial-gradient(circle 11px at calc(100% - 168px) 0, #0000 98%, #000) top / 100% 51% no-repeat, radial-gradient(circle 11px at calc(100% - 168px) 100%, #0000 98%, #000) bottom / 100% 51% no-repeat" }}>
              <div style={{ flex: 1, padding: "14px 20px" }}>
                <div style={{ fontSize: 14, color: "#5C574D" }}>{o.by}</div>
                <div style={{ fontSize: 23, fontWeight: 700, lineHeight: 1.2, marginTop: 2 }}>{o.big}</div>
                <div style={{ fontSize: 14, color: "#5C574D", marginTop: 4 }}>{why ? o.why : o.d}</div>
              </div>
              <div style={{ width: 168, boxSizing: "border-box", borderLeft: "2px dashed #B9B09D", padding: "14px 16px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <div style={{ fontSize: 17, fontWeight: 600, textAlign: "center", paddingTop: 6 }}>{o.code}</div>
                <button type="button" aria-pressed={has} onClick={() => save(o.id)} style={{ ...reset, height: 44, borderRadius: 22, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontSize: 15, fontWeight: 600, color: "#fff", background: has ? "#1F6B45" : "#1B2B44" }}>{has ? <><Tick c="#fff" s={16} />Saved</> : "Save offer"}</button>
              </div>
            </div>
          );
        })}
      </div>
      {why ? <div className="ipad-fade" style={{ ...GLASS, position: "absolute", right: 0, bottom: 136, width: 420, borderRadius: 18, padding: "16px 20px", fontSize: 15, lineHeight: 1.45, background: "rgba(22,24,28,0.96)" }}>Sponsors pay StraboSpot to appear beside related work. That keeps it free for students and geologists. Sponsors see totals, never your data.</div> : null}
    </div>
  );
}

/* ═════════ card 13 · field notes and sharing ═════════ */

const STOPS = ["SF-08", "SF-05", "SF-14"].map((id) => SITES.find((s) => s.id === id)!);
const NAMES: Record<string, string> = { "SF-08": "San Bruno Mountain" };
const stopName = (s: Site) => NAMES[s.id] ?? s.name;

/** One letter-size page, 760 x 984. Also printed in card 15. */
export function FieldNotesPage({ live }: { live?: boolean }) {
  const pop = (i: number): React.CSSProperties => (live ? { animation: `notesIn 460ms ${300 + i * 260}ms ease both` } : {});
  const h: React.CSSProperties = { fontSize: 17, fontWeight: 700, margin: "0 0 8px", color: "inherit" };
  return (
    <article style={{ position: "relative", width: 760, height: 984, boxSizing: "border-box", padding: "40px 46px", background: "#FBF8F2", color: "#1D1C19", fontSize: 14, lineHeight: 1.5 }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", borderBottom: "2px solid #1D1C19", paddingBottom: 14 }}>
        <div><h2 style={{ fontSize: 27, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.15, margin: 0, color: "inherit" }}>San Bruno Mountain to Hunters Point</h2><div style={{ marginTop: 6, color: "#5C574D" }}>San Francisco field notes, sample report</div></div>
        <div style={{ textAlign: "right", whiteSpace: "nowrap" }}><div style={{ fontWeight: 700 }}>Dr. Doug</div><div style={{ color: "#5C574D" }}>StraboSpot leadership</div></div>
      </header>
      <div style={{ ...pop(0), position: "relative", height: 280, marginTop: 20, overflow: "hidden" }}>
        <SfGeologyMap viewBox="220 145 640 268.3" labels={false} structure={0.3} line={0.6} />
        <svg viewBox="220 145 640 268.3" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
          <polyline points={STOPS.map((s) => `${s.x},${s.y}`).join(" ")} fill="none" stroke="#1D1C19" strokeWidth="2.4" strokeDasharray="6 4" />
          {STOPS.map((s, i) => <g key={s.id} transform={`translate(${s.x} ${s.y})`}><circle r="10" fill="#1D1C19" stroke="#fff" strokeWidth="2" /><text y="4.200" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">{i + 1}</text></g>)}
        </svg>
      </div>
      <div style={{ ...pop(1), display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginTop: 14 }}>
        {[[outcrop, "Outcrop"], [closeUp, "Close-up"], [null, "Thin section, stand-in"]].map(([src, t]) => (
          <figure key={t as string} style={{ margin: 0 }}>
            <div style={{ position: "relative", height: 146, overflow: "hidden" }}>
              {src ? <img src={src as string} alt="" style={cover} /> : <Rock u="sp" seed={23} style={{ position: "absolute", inset: 0, filter: "saturate(1.7) contrast(1.2)" }} />}
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "20px 9px 6px", color: "#fff", fontSize: 12, fontWeight: 600, background: "linear-gradient(transparent, rgba(0,0,0,0.75))", display: "flex", justifyContent: "space-between" }}><span>[Photographer]</span><span>StraboSpot</span></div>
            </div>
            <figcaption style={{ marginTop: 4, fontSize: 13, color: "#5C574D" }}>{t as string}</figcaption>
          </figure>
        ))}
      </div>
      <table style={{ ...pop(2), width: "100%", marginTop: 14, borderCollapse: "collapse", fontSize: 14 }}>
        <thead><tr>{["Stop", "Rock", "Elevation", "Strike / dip"].map((x) => <th key={x} style={{ textAlign: "left", fontWeight: 700, padding: "6px 0", borderBottom: "1px solid #1D1C19" }}>{x}</th>)}</tr></thead>
        <tbody>{STOPS.map((s, i) => <tr key={s.id}>{[`${i + 1}. ${stopName(s)}`, rockName(s.u), `${s.elev} m`, s.id === "SF-14" ? "[N34°W / 62°NE]" : "[Reading]"].map((x) => <td key={x} style={{ padding: "7px 0", borderBottom: "1px solid #D9D3C6" }}>{x}</td>)}</tr>)}</tbody>
      </table>
      <div style={{ ...pop(3), display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28, marginTop: 20 }}>
        <section><h3 style={h}>What the map shows</h3>From sandstone on San Bruno Mountain, the trip crosses to ribbon chert on Bayview Hill and ends on serpentinite at Hunters Point, dropping {STOPS[0].elev - STOPS[2].elev} metres. Rock types come from published USGS maps.</section>
        <section><h3 style={h}>What it means</h3>[The geologist writes this part: how these rocks came to sit side by side, and what the fault and shear zone readings suggest.]</section>
      </div>
    </article>
  );
}

const SHARE = [["Copy live link", "Link copied"], ["Export PDF with names", "PDF ready"], ["AirDrop to field team", "Sent to 3 nearby iPads"], ["Send to a university course", "Sent to the course"]];

export function Notes() {
  const [open, setOpen] = useState(false);
  const [share, setShare] = useState(false);
  const [done, setDone] = useState<number[]>([]);
  const back = () => { setOpen(false); setShare(false); setDone([]); };
  useSteps([back, () => setOpen(true), () => {}, () => setShare(true), () => setDone([0]), () => setDone([0, 1]), () => setDone([0, 1, 2]), () => {}], 1500);
  const k = 0.955;
  return (
    <div style={{ position: "absolute", inset: 0, background: "#121316" }}>
      <SfGeologyMap viewBox={VIEWBOX} />
      <svg viewBox={VIEWBOX} preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <polyline points={STOPS.map((s) => `${s.x},${s.y}`).join(" ")} fill="none" stroke="#fff" strokeWidth="5" strokeOpacity="0.85" />
        <polyline points={STOPS.map((s) => `${s.x},${s.y}`).join(" ")} fill="none" stroke="#2563EB" strokeWidth="2.4" strokeDasharray="6 4" />
        {STOPS.map((s, i) => <g key={s.id} transform={`translate(${s.x} ${s.y})`}><circle r="10" fill={INK.navy} stroke="#fff" strokeWidth="2" /><text y="4" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#fff">{i + 1}</text></g>)}
      </svg>
      <div style={{ position: "absolute", inset: 0, background: "rgba(10,11,14,0.72)", opacity: open ? 1 : 0, transition: "opacity 420ms ease", pointerEvents: "none" }} />
      {open ? null : (
        <div style={{ ...GLASS, position: "absolute", left: "50%", bottom: 34, transform: "translateX(-50%)", borderRadius: 34, padding: "10px 10px 10px 26px", display: "flex", alignItems: "center", gap: 24, whiteSpace: "nowrap" }}>
          <span style={{ fontSize: 17 }}>San Bruno Mountain to Hunters Point, 3 stops</span>
          <button type="button" onClick={() => setOpen(true)} style={{ ...reset, height: 48, padding: "0 24px", borderRadius: 24, background: "#2563EB", fontSize: 17, fontWeight: 600 }}>Make field notes</button>
        </div>
      )}
      <div aria-hidden={!open} style={{ position: "absolute", left: (1366 - 760 * k) / 2, top: 30, width: 760 * k, height: 984 * k, transform: open ? "none" : "translateY(1040px)", transition: "transform 620ms cubic-bezier(0.2, 0.9, 0.3, 1)", boxShadow: "0 30px 80px rgba(0,0,0,0.5)" }}>
        <div style={{ transform: `scale(${k})`, transformOrigin: "0 0" }}>{open ? <FieldNotesPage live /> : null}</div>
      </div>
      {open ? (
        <>
          <button type="button" onClick={back} style={{ ...reset, ...GLASS, position: "absolute", left: 24, top: 24, height: 48, padding: "0 20px", borderRadius: 24, fontSize: 16 }}>Close</button>
          <button type="button" aria-expanded={share} onClick={() => setShare(!share)} style={{ ...reset, position: "absolute", right: 24, top: 24, height: 48, padding: "0 22px", borderRadius: 24, background: "#2563EB", color: "#fff", fontSize: 16, fontWeight: 600, display: "flex", alignItems: "center", gap: 9 }}>
            <svg width="17" height="20" viewBox="0 0 17 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M8.500 12.500V1.500M4.500 5l4-3.500 4 3.500M4.500 8.500h-3v10h14v-10h-3" /></svg>Share report
          </button>
        </>
      ) : null}
      {open && share ? (
        <div className="notes-pop" style={{ ...GLASS, position: "absolute", right: 24, top: 86, width: 330, borderRadius: 22, padding: 10, boxSizing: "border-box", background: "rgba(34,37,43,0.94)" }}>
          {SHARE.map(([t, after], i) => (
            <button key={t} type="button" onClick={() => setDone((d) => (d.includes(i) ? d : [...d, i]))} style={{ ...reset, display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", minHeight: 58, padding: "0 14px", borderRadius: 14, fontSize: 17, borderTop: i ? "1px solid rgba(255,255,255,0.1)" : 0 }}>
              <span>{done.includes(i) ? after : t}</span>{done.includes(i) ? <Tick /> : null}
            </button>
          ))}
          <div style={{ padding: "10px 14px 6px", fontSize: 13, color: DIM }}>Prototype, nothing is really sent</div>
        </div>
      ) : null}
      <style>{`@keyframes notesIn { from { opacity: 0; transform: translateY(14px) } } @keyframes notesPop { from { opacity: 0; transform: scale(0.92) } } .notes-pop { transform-origin: 85% 0; animation: notesPop 240ms cubic-bezier(0.2, 1.2, 0.4, 1) }`}</style>
    </div>
  );
}
