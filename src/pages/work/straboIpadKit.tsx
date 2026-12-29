/* Shared parts of the StraboSpot iPad prototype: spots, glass, pins, hands-free loop playback. */
import React, { createContext, useContext, useEffect, useMemo, useRef } from "react";
import { MONO } from "./Space150CaseStudy";
import { INK, RIM, vivid, type RockId } from "../../components/maps/SfGeologyMap";
import field from "../../data/sfField.json";

export const W = 1366, H = 1024;
export const BOX = { x: 105, y: 20, w: 800, h: 600 };
export const VIEWBOX = `${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}`;

type Trip = [number, number] | null; // minutes, miles
export type Site = { id: string; name: string; x: number; y: number; u: RockId; lat: number; lon: number; elev: number; bearing: number; drive: Trip; hike: Trip };
export const SITES = field.spots as unknown as Site[];
export const ROCKS: { u: RockId; t: string }[] = [
  { u: "ss", t: "Graywacke sandstone" }, { u: "gs", t: "Pillow basalt" }, { u: "ch", t: "Ribbon chert" }, { u: "sp", t: "Serpentinite" }, { u: "col", t: "Colma sand" },
];
export const rockName = (u: RockId) => ROCKS.find((r) => r.u === u)!.t;

export const GLASS: React.CSSProperties = { background: "rgba(22,24,28,0.82)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", border: "1px solid rgba(255,255,255,0.12)", color: "#F4F2EC", boxShadow: "0 12px 34px rgba(0,0,0,0.26)" };
export const DIM = "#B4B1A9";
export const BLUE = "#3B82F6";
export const reset: React.CSSProperties = { font: "inherit", color: "inherit", background: "none", border: 0, padding: 0, cursor: "pointer", textAlign: "left" };

export const coords = (lat: number, lon: number) => `${Math.abs(lat).toFixed(4)}° ${lat < 0 ? "S" : "N"}, ${Math.abs(lon).toFixed(4)}° ${lon < 0 ? "W" : "E"}`;
export const compass16 = (b: number) => ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"][Math.round(b / 22.5) % 16];

/** Map units to coordinates and ground height. */
export function groundAt(x: number, y: number) {
  const { x0, y0, k } = field.proj;
  const { step, cols, z } = field.elev;
  const cx = Math.floor(x / step), cy = Math.floor(y / step), fx = x / step - cx, fy = y / step - cy;
  const at = (i: number, j: number) => z[j * cols + i] ?? 0;
  const elev = (at(cx, cy) * (1 - fx) + at(cx + 1, cy) * fx) * (1 - fy) + (at(cx, cy + 1) * (1 - fx) + at(cx + 1, cy + 1) * fx) * fy;
  return { lon: (x / k + x0) * 360 - 180, lat: (Math.atan(Math.sinh(Math.PI * (1 - 2 * (y / k + y0)))) * 180) / Math.PI, elev: Math.round(elev) };
}
export const CENTRE = { lat: 37.6879, lon: -122.4208, elev: 72 };

export const useReducedMotion = () => useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);

const PX = BOX.w / W; // one screen pixel in map units
export const ORANGE = "#FF3B00";

export function Pin({ s, faded, tag, onOpen }: { s: Site; faded?: boolean; tag?: boolean; onOpen: () => void }) {
  return (
    <g transform={`translate(${s.x} ${s.y})`} role="button" tabIndex={0} aria-label={`${s.id}, ${s.name}, ${rockName(s.u)}`} className="ipad-pin" opacity={faded ? 0.3 : 1} style={{ cursor: "pointer", transition: "opacity 300ms ease" }} onClick={onOpen} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(); } }}>
      <title>{`${s.id} ${s.name}`}</title>
      <circle r="13" fill="transparent" />
      {/* 26 px fill, 1.5 px dark line, 2.5 px white ring */}
      <circle className="ring" r={15.75 * PX} fill="none" stroke="#FFFFFF" strokeWidth={2.5 * PX} />
      <circle r={13.75 * PX} fill={vivid(s.u)} stroke={RIM} strokeWidth={1.5 * PX} />
      {tag ? (
        <g transform="translate(12 -11)">
          <rect width="29" height="12" rx="3.5" fill={INK.navy} />
          <text x="14.5" y="8.7" fontSize="7.6" fontWeight="600" textAnchor="middle" fill="#fff" fontFamily={MONO}>{s.id}</text>
        </g>
      ) : null}
    </g>
  );
}

/** The selected spot: a pulsing orange ring and its coordinates. Drawn above every pin. */
export function Selected({ s }: { s: Site }) {
  const w = 214 * PX, h = 30 * PX, up = 58 * PX;
  return (
    <g transform={`translate(${s.x} ${s.y})`} style={{ pointerEvents: "none" }}>
      <circle className="ipad-pulse" r={20 * PX} fill="none" stroke={ORANGE} strokeWidth={3.5 * PX} />
      <circle r={20 * PX} fill="none" stroke={ORANGE} strokeWidth={3.5 * PX} />
      <rect x={-w / 2} y={-up} width={w} height={h} rx={8 * PX} fill={RIM} stroke="#FFFFFF" strokeWidth={1.5 * PX} />
      <text y={-up + 20.3 * PX} fontSize={15 * PX} fontWeight="700" textAnchor="middle" fill="#FFFFFF" style={{ fontVariantNumeric: "tabular-nums" }}>{coords(s.lat, s.lon)}</text>
    </g>
  );
}

/** play: run the view's loop by itself, for recording. step: freeze the view at one step, for exports. */
export const Demo = createContext<{ play: boolean; step: number | null; embed?: boolean }>({ play: false, step: null });
export function useSteps(steps: (() => void)[], ms: number) {
  const { play, step } = useContext(Demo);
  const now = useRef(steps);
  now.current = steps;
  useEffect(() => { if (step !== null) now.current.slice(0, step + 1).forEach((f) => f()); }, [step]);
  useEffect(() => {
    if (!play) return;
    let i = 0;
    now.current[0]();
    const t = setInterval(() => { i = (i + 1) % now.current.length; now.current[i](); }, ms);
    return () => clearInterval(t);
  }, [play, ms]);
}
