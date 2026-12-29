/* Card 01, full view: the same flow drawn flat, with no rotation. Opens from StraboSpotCards.
   Click a screen to enlarge it. Esc or Close leaves. */
import React, { useLayoutEffect, useRef, useState } from "react";
import { SANS } from "./Space150CaseStudy";
import { CREDIT } from "../../components/maps/SfGeologyMap";
import sync from "../../assets/strabo-flow/sync.webp";
import map from "../../assets/strabo-flow/map.webp";
import gallery from "../../assets/strabo-flow/gallery.webp";
import notes from "../../assets/strabo-flow/notes.webp";
import compass from "../../assets/strabo-flow/compass.webp";
import compare from "../../assets/strabo-flow/compare.webp";
import partners from "../../assets/strabo-flow/partners.webp";
import b05 from "../../assets/strabo-flow/b05.webp";
import syncS from "../../assets/strabo-flow/small/sync.webp";
import mapS from "../../assets/strabo-flow/small/map.webp";
import galleryS from "../../assets/strabo-flow/small/gallery.webp";
import notesS from "../../assets/strabo-flow/small/notes.webp";
import compassS from "../../assets/strabo-flow/small/compass.webp";
import compareS from "../../assets/strabo-flow/small/compare.webp";
import partnersS from "../../assets/strabo-flow/small/partners.webp";
import b05S from "../../assets/strabo-flow/small/b05.webp";
import b06S from "../../assets/strabo-flow/small/b06.webp";
import b07S from "../../assets/strabo-flow/small/b07.webp";
import b11S from "../../assets/strabo-flow/small/b11.webp";
import b12S from "../../assets/strabo-flow/small/b12.webp";
import B05 from "../../assets/strabo-cards/05.webp";
import b06 from "../../assets/strabo-flow/b06.webp";
import B06 from "../../assets/strabo-cards/06.webp";
import b07 from "../../assets/strabo-flow/b07.webp";
import B07 from "../../assets/strabo-cards/07.webp";
import b11 from "../../assets/strabo-flow/b11.webp";
import B11 from "../../assets/strabo-cards/11.webp";
import b12 from "../../assets/strabo-flow/b12.webp";
import B12 from "../../assets/strabo-cards/12.webp";

const BG = "#0D0F12", BLUE = "#3B82F6", SLATE = "#64748B";
const W = 560, IH = 420, BH = 350, GX = 120, GY = 130, PAD = 40, HEAD = 64;
type Item = { src: string; /** 640 px copy, so small screens draw cleanly */ small: string; /** sharper copy for the enlarged view */ full?: string; t: string; n?: number; board?: boolean };
const ROWS: Item[][] = [
  [{ src: compass, small: compassS, t: "Can I get there?" }, { src: compare, small: compareS, t: "Before and after" }, { src: partners, small: partnersS, t: "Sponsor offers" }, { src: b12, small: b12S, full: B12, t: "Hiring", board: true }],
  [{ src: sync, small: syncS, t: "Capture a spot", n: 1 }, { src: map, small: mapS, t: "Switch the map", n: 2 }, { src: gallery, small: galleryS, t: "See the photos", n: 3 }, { src: notes, small: notesS, t: "Share field notes", n: 4 }],
  [{ src: b05, small: b05S, full: B05, t: "Offline sync", board: true }, { src: b06, small: b06S, full: B06, t: "Connected tools", board: true }, { src: b07, small: b07S, full: B07, t: "Names on photos", board: true }, { src: b11, small: b11S, full: B11, t: "Who pays", board: true }],
];
const X = (c: number) => PAD + c * (W + GX);
const Y = [PAD, PAD + IH + GY, PAD + 2 * (IH + GY)];
const FW = X(3) + W + PAD, FH = Y[2] + BH + 60 + PAD;
const hOf = (i: Item) => (i.board ? BH : IH);
const topOf = (r: number, i: Item) => Y[r] + (r === 0 ? IH - hOf(i) : 0); // the top row sits on one baseline

type P = [number, number];
const BUS = [-48, -24, 0, 24, 48];
const MAIN: P[][] = [0, 1, 2].flatMap((c) => BUS.map((o): P[] => { const x = X(c) + W, y = Y[1] + IH / 2 + o - 20; return [[x, y], [x + GX / 2 - 20, y], [x + GX / 2 + 20, y + 40], [x + GX, y + 40]]; }));
const SIDE: P[][] = [0, 1].flatMap((r) => [0, 1, 2, 3].flatMap((c) => BUS.map((o): P[] => { const x = X(c) + W - 150 + o, y = Y[r] + IH; return [[x, y], [x, y + GY / 2 - 20], [x + 40, y + GY / 2 + 20], [x + 40, y + GY]]; })));

const Traces = ({ runs, color }: { runs: P[][]; color: string }) => (
  <g stroke={color} fill={color}>
    {runs.map((r, i) => <polyline key={i} points={r.map((q) => q.join()).join(" ")} fill="none" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />)}
    {runs.flatMap((r) => [r[0], r[3]]).map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r="6" stroke="none" />)}
  </g>
);

const pill: React.CSSProperties = { flexShrink: 0, height: 44, padding: "0 20px", border: 0, borderRadius: 22, background: "#1C1E23", color: "#fff", font: `600 15px/1 ${SANS}`, boxShadow: "0 0 0 1px rgba(255,255,255,0.18)", cursor: "pointer" };

export default function StraboSpotFlowView({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0);
  const [big, setBig] = useState<Item | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const done = useRef(onClose);
  done.current = onClose;

  useLayoutEffect(() => {
    const d = dialog.current!, root = document.documentElement, was = root.style.overflow;
    d.showModal();
    root.style.overflow = "hidden";
    // Real full screen where the browser allows it; otherwise the dialog fills the window.
    page.current!.requestFullscreen?.().catch(() => {});
    const left = () => { if (!document.fullscreenElement) done.current(); };
    document.addEventListener("fullscreenchange", left);
    const fit = () => {
      const { clientWidth: w, clientHeight: h } = page.current!, room = h - HEAD;
      // Phones held upright fit the height and scroll sideways, so screens stay readable.
      setK(w < 720 && h > w ? room / FH : Math.min(w / FW, room / FH));
    };
    fit();
    const size = new ResizeObserver(fit);
    size.observe(page.current!);
    return () => {
      size.disconnect();
      document.removeEventListener("fullscreenchange", left);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      root.style.overflow = was;
    };
  }, []);

  const shrink = () => { setBig(null); requestAnimationFrame(() => opener.current?.focus()); };
  return (
    <dialog ref={dialog} aria-label="The StraboSpot flow, flat view" onCancel={(e) => { e.preventDefault(); if (big) shrink(); else onClose(); }} onKeyDown={(e) => e.stopPropagation()} style={{ position: "fixed", inset: 0, width: "100%", height: "100%", maxWidth: "none", maxHeight: "none", margin: 0, padding: 0, border: 0, background: BG }}>
      <style>{`.flow-shot:hover { box-shadow: 0 0 0 4px ${BLUE} } .flow-shot:focus-visible { outline: 5px solid ${BLUE}; outline-offset: 4px }`}</style>
      <div ref={page} style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", overflow: "hidden", background: BG, color: "#F1F3F6", fontFamily: SANS }}>
        <div style={{ height: HEAD, flexShrink: 0, boxSizing: "border-box", padding: "0 20px", display: "flex", alignItems: "center", gap: 24 }}>
          <span style={{ fontSize: 18, fontWeight: 600, marginRight: "auto" }}>{big ? big.t : "One field trip, wired end to end"}</span>
          {big ? <button type="button" style={pill} onClick={shrink}>Back to flow</button> : null}
          <button type="button" style={pill} onClick={onClose}>Close</button>
        </div>
        {big ? (
          <button type="button" autoFocus aria-label={`Shrink ${big.t}`} onClick={shrink} style={{ flex: 1, minHeight: 0, border: 0, padding: "0 20px 20px", background: "none", cursor: "zoom-out" }}>
            <img src={big.full ?? big.src} alt={big.t} style={{ width: "100%", height: "100%", maxWidth: "none", objectFit: "contain", borderRadius: 0 }} />
          </button>
        ) : null}
        <div style={{ flex: 1, minHeight: 0, overflow: "auto", display: big ? "none" : "flex" }}>
          <div style={{ position: "relative", flexShrink: 0, width: FW * k, height: FH * k, margin: "auto" }}>
            <div style={{ position: "absolute", left: 0, top: 0, width: FW, height: FH, zoom: k || 1, visibility: k ? "visible" : "hidden" }}>
              <svg width={FW} height={FH} style={{ position: "absolute", inset: 0 }} aria-hidden><Traces runs={SIDE} color={SLATE} /><Traces runs={MAIN} color={BLUE} /></svg>
              {ROWS.flatMap((row, r) => row.map((it, c) => {
                const pad = it.board ? 0 : 10, rad = it.board ? 10 : 24;
                return (
                  <React.Fragment key={it.t}>
                    <button type="button" className="flow-shot" aria-label={`Enlarge ${it.t}`} onClick={(e) => { opener.current = e.currentTarget; setBig(it); }} style={{ position: "absolute", left: X(c), top: topOf(r, it), width: W, height: hOf(it), boxSizing: "border-box", padding: pad, border: `2px solid ${it.board ? "#64748B" : "#7A808C"}`, borderRadius: rad, background: "#050506", cursor: "zoom-in", overflow: "hidden" }}>
                      <img src={it.src} srcSet={`${it.small} 640w, ${it.src} ${it.board ? 1200 : 1366}w`} sizes={`${Math.round(W * k)}px`} alt="" draggable={false} style={{ display: "block", width: "100%", height: "100%", maxWidth: "none", objectFit: "cover", borderRadius: rad - pad }} />
                    </button>
                    <div style={{ position: "absolute", left: X(c) + 4, top: topOf(r, it) + hOf(it) + 14, fontSize: it.n ? 36 : 30, fontWeight: 600, lineHeight: 1.2, whiteSpace: "nowrap", color: it.n ? "#F1F3F6" : "#B6BECA" }}>{it.n ? <span style={{ color: "#8DB8FF", marginRight: 12 }}>{it.n}</span> : null}{it.t}</div>
                  </React.Fragment>
                );
              }))}
              <div style={{ position: "absolute", right: PAD, bottom: 14, fontSize: 20, color: "#8A93A3" }}>{CREDIT}</div>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
