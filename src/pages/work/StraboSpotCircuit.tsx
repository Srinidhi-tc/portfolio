/* StraboSpot card 01: every final screen on one isometric circuit board, 3840 x 2160.
   The pictures are exports of the finished screens (scripts/sf-geology/shots.sh), not redrawn versions.
   Board units are flat (x right, y down); BOARD turns the plane to 30 degree isometric.
   Preview at /portfolio/strabo-flow.html, or ?still for the full-size frame. */
import React from "react";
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
import b06 from "../../assets/strabo-flow/b06.webp";
import b07 from "../../assets/strabo-flow/b07.webp";
import b11 from "../../assets/strabo-flow/b11.webp";
import b12 from "../../assets/strabo-flow/b12.webp";
import topo from "../../assets/strabo-flow/topo.webp";
import faults from "../../assets/strabo-flow/faults.webp";
import reach30 from "../../assets/strabo-flow/reach30.webp";
import synced from "../../assets/strabo-flow/synced.webp";
import report from "../../assets/strabo-flow/report.webp";
import hall from "../../assets/strabo-flow/hall.webp";
import desk from "../../assets/strabo-flow/desk.webp";
import kit from "../../assets/strabo-flow/kit.webp";
import coast from "../../assets/strabo-flow/coast.webp";
import teal from "../../assets/strabo-flow/teal.webp";
import sutro from "../../assets/strabo-flow/sutro.webp";
import hand from "../../assets/strabo-flow/hand.webp";
import chert from "../../assets/strabo-flow/chert.webp";

export const FLOW_W = 3840, FLOW_H = 2160;
const BOARD = "matrix(0.866, -0.5, 0.866, 0.5, 0, 0)";
const BLUE = "#3B82F6", SLATE = "#64748B", BG = "#0D0F12";
const ZOOM = 1.3; // large enough that the board runs off every edge
const W = 548, GX = 44, GY = 54;
const IH = 420, BH = 354; // iPad and board heights

/* Rows step toward the lower right, columns toward the upper right. Columns 1 to 4 are the story;
   the rest fill the frame and are cropped by it. */
type Cell = { src: string; t?: string; n?: number; board?: boolean; dark?: boolean };
const f = (src: string): Cell => ({ src });
const ROWS: { h: number; cells: (Cell | null)[] }[] = [
  { h: IH, cells: [f(hand), f(teal), f(chert), f(kit), f(coast), f(sutro)] },
  { h: IH, cells: [f(coast), f(topo), null, null, f(sutro), f(reach30)] }, // the title sits in the gap
  { h: IH, cells: [f(faults), { src: synced, t: "Back online" }, { src: compare, t: "Before and after" }, { src: partners, t: "Sponsor offers" }, { src: report, t: "The report" }, f(kit)] },
  { h: IH, cells: [{ src: compass, t: "Can I get there?" }, { src: sync, t: "Capture a spot", n: 1 }, { src: map, t: "Switch the map", n: 2 }, { src: gallery, t: "See the photos", n: 3 }, { src: notes, t: "Share field notes", n: 4 }, { src: desk }] },
  { h: BH, cells: [f(topo), { src: b05, board: true, dark: true }, { src: b06, t: "Connected tools", board: true, dark: true }, { src: b07, t: "Names on photos", board: true }, { src: b11, t: "Who pays", board: true, dark: true }, f(hand)] },
  { h: BH, cells: [f(chert), f(faults), { src: b12, t: "Hiring", board: true }, { src: hall, t: "In the classroom", board: true }, f(teal), f(coast)] },
  { h: IH, cells: [f(kit), f(sutro), f(reach30), f(topo), f(hand), f(map)] },
];
const MAIN_ROW = 3;
const X = (c: number) => (c - 1) * (W + GX);
const Y = ROWS.map((_, r) => ROWS.slice(0, r).reduce((a, q) => a + q.h + GY, 0) - ROWS.slice(0, MAIN_ROW).reduce((a, q) => a + q.h + GY, 0));

type P = [number, number];
/** Straight, a 45 degree step, straight: chamfered runs that cross the gaps between screens. */
const across = (x: number, y: number, d: number): P[] => [[x, y], [x + GX / 2 - d / 2, y], [x + GX / 2 + d / 2, y + d], [x + GX, y + d]];
const down = (x: number, y: number, d: number): P[] => [[x, y], [x, y + GY / 2 - d / 2], [x + d, y + GY / 2 + d / 2], [x + d, y + GY]];
const BUS = [0, 26, 52, 78, 104];
const MAIN: P[][] = [1, 2, 3].flatMap((c) => BUS.map((o) => across(X(c) + W, Y[MAIN_ROW] + 150 + o, 16)));
const SIDE: P[][] = [
  ...[0, 4].flatMap((c) => BUS.map((o) => across(X(c) + W, Y[MAIN_ROW] + 150 + o, 16))),
  ...[2, 3, 4].flatMap((r) => [1, 2, 3, 4].flatMap((c) => BUS.map((o) => down(X(c) + W - 150 + o, Y[r] + ROWS[r].h, 16)))),
];

function Traces({ runs, color }: { runs: P[][]; color: string }) {
  return (
    <g stroke={color} fill="none">
      {runs.map((r, i) => <polyline key={i} points={r.map((q) => q.join()).join(" ")} strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />)}
      {runs.flatMap((r) => [r[0], r[r.length - 1]]).map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r="6" fill={color} stroke="none" />)}
    </g>
  );
}

const wall = (n: number) => Array.from({ length: n }, (_, i) => `${-(i + 1)}px ${i + 1}px 0 ${i ? "#34373F" : "#5A5F6A"}`).join(", ");

function Screen({ it, c, r }: { it: Cell; c: number; r: number }) {
  const rad = it.board ? 10 : 24, pad = it.board ? 0 : 11;
  return (
    <div style={{ position: "absolute", left: X(c), top: Y[r], width: W, height: ROWS[r].h, boxSizing: "border-box", padding: pad, borderRadius: rad, background: "#0A0B0D", border: `1.5px solid ${it.board ? "#7C879B" : "#7A808C"}`, boxShadow: `${wall(it.board ? 5 : 9)}, -22px 22px 30px rgba(0,0,0,0.6)` }}>
      <img src={it.src} alt="" style={{ display: "block", width: "100%", height: "100%", maxWidth: "none", objectFit: "cover", borderRadius: rad - pad, filter: it.dark ? "brightness(1.45)" : undefined }} />
    </div>
  );
}

const Key = ({ t, c }: { t: string; c: string }) => <span style={{ display: "flex", alignItems: "center", gap: 14 }}><svg width="64" height="14" aria-hidden><path d="M7,7H57" stroke={c} strokeWidth="3" /><circle cx="7" cy="7" r="6" fill={c} /><circle cx="57" cy="7" r="6" fill={c} /></svg>{t}</span>;

export function StraboSpotCircuit() {
  const cu = (X(1) + X(4) + W) / 2, cv = Y[MAIN_ROW] + IH / 2; // the main row runs corner to corner
  const ox = FLOW_W / 2 - ZOOM * 0.866 * (cu + cv), oy = FLOW_H / 2 - ZOOM * 0.5 * (cv - cu);
  const cells = ROWS.flatMap((row, r) => row.cells.map((it, c) => ({ it, r, c }))).sort((a, b) => b.c - a.c || a.r - b.r);
  return (
    <div role="img" aria-label="StraboSpot flow on a circuit board: capture a spot, switch the map, see the photos, share field notes, with the supporting screens and boards wired to each step" style={{ position: "relative", width: FLOW_W, height: FLOW_H, overflow: "hidden", background: BG, color: "#F1F3F6", fontFamily: SANS }}>
      <div style={{ position: "absolute", left: ox, top: oy, width: 0, height: 0, transform: `scale(${ZOOM}) ${BOARD}`, transformOrigin: "0 0" }}>
        {cells.map(({ it, r, c }) => it ? <Screen key={`${r}${c}`} it={it} c={c} r={r} /> : null)}
        <div style={{ position: "absolute", left: X(2), top: Y[1], width: 2 * W + GX, height: IH, boxSizing: "border-box", padding: "0 64px", borderRadius: 24, background: "#1B2B44", border: "1.5px solid #7A808C", boxShadow: wall(9), display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ fontSize: 124, fontWeight: 600, letterSpacing: "-0.035em", lineHeight: 1.02 }}>One field trip,<br />wired end to end</div>
          <div style={{ display: "flex", gap: 44, marginTop: 32, fontSize: 32, color: "#C3CAD5" }}><Key t="The trip" c={BLUE} /><Key t="What supports it" c={SLATE} /></div>
        </div>
        {cells.map(({ it, r, c }) => it?.t ? <div key={it.t} style={{ position: "absolute", left: X(c) + 4, top: Y[r] + ROWS[r].h + 11, whiteSpace: "nowrap", fontSize: it.n ? 34 : 29, fontWeight: 600, lineHeight: 1.2, color: it.n ? "#F1F3F6" : "#B6BECA" }}>{it.n ? <span style={{ color: "#8DB8FF", marginRight: 12 }}>{it.n}</span> : null}{it.t}</div> : null)}
        <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width="1" height="1" aria-hidden><Traces runs={SIDE} color={SLATE} /><Traces runs={MAIN} color={BLUE} /></svg>
      </div>
      <div style={{ position: "absolute", right: 0, bottom: 0, padding: "10px 18px", fontSize: 22, color: "#D5DAE2", background: "rgba(13,15,18,0.86)" }}>{CREDIT}</div>
    </div>
  );
}
