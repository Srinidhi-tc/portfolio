/* StraboSpot case study: shared page text and the rock texture. The cards are in StraboSpotCards.tsx. */
import React, { useId } from "react";
import { unit, type RockId } from "../../components/maps/SfGeologyMap";

/** Outcrop photo stand-in: a rock texture coloured by unit. Swap for real photos. */
export function Rock({ u, seed = 3, style }: { u: RockId; seed?: number; style?: React.CSSProperties }) {
  const id = useId().replace(/:/g, "");
  const c = unit(u).color;
  return (
    <div className="relative overflow-hidden" style={{ background: c, ...style }}>
      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" aria-hidden style={{ mixBlendMode: "multiply" }}>
        <filter id={`r${id}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency={u === "ch" ? "0.012 0.09" : u === "sp" ? "0.09" : "0.025 0.05"} numOctaves="4" seed={seed} />
          <feDiffuseLighting surfaceScale="4" lightingColor="#fff">
            <feDistantLight azimuth="225" elevation="45" />
          </feDiffuseLighting>
        </filter>
        <rect width="100%" height="100%" filter={`url(#r${id})`} opacity="0.75" />
      </svg>
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(255,255,255,0.12), rgba(0,0,0,0.22))" }} />
    </div>
  );
}

export const STRABO_SECTIONS = [
  { id: "ss06", n: "01", t: "The iPad App" },
  { id: "ss07", n: "02", t: "Built for the Field" },
  { id: "ss08", n: "03", t: "Who Pays & Who Shares" },
];

export const STRABO_PILLARS = [
  { t: "Map quality in two seconds", d: "Rock colours, faults and folds on the first screen, with a legend that stays open." },
  { t: "Photos in one click, not twelve", d: "Search-first discovery and a gallery beside the map, with no back-button loop." },
  { t: "Sharing that brings people in", d: "One-click field trips and photos that carry the geologist's name." },
];
