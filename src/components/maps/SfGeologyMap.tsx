/* San Francisco to South San Francisco, from published data. No boundary is hand drawn.
   Rocks and structure: USGS OFR 98-354, OFR 98-137 and MF-2337 via Macrostrat (CC-BY 4.0).
   Elevation: AWS Terrain Tiles. Streets and water: OpenStreetMap contributors.
   Rebuild with scripts/sf-geology/build.py. */
import React from "react";
import geo from "../../data/sfGeology.json";
import palette from "../../../scripts/sf-geology/palette.json";
import unitsSvg from "../../assets/sf-map/units.svg";
import streetsSvg from "../../assets/sf-map/streets.svg";
import contoursSvg from "../../assets/sf-map/contours.svg";
import hillshade from "../../assets/sf-map/hillshade.webp";

export type UnitId = "fill" | "surf" | "col" | "mer" | "ss" | "gs" | "ch" | "mel" | "sp" | "fr";
/** Units whose outlines ship as code, so the interface can highlight them. */
export type RockId = "ss" | "gs" | "ch" | "sp" | "col";

export const UNITS: { id: UnitId; name: string; age: string; color: string; ink: string }[] = [
  { id: "fill", name: "Artificial fill and bay mud", age: "Q", color: palette.fill, ink: "#5F5A4F" },
  { id: "surf", name: "Surficial deposits", age: "Q", color: palette.surf, ink: "#6B5A1E" },
  { id: "col", name: "Colma Formation", age: "Q", color: palette.col, ink: "#6E4E10" },
  { id: "mer", name: "Merced Formation", age: "QT", color: palette.mer, ink: "#63430A" },
  { id: "ss", name: "Sandstone and shale", age: "KJ", color: palette.ss, ink: "#2F4F2A" },
  { id: "ch", name: "Radiolarian chert", age: "KJ", color: palette.ch, ink: "#6E2C16" },
  { id: "gs", name: "Greenstone (basalt)", age: "KJ", color: palette.gs, ink: "#17402D" },
  { id: "sp", name: "Serpentinite", age: "KJ", color: palette.sp, ink: "#134848" },
  { id: "mel", name: "Mélange, undivided", age: "KJ", color: palette.mel, ink: "#443A58" },
  { id: "fr", name: "Fault rocks", age: "Q", color: palette.fr, ink: "#6A2A2A" },
];
export const unit = (id: UnitId) => UNITS.find((u) => u.id === id)!;

export const INK = { navy: "#1B2A41", fault: "#C62828", contact: "#1E1E1E", fold: "#3B2F6B" };
export const DASHES: Record<string, string | undefined> = { certain: undefined, approx: "5 2.5", concealed: "1.2 2.6" };
export const CREDIT = "USGS OFR 98-354, OFR 98-137, MF-2337 via Macrostrat (CC-BY 4.0) · © OpenStreetMap contributors";

export type Spot = { x: number; y: number; u: RockId };

const SANS = "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Inter', sans-serif";
type Lab = { t: string[]; x: number; y: number; k: "city" | "town" | "area" | "peak" | "water" };
const LABELS: Lab[] = [
  { t: ["San Francisco"], x: 515, y: 72, k: "city" },
  { t: ["Daly City"], x: 330, y: 330, k: "town" },
  { t: ["Colma"], x: 372, y: 462, k: "town" },
  { t: ["Brisbane"], x: 612, y: 408, k: "town" },
  { t: ["South San", "Francisco"], x: 536, y: 560, k: "town" },
  { t: ["SUNSET"], x: 244, y: 62, k: "area" },
  { t: ["BAYVIEW"], x: 640, y: 132, k: "area" },
  { t: ["HUNTERS POINT"], x: 700, y: 197, k: "area" },
  { t: ["San Bruno Mountain"], x: 477, y: 392, k: "peak" },
  { t: ["Mount Davidson"], x: 404, y: 138, k: "peak" },
  { t: ["Pacific", "Ocean"], x: 163, y: 190, k: "water" },
  { t: ["San Francisco", "Bay"], x: 763, y: 476, k: "water" },
];
const SHIELDS: { n: string; k: "i" | "us" | "ca"; x: number; y: number }[] = [
  { n: "280", k: "i", x: 462, y: 180 },
  { n: "280", k: "i", x: 353, y: 505 },
  { n: "101", k: "us", x: 641, y: 283 },
  { n: "101", k: "us", x: 645, y: 503 },
  { n: "1", k: "ca", x: 316, y: 180 },
  { n: "35", k: "ca", x: 258, y: 412 },
];
/* Placed along each named fault, at the angle of the source line. */
const FAULTS = [
  { t: "San Andreas Fault Zone", x: 289, y: 538, r: 48 },
  { t: "Hillside Fault Zone", x: 491, y: 482, r: 31 },
  { t: "City College Fault Zone", x: 503, y: 249, r: 30 },
];
const STYLE = {
  city: { fontSize: 25, fontWeight: 600, fill: "#17181A" },
  town: { fontSize: 15.5, fontWeight: 600, fill: "#232427" },
  area: { fontSize: 9.5, fontWeight: 600, fill: "#55524B", letterSpacing: "0.09em" },
  peak: { fontSize: 11, fontWeight: 600, fill: "#24401F" },
  water: { fontSize: 13, fontWeight: 500, fill: "#4B7489", fontStyle: "italic" },
} as const;

function Labels({ faults }: { faults: boolean }) {
  return (
    <g fontFamily={SANS} textAnchor="middle">
      {SHIELDS.map((s) => (
        <g key={`${s.n}${s.x}`} transform={`translate(${s.x} ${s.y})`}>
          {s.k === "i" ? (
            <>
              <path d="M-10.5,-6 Q0,-10.5 10.5,-6 C12,3 6,8 0,10.5 C-6,8 -12,3 -10.5,-6Z" fill="#46639C" stroke="#fff" strokeWidth="1.3" />
              <path d="M-10.3,-6 Q0,-10.3 10.3,-6 L10.6,-3.6 L-10.6,-3.6Z" fill="#C6483F" />
            </>
          ) : (
            <rect x={s.k === "us" ? -10.5 : -8.5} y="-7" width={s.k === "us" ? 21 : 17} height="14" rx={s.k === "us" ? 5 : 4} fill="#fff" stroke="#55524B" strokeWidth="0.9" />
          )}
          <text y={s.k === "i" ? 4.6 : 3.2} fontSize="8.6" fontWeight="700" fill={s.k === "i" ? "#fff" : "#33312D"}>{s.n}</text>
        </g>
      ))}
      {faults && FAULTS.map((f) => (
        <text key={f.t} transform={`translate(${f.x} ${f.y}) rotate(${f.r})`} fontSize="8.8" fontWeight="600" fill={INK.fault} stroke="#fff" strokeOpacity="0.92" strokeWidth="2.6" strokeLinejoin="round" paintOrder="stroke">{f.t}</text>
      ))}
      {LABELS.map((l) => (
        <g key={l.t.join()} transform={`translate(${l.x} ${l.y})`}>
          {l.k === "peak" ? <path d="M-5,4 L0,-4 L5,4Z" fill="#24401F" stroke="#fff" strokeWidth="1.4" paintOrder="stroke" /> : null}
          {l.t.map((t, i) => (
            <text key={t} y={i * 17 + (l.k === "peak" ? 19 : 0)} {...STYLE[l.k]} stroke={l.k === "water" ? "none" : "#fff"} strokeOpacity="0.92" strokeWidth={l.k === "city" ? 4.5 : 3.2} strokeLinejoin="round" paintOrder="stroke">{t}</text>
          ))}
        </g>
      ))}
    </g>
  );
}

/** Rock colour with stronger saturation, for markers read in sunlight, capped so red chert never matches the orange selection ring. The map fills keep the original. */
export const vivid = (u: RockId) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(unit(u).color.slice(i, i + 2), 16) / 255);
  const hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo, l = (hi + lo) / 2;
  const h = !d ? 0 : hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  return `hsl(${Math.round(h * 60)} ${Math.round(Math.min(0.66, s * 1.9) * 100)}% ${Math.round(l * 88)}%)`;
};
export const RIM = "#090D16";

/** Marker used for one field observation: saturated fill, dark inner line, white outer ring. */
export const SpotPin = ({ x, y, u, halo = false, k = 1 }: Spot & { halo?: boolean; k?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    {halo ? <circle r="14" fill="#fff" opacity="0.65" /> : null}
    <circle r="8.5" fill="#fff" />
    <circle r="7.25" fill={RIM} />
    <circle r="6.5" fill={vivid(u)} />
  </g>
);

export default function SfGeologyMap({
  hi, dim = 0.22, spots = [], labels = true, viewBox = "0 0 1000 620", credit = true, line = 1, rocks = 1, structure = 1, contours = 0, children,
}: { hi?: RockId | null; dim?: number; spots?: Spot[]; labels?: boolean; viewBox?: string; credit?: boolean; /** symbol scale, for close-up views */ line?: number; /** layer strengths, 0 to 1 */ rocks?: number; structure?: number; contours?: number; /** extra SVG, drawn under the labels */ children?: React.ReactNode }) {
  const box = { width: 1000, height: 620 };
  return (
    <div className="absolute inset-0 overflow-hidden">
      <svg viewBox={viewBox} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" role="img" aria-label="Geologic map of San Francisco, Daly City, San Bruno Mountain and South San Francisco">
        <rect {...box} fill="#F4F1EA" />
        <image href={unitsSvg} {...box} opacity={(hi ? dim : 1) * rocks} style={{ transition: "opacity 420ms ease" }} />
        {(Object.keys(geo.units) as RockId[]).map((u) => (
          <path key={u} d={geo.units[u]} fill={unit(u).color} fillRule="evenodd" stroke={unit(u).ink} strokeWidth="0.7" strokeLinejoin="round" opacity={hi === u ? 1 : 0} style={{ transition: "opacity 420ms ease" }} />
        ))}
        <image href={hillshade} {...box} preserveAspectRatio="none" opacity="0.8" />
        <image href={contoursSvg} {...box} opacity={contours} style={{ transition: "opacity 420ms ease" }} />
        <image href={streetsSvg} {...box} />
        <g fill="none" strokeLinejoin="round" opacity={structure} style={{ transition: "opacity 420ms ease" }}>
          {geo.lines.map((l, i) => {
            const fault = l.kind === "fault";
            const major = fault && l.name !== "";
            return (
              <g key={i}>
                <path d={l.d} stroke="#fff" strokeOpacity="0.8" strokeWidth={(major ? 4 : 2.4) * line} />
                <path d={l.d} stroke={fault ? INK.fault : INK.fold} strokeWidth={(major ? 2 : 1.1) * line} strokeDasharray={DASHES[l.certainty]?.split(" ").map((n) => +n * Math.sqrt(line)).join(" ")} />
              </g>
            );
          })}
        </g>
        {children}
        {labels ? <Labels faults={structure > 0} /> : null}
        {spots.map((p) => (
          <g key={`${p.x},${p.y}`} opacity={!hi || hi === p.u ? 1 : 0.35} style={{ transition: "opacity 420ms ease" }}>
            <SpotPin {...p} halo={hi === p.u} k={line} />
          </g>
        ))}
      </svg>
      {credit ? (
        <div className="absolute bottom-0 right-0 px-2 py-0.5 text-[9.5px]" style={{ background: "rgba(255,255,255,0.78)", color: "#55524B" }}>{CREDIT}</div>
      ) : null}
    </div>
  );
}
