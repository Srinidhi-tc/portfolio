/* StraboSpot card 01: every final screen on one isometric circuit board, 3840 x 2160.
   The pictures are exports of the finished screens (scripts/sf-geology/shots.sh), not redrawn versions.
   Board units are flat (x right, y down); BOARD turns the plane to 30 degree isometric.
   Preview at /portfolio/strabo-flow.html, or ?still for the full-size frame. */
import React from "react";
import { SANS } from "./Space150CaseStudy";
import { CREDIT } from "../../components/maps/SfGeologyMap";
import capture from "../../assets/strabo-flow/sync.webp";
import map from "../../assets/strabo-flow/map.webp";
import gallery from "../../assets/strabo-flow/gallery.webp";
import notes from "../../assets/strabo-flow/notes.webp";
import compassView from "../../assets/strabo-flow/compass.webp";
import compare from "../../assets/strabo-flow/compare.webp";
import partners from "../../assets/strabo-flow/partners.webp";
import b05 from "../../assets/strabo-flow/b05.webp";
import b06 from "../../assets/strabo-flow/b06.webp";
import b07 from "../../assets/strabo-flow/b07.webp";
import b11 from "../../assets/strabo-flow/b11.webp";
import b12 from "../../assets/strabo-flow/b12.webp";

export const FLOW_W = 3840, FLOW_H = 2160;
const BOARD = "matrix(0.866, -0.5, 0.866, 0.5, 0, 0)";
const BLUE = "#3B82F6", SLATE = "#64748B", BG = "#0D0F12";
const W = 548, GX = 136, GY = 150;
const IH = 420, BH = 354; // iPad and board heights
const X = [0, 1, 2, 3].map((i) => i * (W + GX));
const Y = [0, IH + GY, 2 * (IH + GY)];

type Item = { c: number; r: number; src: string; t: string; n?: number; board?: boolean };
const ITEMS: Item[] = [
  { c: 0, r: 0, src: compassView, t: "Can I get there?" }, { c: 1, r: 0, src: compare, t: "Before and after" }, { c: 2, r: 0, src: partners, t: "Sponsor offers" }, { c: 3, r: 0, src: b12, t: "Hiring", board: true },
  { c: 0, r: 1, src: capture, t: "Capture a spot", n: 1 }, { c: 1, r: 1, src: map, t: "Switch the map", n: 2 }, { c: 2, r: 1, src: gallery, t: "See the photos", n: 3 }, { c: 3, r: 1, src: notes, t: "Share field notes", n: 4 },
  { c: 0, r: 2, src: b05, t: "Offline sync", board: true }, { c: 1, r: 2, src: b06, t: "Connected tools", board: true }, { c: 2, r: 2, src: b07, t: "Names on photos", board: true }, { c: 3, r: 2, src: b11, t: "Who pays", board: true },
];
const heightOf = (i: Item) => (i.board ? BH : IH);

type P = [number, number];
/** A straight run, a 45 degree step sideways, then straight again. */
const jog = ([x0, y0]: P, [x1, y1]: P): P[] => {
  if (Math.abs(x1 - x0) > Math.abs(y1 - y0)) { const d = Math.abs(y1 - y0) / 2, m = (x0 + x1) / 2, s = Math.sign(x1 - x0); return [[x0, y0], [m - d * s, y0], [m + d * s, y1], [x1, y1]]; }
  const d = Math.abs(x1 - x0) / 2, m = (y0 + y1) / 2, s = Math.sign(y1 - y0);
  return [[x0, y0], [x0, m - d * s], [x1, m + d * s], [x1, y1]];
};
const MAIN: P[][] = [0, 1, 2].flatMap((c) => [-48, -24, 0, 24, 48].map((o) => jog([X[c] + W + 36, Y[1] + 170 + o], [X[c + 1], Y[1] + 226 + o])));
const SIDE: P[][] = [0, 1, 2, 3].flatMap((c) => [-48, -24, 0, 24].flatMap((o) => [
  jog([X[c] + W - 110 + o, Y[1] - 36], [X[c] + W - 160 + o, heightOf(ITEMS[c])]),
  jog([X[c] + W - 160 + o, Y[1] + IH], [X[c] + W - 110 + o, Y[2] - 22]),
]));

function Traces({ runs, color }: { runs: P[][]; color: string }) {
  return (
    <g stroke={color} fill="none">
      {runs.map((r, i) => <polyline key={i} points={r.map((q) => q.join()).join(" ")} strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />)}
      {runs.flatMap((r) => [r[0], r[r.length - 1]]).map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r="6" fill={color} stroke="none" />)}
    </g>
  );
}

function Screen({ it }: { it: Item }) {
  const h = heightOf(it), lift = it.board ? 10 : 24, r = it.board ? 10 : 24, pad = it.board ? 0 : 11;
  const wall = Array.from({ length: it.board ? 4 : 9 }, (_, i) => `${-(i + 1)}px ${i + 1}px 0 ${i ? "#34373F" : "#5A5F6A"}`).join(", ");
  return (
    <div style={{ position: "absolute", left: X[it.c] + lift, top: Y[it.r] - lift, width: W, height: h, boxSizing: "border-box", padding: pad, borderRadius: r, background: "#0A0B0D", border: `1.5px solid ${it.board ? "#7C879B" : "#7A808C"}`, boxShadow: `${wall}, ${-lift * 2}px ${lift * 2}px 40px rgba(0,0,0,0.7)`, overflow: "visible" }}>
      <img src={it.src} alt="" style={{ display: "block", width: "100%", height: "100%", maxWidth: "none", objectFit: "cover", borderRadius: r - pad, filter: it.src === b05 || it.src === b06 || it.src === b11 ? "brightness(1.45)" : undefined }} />
    </div>
  );
}

export function StraboSpotCircuit() {
  const uw = X[3] + W, vh = Y[2] + BH; // board extents
  const k = 0.95; // room for the last label
  const ox = (FLOW_W - k * 0.866 * (uw + vh)) / 2, oy = (FLOW_H - k * 0.5 * (uw + vh)) / 2 + k * 0.5 * uw - 10;
  return (
    <div role="img" aria-label="StraboSpot flow on a circuit board: capture a spot, switch the map, see the photos, share field notes, with the supporting screens and boards wired to each step" style={{ position: "relative", width: FLOW_W, height: FLOW_H, overflow: "hidden", background: BG, color: "#F1F3F6", fontFamily: SANS }}>
      <div style={{ position: "absolute", left: ox, top: oy, width: 0, height: 0, transform: `scale(${k}) ${BOARD}`, transformOrigin: "0 0" }}>
        <div style={{ position: "absolute", left: -2400, top: -2400, width: 7200, height: 7200, backgroundImage: "linear-gradient(rgba(148,163,184,0.09) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(148,163,184,0.09) 1.5px, transparent 1.5px)", backgroundSize: "48px 48px" }} />
        <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width="1" height="1" aria-hidden><Traces runs={SIDE} color={SLATE} /><Traces runs={MAIN} color={BLUE} /></svg>
        {[...ITEMS].sort((a, b) => b.c - a.c || a.r - b.r).map((it) => (
          <React.Fragment key={it.t}>
            <div style={{ position: "absolute", left: X[it.c] + 2, top: Y[it.r] + heightOf(it) + 20, whiteSpace: "nowrap", fontSize: it.n ? 38 : 31, fontWeight: 600, lineHeight: 1.2, color: it.n ? "#F1F3F6" : "#A9B1BE" }}>{it.n ? <span style={{ color: "#8DB8FF", marginRight: 14 }}>{it.n}</span> : null}{it.t}</div>
            <Screen it={it} />
          </React.Fragment>
        ))}
      </div>
      <div style={{ position: "absolute", left: 120, top: 110 }}>
        <div style={{ fontSize: 96, fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1.05 }}>One field trip,<br />wired end to end</div>
        <div style={{ display: "flex", gap: 44, marginTop: 36, fontSize: 34, color: "#A9B1BE" }}>
          {[["The trip", BLUE], ["What supports it", SLATE]].map(([t, c]) => <span key={t} style={{ display: "flex", alignItems: "center", gap: 16 }}><svg width="64" height="14" aria-hidden><path d="M7,7H57" stroke={c} strokeWidth="3" /><circle cx="7" cy="7" r="5" fill={BG} stroke={c} strokeWidth="3" /><circle cx="57" cy="7" r="5" fill={BG} stroke={c} strokeWidth="3" /></svg>{t}</span>)}
        </div>
      </div>
      <div style={{ position: "absolute", right: 60, bottom: 44, fontSize: 22, color: "#8A93A3", textAlign: "right" }}>{CREDIT}</div>
    </div>
  );
}
