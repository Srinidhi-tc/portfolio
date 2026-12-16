/* StraboSpot case study: 20 cards in the same frame system as the Space 150 page.
   Metrics in [brackets] are placeholders until real numbers replace them. */
import React, { useEffect, useId, useState } from "react";
import { C, MONO, SANS, DASH, CHIP, Frame, Win as BaseWin, Micro, Pill, Tag, BtnPrimary, BtnSand, Check, Rule } from "./Space150CaseStudy";

/* StraboSpot keeps traffic lights on every floating window. */
const Win = (p: React.ComponentProps<typeof BaseWin>) => <BaseWin {...p} chrome={p.chrome ?? ((p.shadow ?? true) && p.style.top !== -1)} />;

/* ───────────────────────── geology tokens ───────────────────────── */

const S = {
  navy: "#1B2A41", // StraboSpot brand navy
  slate: "#46566B",
  fault: "#C62828",
  contact: "#1E1E1E",
  blue: "#2F6FD0",
};

type UnitId = "Qal" | "Dsh" | "Ols" | "Cq" | "pCg";
const UNITS: { id: UnitId; name: string; age: string; color: string; ink: string }[] = [
  { id: "Qal", name: "Quaternary Alluvium", age: "Q", color: "#F3E7B9", ink: "#6B5A1E" },
  { id: "Dsh", name: "Devonian Shale", age: "D", color: "#A9B8A2", ink: "#34452E" },
  { id: "Ols", name: "Ordovician Limestone", age: "O", color: "#8EC1D6", ink: "#1D4E63" },
  { id: "Cq", name: "Cambrian Quartzite", age: "Ꞓ", color: "#EAC77E", ink: "#6E4E10" },
  { id: "pCg", name: "Precambrian Granite", age: "pꞒ", color: "#E49A97", ink: "#7A2A27" },
];
const unit = (id: UnitId) => UNITS.find((u) => u.id === id)!;

/* polygons on a 1000 × 620 map, drawn back to front */
const POLY: Record<UnitId, string> = {
  Dsh: "M0,0 L1000,0 L1000,620 L0,620Z",
  Ols: "M560,0 L860,0 C830,150 790,250 720,350 C660,440 520,500 0,520 L0,430 C300,420 470,360 540,250 C590,170 580,80 560,0Z",
  Cq: "M330,0 L560,0 C580,80 590,170 540,250 C470,360 300,420 0,430 L0,330 C150,320 260,280 320,200 C370,130 360,60 330,0Z",
  pCg: "M0,0 L330,0 C360,60 370,130 320,200 C260,280 150,320 0,330Z",
  Qal: "M0,560 C180,530 320,575 480,548 C640,522 800,575 1000,550 L1000,620 L0,620Z",
};
const FAULT = "M610,-10 C635,120 650,230 690,350 C725,450 760,540 790,640";
const DIPS = [
  { x: 190, y: 120, s: 42, d: 38, u: "pCg" as UnitId },
  { x: 430, y: 170, s: 35, d: 24, u: "Cq" as UnitId },
  { x: 360, y: 330, s: 50, d: 31, u: "Cq" as UnitId },
  { x: 700, y: 150, s: 28, d: 45, u: "Ols" as UnitId },
  { x: 560, y: 430, s: 60, d: 18, u: "Ols" as UnitId },
  { x: 860, y: 330, s: 12, d: 52, u: "Dsh" as UnitId },
];
const SPOTS = [
  { x: 250, y: 210, u: "pCg" as UnitId },
  { x: 455, y: 270, u: "Cq" as UnitId },
  { x: 640, y: 300, u: "Ols" as UnitId },
  { x: 880, y: 210, u: "Dsh" as UnitId },
  { x: 380, y: 545, u: "Qal" as UnitId },
];

/** Strike-and-dip symbol: long strike line, short dip tick, dip number. */
const DipSymbol = ({ x, y, s, d, halo = true, k = 1 }: { x: number; y: number; s: number; d: number; halo?: boolean; k?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${s})`}>
    {halo ? <path d={`M${-16 * k},0 L${16 * k},0 M0,0 L0,${7 * k}`} stroke="#fff" strokeWidth={4.5 * k} strokeLinecap="round" /> : null}
    <path d={`M${-16 * k},0 L${16 * k},0 M0,0 L0,${7 * k}`} stroke={S.contact} strokeWidth={1.6 * k} strokeLinecap="round" />
    <text x={9 * k} y={15 * k} transform={`rotate(${-s} ${9 * k} ${15 * k})`} fontSize={11 * k} fontFamily={SANS} fontWeight={600} fill={S.contact} stroke="#fff" strokeWidth={3 * k} paintOrder="stroke">
      {d}
    </text>
  </g>
);

/** The geologic map: hillshade, contours, unit polygons, contacts, a fault and strike/dip symbols. */
function GeoMap({ hi, halos = true, flat = false, dim = 0.22, spots = true }: { hi?: UnitId | null; halos?: boolean; flat?: boolean; dim?: number; spots?: boolean }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 1000 620" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <filter id={`hs${id}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.006 0.009" numOctaves="5" seed="7" result="n" />
          <feDiffuseLighting in="n" surfaceScale="9" lightingColor="#fff" result="l">
            <feDistantLight azimuth="315" elevation="38" />
          </feDiffuseLighting>
          <feColorMatrix in="l" type="saturate" values="0" />
        </filter>
      </defs>
      <rect width="1000" height="620" fill="#D9D3C4" />
      {(Object.keys(POLY) as UnitId[]).map((u) => (
        <path
          key={u}
          d={POLY[u]}
          fill={flat ? "#E4DFD3" : unit(u).color}
          opacity={hi && hi !== u ? dim : 0.92}
          stroke={S.contact}
          strokeWidth={1.2}
          style={{ transition: "opacity 420ms ease" }}
        />
      ))}
      {/* hillshade, multiplied over the units */}
      <rect width="1000" height="620" filter={`url(#hs${id})`} style={{ mixBlendMode: "multiply" }} opacity="0.55" />
      {Array.from({ length: 16 }).map((_, i) => (
        <path
          key={i}
          d={`M-20,${40 + i * 38} C200,${20 + i * 38 + (i % 3) * 14} 380,${70 + i * 36} 560,${48 + i * 37} S860,${30 + i * 39} 1020,${60 + i * 37}`}
          fill="none"
          stroke="#7A5C32"
          strokeOpacity={i % 5 === 0 ? 0.3 : 0.14}
          strokeWidth={i % 5 === 0 ? 1.1 : 0.7}
        />
      ))}
      {hi && halos ? (
        <path d={POLY[hi]} fill="none" stroke={unit(hi).color} strokeWidth="9" strokeOpacity="0.9" style={{ filter: "drop-shadow(0 0 6px rgba(255,255,255,0.9))" }} />
      ) : null}
      <path d={FAULT} stroke="#fff" strokeWidth="6.5" fill="none" />
      <path d={FAULT} stroke={S.fault} strokeWidth="3" fill="none" />
      {DIPS.map((p) => (
        <g key={`${p.x}`} opacity={hi && hi !== p.u ? 0.35 : 1} style={{ transition: "opacity 420ms ease" }}>
          <DipSymbol {...p} />
        </g>
      ))}
      {spots
        ? SPOTS.map((p) => {
            const on = !hi || hi === p.u;
            return (
              <g key={`${p.x}`} transform={`translate(${p.x} ${p.y})`} opacity={on ? 1 : 0.35} style={{ transition: "opacity 420ms ease" }}>
                {halos && on ? <circle r="17" fill={unit(p.u).color} opacity="0.55" /> : null}
                <circle r="8.5" fill="#fff" stroke={S.navy} strokeWidth="2.2" />
                <circle r="3.4" fill={S.navy} />
              </g>
            );
          })
        : null}
    </svg>
  );
}

/** Outcrop photo stand-in: a rock texture coloured by unit. Swap for real photos. */
function Rock({ u, seed = 3, style }: { u: UnitId; seed?: number; style?: React.CSSProperties }) {
  const id = useId().replace(/:/g, "");
  const c = unit(u).color;
  return (
    <div className="relative overflow-hidden" style={{ background: c, ...style }}>
      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" aria-hidden style={{ mixBlendMode: "multiply" }}>
        <filter id={`r${id}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency={u === "Dsh" ? "0.012 0.09" : u === "pCg" ? "0.09" : "0.025 0.05"} numOctaves="4" seed={seed} />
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

const Chip = ({ u, on = false, onEnter }: { u: UnitId; on?: boolean; onEnter?: () => void }) => {
  const x = unit(u);
  return (
    <span
      onMouseEnter={onEnter}
      className="inline-flex items-center gap-2 whitespace-nowrap px-2.5 py-1 text-[12.5px] font-medium"
      style={{ borderRadius: 6, background: on ? x.color : "#fff", color: on ? x.ink : C.ink, border: `1px solid ${on ? x.ink : "rgba(0,0,0,0.12)"}`, boxShadow: on ? `0 0 0 3px ${x.color}66` : "none", transition: "all 300ms ease" }}
    >
      <span className="h-3 w-3" style={{ background: x.color, borderRadius: 3, border: `1px solid ${x.ink}` }} />
      {x.name}
    </span>
  );
};

const useTick = (ms: number, n: number) => {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % n), ms);
    return () => clearInterval(t);
  }, [ms, n]);
  return i;
};

const SearchIcon = ({ size = 15, color = C.muted }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" aria-hidden>
    <circle cx="7" cy="7" r="4.5" />
    <path d="M10.5 10.5 14 14" />
  </svg>
);

const Kbd = ({ children }: { children: React.ReactNode }) => (
  <span className="inline-flex h-[20px] min-w-[20px] items-center justify-center px-1.5 text-[11px]" style={{ fontFamily: SANS, border: "1px solid rgba(0,0,0,0.14)", borderRadius: 5, color: C.muted, background: "#fff" }}>
    {children}
  </span>
);

const Head = ({ t, s, right }: { t: string; s?: string; right?: React.ReactNode }) => (
  <div className="flex items-center justify-between gap-4 px-6 py-4">
    <div>
      <div className="text-[15px] font-semibold" style={{ color: C.ink }}>{t}</div>
      {s ? <div className="text-[12px]" style={{ color: C.muted }}>{s}</div> : null}
    </div>
    {right}
  </div>
);

/* ═════════════════════════ 01 · geologic unit map hero ═════════════════════════ */

function Card01() {
  return (
    <Win style={{ left: 90, right: -1, top: 80, bottom: -1 }}>
      <div className="flex items-center gap-3 px-5 py-3" style={{ borderBottom: DASH }}>
        <span className="text-[13px] font-semibold" style={{ color: S.navy }}>Big Horn Basin field area</span>
        <span className="text-[12px]" style={{ color: C.muted }}>USGS hillshade, 1:24,000</span>
        <span className="ml-auto flex items-center gap-2">
          <Pill>214 spots</Pill>
          <Pill>loaded 1.8 s</Pill>
        </span>
      </div>
      <div className="relative flex-1">
        <GeoMap />
        {/* stratigraphic legend drawer */}
        <div className="absolute right-6 top-6 w-[300px]" style={{ background: "rgba(250,248,245,0.94)", backdropFilter: "blur(12px)", borderRadius: 10, border: "0.5px solid rgba(0,0,0,0.18)", boxShadow: "0 10px 30px rgba(0,0,0,0.12)" }}>
          <div className="px-4 pb-2 pt-3">
            <div className="text-[13px] font-semibold" style={{ color: C.ink }}>Stratigraphic legend</div>
            <div className="text-[11.5px]" style={{ color: C.muted }}>Youngest at top</div>
          </div>
          <Rule />
          {UNITS.map((u) => (
            <div key={u.id} className="flex items-center gap-3 px-4 py-2">
              <span className="h-5 w-7 shrink-0" style={{ background: u.color, border: `1px solid ${u.ink}`, borderRadius: 3 }} />
              <span className="text-[12.5px]" style={{ color: C.ink }}>{u.name}</span>
              <span className="ml-auto text-[11px]" style={{ fontFamily: MONO, color: C.label }}>{u.age}</span>
            </div>
          ))}
          <Rule />
          <div className="flex flex-col gap-1.5 px-4 py-3 text-[12px]" style={{ color: C.body }}>
            <span className="flex items-center gap-2"><span className="w-6" style={{ borderTop: `3px solid ${S.fault}` }} /> Fault</span>
            <span className="flex items-center gap-2"><span className="w-6" style={{ borderTop: `1.5px solid ${S.contact}` }} /> Contact</span>
            <span className="flex items-center gap-2">
              <svg width="24" height="14" aria-hidden><path d="M2,5 L22,5 M12,5 L12,11" stroke={S.contact} strokeWidth="1.6" /></svg> Strike and dip
            </span>
          </div>
        </div>
      </div>
    </Win>
  );
}

/* ═════════════════════════ 02 · unit colour scrubbing (motion) ═════════════════════════ */

function Card02() {
  const order: (UnitId | null)[] = ["Cq", "pCg", "Ols", null];
  const i = useTick(1000, order.length);
  const [hover, setHover] = useState<UnitId | null>(null);
  const hi = hover ?? order[i];
  return (
    <Win style={{ left: -1, right: 60, top: 70, bottom: -1 }}>
      <div className="relative flex-1">
        <GeoMap hi={hi} />
      </div>
      <div className="flex flex-wrap gap-2 px-5 py-4" style={{ borderTop: DASH }} onMouseLeave={() => setHover(null)}>
        {(["Cq", "pCg", "Ols"] as UnitId[]).map((u) => (
          <Chip key={u} u={u} on={hi === u} onEnter={() => setHover(u)} />
        ))}
        <span className="inline-flex items-center gap-2 px-2.5 py-1 text-[12.5px] font-medium" style={{ borderRadius: 6, border: `1px solid ${S.fault}`, color: S.fault, background: "#fff" }}>
          <span className="w-4" style={{ borderTop: `3px solid ${S.fault}` }} /> Fault zone
        </span>
      </div>
    </Win>
  );
}

/* ═════════════════════════ 03 · spot inspection card ═════════════════════════ */

function Card03() {
  const u = unit("Cq");
  return (
    <>
      <div className="absolute inset-0"><GeoMap hi="Cq" dim={0.5} /></div>
      <Win style={{ left: 300, width: 380, top: 120 }}>
        <div className="flex items-start justify-between px-5 pb-3 pt-4">
          <div>
            <div className="text-[15px] font-semibold" style={{ color: C.ink }}>Spot 118</div>
            <div className="text-[12px]" style={{ color: C.muted }}>Sheep Mountain anticline, east limb</div>
          </div>
          <span className="px-2 py-0.5 text-[11.5px] font-semibold" style={{ borderRadius: 5, background: u.color, color: u.ink, border: `1px solid ${u.ink}` }}>
            {u.name}
          </span>
        </div>
        <Rule />
        <div className="grid grid-cols-3 px-5 py-3">
          {[["Strike", "042°"], ["Dip", "38° SE"], ["Elevation", "1,612 m"]].map(([k, v]) => (
            <div key={k}>
              <div className="text-[11px]" style={{ color: C.label }}>{k}</div>
              <div className="text-[17px] font-semibold" style={{ fontFamily: MONO, color: C.ink }}>{v}</div>
            </div>
          ))}
        </div>
        <Rule />
        <div className="grid grid-cols-3 gap-2 px-5 py-3">
          {[4, 9, 13].map((s) => (
            <Rock key={s} u="Cq" seed={s} style={{ height: 70, borderRadius: 6 }} />
          ))}
        </div>
        <div className="flex items-center justify-between px-5 pb-4 text-[12px]" style={{ color: C.muted }}>
          <span style={{ fontFamily: MONO }}>44.6215° N, 108.1192° W</span>
          <span style={{ color: S.blue }}>Open spot →</span>
        </div>
      </Win>
      {/* anchor stem to the pin */}
      <svg className="absolute" style={{ left: 0, top: 0 }} width="720" height="720" aria-hidden>
        <path d="M455,470 L455,520" stroke={S.navy} strokeWidth="2" strokeDasharray="3 3" />
      </svg>
    </>
  );
}

/* ═════════════════════════ 04 · pixel crop of symbology ═════════════════════════ */

function Card04() {
  return (
    <div className="absolute inset-0" style={{ background: "#141518" }}>
      <div className="absolute overflow-hidden" style={{ left: 60, top: 60, width: 820, bottom: 60, borderRadius: 10, border: "1px solid #2A2C32" }}>
        <svg viewBox="560 180 170 110" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
          <rect x="0" y="0" width="1000" height="620" fill="#D9D3C4" />
          <path d={POLY.Ols} fill={unit("Ols").color} stroke={S.contact} strokeWidth="1.2" />
          <path d={POLY.Cq} fill={unit("Cq").color} stroke={S.contact} strokeWidth="1.2" />
          {Array.from({ length: 16 }).map((_, i) => (
            <path key={i} d={`M-20,${40 + i * 38} C200,${20 + i * 38} 380,${70 + i * 36} 560,${48 + i * 37} S860,${30 + i * 39} 1020,${60 + i * 37}`} fill="none" stroke="#7A5C32" strokeOpacity="0.35" strokeWidth="0.7" />
          ))}
          <path d={FAULT} stroke="#fff" strokeWidth="6.5" fill="none" />
          <path d={FAULT} stroke={S.fault} strokeWidth="3" fill="none" />
          <circle cx="640" cy="230" r="17" fill={unit("Ols").color} opacity="0.55" />
          <circle cx="640" cy="230" r="8.5" fill="#fff" stroke={S.navy} strokeWidth="2.2" />
          <circle cx="640" cy="230" r="3.4" fill={S.navy} />
          <DipSymbol x={600} y={255} s={28} d={45} />
        </svg>
        {/* pixel grid */}
        <div className="pointer-events-none absolute inset-0" style={{ backgroundImage: "linear-gradient(rgba(0,0,0,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.08) 1px, transparent 1px)", backgroundSize: "24px 24px" }} />
        <div className="absolute left-4 top-4 px-2 py-1 text-[12px] font-semibold" style={{ fontFamily: MONO, background: "#141518", color: "#EDEAE3", borderRadius: 5 }}>300%</div>
      </div>
      <div className="absolute flex flex-col gap-6" style={{ left: 920, right: 60, top: 70 }}>
        <div>
          <div className="text-[24px] font-semibold" style={{ color: "#EDEAE3" }}>Symbol anatomy</div>
          <div className="mt-1 text-[14px]" style={{ color: "#8E8A80" }}>Legible over noisy contours</div>
        </div>
        {[
          ["Fault line", "3 px crimson on a 6.5 px white halo", S.fault],
          ["Strike and dip", "1.6 px stroke, 4.5 px white halo, dip number with a paint-order outline", "#EDEAE3"],
          ["Lithology ring", "OKLCH-matched halo, 55% over the hillshade", unit("Ols").color],
          ["Contours", "0.7 px at 35%, always below symbols", "#7A5C32"],
        ].map(([t, d, c]) => (
          <div key={t} className="flex gap-3">
            <span className="mt-1.5 h-3 w-3 shrink-0" style={{ background: c, borderRadius: 3 }} />
            <div>
              <div className="text-[15px] font-semibold" style={{ color: "#EDEAE3" }}>{t}</div>
              <div className="text-[13px] leading-[1.5]" style={{ color: "#A8A49B" }}>{d}</div>
            </div>
          </div>
        ))}
        <div className="mt-2 flex flex-col gap-2 pt-5" style={{ borderTop: "1px solid #2A2C32" }}>
          {[["Fault on hillshade", "[5.8:1]"], ["Dip label on quartzite", "[7.2:1]"], ["Spot pin on limestone", "[4.9:1]"]].map(([k, v]) => (
            <div key={k} className="flex justify-between text-[13px]">
              <span style={{ color: "#A8A49B" }}>{k}</span>
              <span style={{ fontFamily: MONO, color: "#7FD1A8" }}>{v} AA</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ═════════════════════════ 05 · faceted search & command bar ═════════════════════════ */

function Card05() {
  const facets = [
    ["Rock type / unit", ["Cambrian Quartzite", "Precambrian Granite", "Devonian Shale"], [128, 64, 41]],
    ["Structure", ["Fold", "Fault", "Strike/dip"], [57, 33, 402]],
    ["Field trip region", ["Big Horn Basin", "Front Range", "Black Hills"], [214, 96, 51]],
  ] as const;
  return (
    <Win style={{ left: 160, right: 160, top: 90 }}>
      <div className="flex items-center gap-3 px-5 py-4">
        <SearchIcon size={18} />
        <span className="text-[18px]" style={{ color: C.ink }}>
          quartzite outcrops with photos near
          <span style={{ color: C.faint }}> Sheep Mountain</span>
          <span className="ml-[1px] inline-block h-[20px] w-[1.5px] align-middle" style={{ background: C.ink, animation: "s150blink 1.05s steps(1) infinite" }} />
        </span>
        <span className="ml-auto flex gap-1"><Kbd>⌘</Kbd><Kbd>K</Kbd></span>
      </div>
      <div className="flex flex-wrap gap-2 px-5 pb-4">
        <Tag tone="gold">Unit: Cambrian Quartzite</Tag>
        <Tag tone="blue">Has outcrop photos</Tag>
        <Tag tone="teal">Within 10 km</Tag>
        <span className="text-[12px]" style={{ color: S.blue }}>+ Add filter</span>
      </div>
      <Rule />
      <div className="grid grid-cols-[260px_1fr]">
        <div className="flex flex-col gap-5 px-5 py-4" style={{ borderRight: DASH }}>
          {facets.map(([t, opts, n]) => (
            <div key={t}>
              <Micro>{t}</Micro>
              {opts.map((o, i) => (
                <div key={o} className="mt-2 flex items-center gap-2 text-[13px]" style={{ color: C.ink }}>
                  <span className="flex h-4 w-4 items-center justify-center" style={{ borderRadius: 4, border: `1px solid ${i === 0 ? S.blue : "rgba(0,0,0,0.2)"}`, background: i === 0 ? S.blue : "#fff" }}>
                    {i === 0 ? <Check color="#fff" /> : null}
                  </span>
                  {o}
                  <span className="ml-auto text-[12px]" style={{ fontFamily: MONO, color: C.label }}>{n[i]}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="flex flex-col">
          <div className="px-5 pt-3 text-[12px]" style={{ color: C.muted }}>Suggestions</div>
          {[
            ["Cambrian Quartzite outcrops, Sheep Mountain", "unit + place", "Cq"],
            ["Quartzite with cross-bedding photos", "unit + feature", "Cq"],
            ["Spots on the Sheep Mountain thrust", "structure + place", "Ols"],
          ].map(([t, k, u], i) => (
            <div key={t} className="flex items-center gap-3 px-5 py-3" style={{ background: i === 0 ? "rgba(47,111,208,0.08)" : "transparent" }}>
              <Rock u={u as UnitId} seed={i + 2} style={{ width: 44, height: 44, borderRadius: 6 }} />
              <div>
                <div className="text-[14px]" style={{ color: C.ink }}>{t}</div>
                <div className="text-[12px]" style={{ color: C.muted }}>{k}</div>
              </div>
              <span className="ml-auto text-[12px]" style={{ fontFamily: MONO, color: C.label }}>{[38, 12, 21][i]} spots</span>
            </div>
          ))}
          <Rule />
          <div className="flex items-center gap-4 px-5 py-3 text-[12px]" style={{ color: C.muted }}>
            <span className="flex items-center gap-1.5"><Kbd>↑</Kbd><Kbd>↓</Kbd> move</span>
            <span className="flex items-center gap-1.5"><Kbd>↵</Kbd> open on map</span>
            <span className="ml-auto">No folders to open: Account, Project, Dataset, Spot</span>
          </div>
        </div>
      </div>
    </Win>
  );
}

/* ═════════════════════════ 06 · gallery beside the map (motion) ═════════════════════════ */

function Card06() {
  const shots: { u: UnitId; seed: number; spot: number }[] = [
    { u: "Cq", seed: 2, spot: 1 },
    { u: "Cq", seed: 6, spot: 1 },
    { u: "pCg", seed: 3, spot: 0 },
    { u: "Ols", seed: 8, spot: 2 },
    { u: "Dsh", seed: 5, spot: 3 },
    { u: "Qal", seed: 11, spot: 4 },
  ];
  const i = useTick(1400, shots.length);
  const cur = shots[i];
  const p = SPOTS[cur.spot];
  return (
    <Win style={{ left: 60, right: -1, top: 70, bottom: -1 }}>
      <div className="grid flex-1 grid-cols-[1fr_520px]">
        <div className="relative">
          <GeoMap hi={cur.u} dim={0.55} />
          <svg viewBox="0 0 1000 620" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
            <circle cx={p.x} cy={p.y} r="26" fill="none" stroke={S.blue} strokeWidth="3" style={{ transition: "all 500ms ease" }}>
              <animate attributeName="r" values="18;30;18" dur="1.4s" repeatCount="indefinite" />
            </circle>
          </svg>
          <div className="absolute bottom-5 left-5 px-3 py-1.5 text-[12px] font-medium" style={{ background: "#fff", borderRadius: 6, color: C.ink, boxShadow: "0 4px 12px rgba(0,0,0,0.12)" }}>
            1 click from search: no back button
          </div>
        </div>
        <div className="flex flex-col" style={{ borderLeft: DASH, background: "#fff" }}>
          <Head t="Outcrop photos" s={`${unit(cur.u).name}, spot ${110 + i}`} right={<span className="flex gap-1"><Kbd>←</Kbd><Kbd>→</Kbd></span>} />
          <div className="px-5">
            <Rock u={cur.u} seed={cur.seed} style={{ height: 380, borderRadius: 8, transition: "background 500ms ease" }} />
          </div>
          <div className="flex gap-2 overflow-hidden px-5 py-4">
            {shots.map((s, k) => (
              <Rock key={k} u={s.u} seed={s.seed} style={{ width: 70, height: 56, flexShrink: 0, borderRadius: 5, outline: k === i ? `2.5px solid ${S.blue}` : "none", outlineOffset: 2, opacity: k === i ? 1 : 0.7, transition: "opacity 300ms" }} />
            ))}
          </div>
          <div className="px-5 text-[12px]" style={{ color: C.muted }}>
            Photo {i + 1} of [52] in this field area
          </div>
        </div>
      </div>
    </Win>
  );
}

/* ═════════════════════════ 07 · search ranking model ═════════════════════════ */

function Card07() {
  const sig = [
    ["Spatial proximity", "distance to the trip route", 0.35, S.blue],
    ["Geologic unit match", "unit and age from the legend", 0.3, unit("Cq").ink],
    ["Photo presence", "spots with outcrop photos rank higher", 0.2, "#2B7A78"],
    ["Peer verification", "reviewed by another geologist", 0.15, S.navy],
  ] as const;
  return (
    <Win style={{ left: 50, right: 50, top: 60 }}>
      <Head t="Search ranking" s="Pre-trip scouting score" right={<Pill>[weights: placeholder]</Pill>} />
      <Rule />
      <div className="flex flex-col gap-4 px-6 py-5">
        {sig.map(([t, d, w, c]) => (
          <div key={t}>
            <div className="flex items-baseline justify-between">
              <span className="text-[14px] font-semibold" style={{ color: C.ink }}>{t}</span>
              <span className="text-[13px]" style={{ fontFamily: MONO, color: c }}>× {w.toFixed(2)}</span>
            </div>
            <div className="text-[12px]" style={{ color: C.muted }}>{d}</div>
            <div className="mt-2 h-[6px]" style={{ background: "#ECE7DC", borderRadius: 3 }}>
              <div className="h-full" style={{ width: `${w * 260}%`, background: c, borderRadius: 3 }} />
            </div>
          </div>
        ))}
      </div>
      <Rule />
      <div className="px-6 py-4 text-[13px]" style={{ fontFamily: MONO, color: C.body, lineHeight: 1.8 }}>
        score = 0.35·near + 0.30·unit + 0.20·photo + 0.15·peer
        <div style={{ color: C.label }}>indexed fields: unit, strike, dip, media[], coords, verified_by</div>
      </div>
    </Win>
  );
}

/* ═════════════════════════ 08 · zero-state search ═════════════════════════ */

function Card08() {
  const groups: [string, string, [string, string, UnitId][]][] = [
    ["Popular field trip outcrops", "Most opened before trips this month", [["Sheep Mountain anticline", "Big Horn Basin", "Cq"], ["Red Rocks Park", "Front Range", "pCg"]]],
    ["Recent fault maps", "From geologists you follow", [["Rattlesnake Mountain fault", "Cody, WY", "Ols"]]],
    ["Photographed type localities", "Reference outcrops with photos", [["Flathead Sandstone type section", "Montana", "Cq"], ["Bighorn Dolomite", "Wyoming", "Dsh"]]],
  ];
  return (
    <Win style={{ left: 60, right: -1, top: 60 }}>
      <div className="flex items-center gap-3 px-5 py-4" style={{ borderBottom: DASH }}>
        <SearchIcon size={17} />
        <span className="text-[15px]" style={{ color: C.faint }}>Search units, structures, places</span>
        <span className="ml-1 inline-block h-[18px] w-[1.5px]" style={{ background: C.ink, animation: "s150blink 1.05s steps(1) infinite" }} />
      </div>
      {groups.map(([t, s, rows]) => (
        <div key={t} className="px-5 pt-4">
          <div className="text-[13px] font-semibold" style={{ color: C.ink }}>{t}</div>
          <div className="text-[11.5px]" style={{ color: C.muted }}>{s}</div>
          {rows.map(([n, where, u], k) => (
            <div key={n} className="mt-2 flex items-center gap-3">
              <Rock u={u} seed={k + 5} style={{ width: 40, height: 40, borderRadius: 6 }} />
              <div>
                <div className="text-[13.5px]" style={{ color: C.ink }}>{n}</div>
                <div className="text-[11.5px]" style={{ color: C.muted }}>{where}</div>
              </div>
            </div>
          ))}
        </div>
      ))}
      <div className="h-5" />
    </Win>
  );
}

/* ═════════════════════════ 09 · photo card detail crop ═════════════════════════ */

function Card09() {
  return (
    <>
      <div className="absolute overflow-hidden" style={{ left: 120, top: 70, width: 900, height: 760, borderRadius: 14, boxShadow: "0 22px 70px rgba(0,0,0,0.22)", border: "0.5px solid rgba(0,0,0,0.18)" }}>
        <Rock u="Cq" seed={6} style={{ position: "absolute", inset: 0 }} />
        {/* compass */}
        <div className="absolute left-8 top-8 flex items-center gap-3 px-3 py-2" style={{ background: "rgba(20,21,24,0.72)", borderRadius: 8, color: "#fff" }}>
          <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden>
            <circle cx="17" cy="17" r="15" fill="none" stroke="#fff" strokeOpacity="0.5" />
            <g transform="rotate(25 17 17)">
              <path d="M17 4 L21 17 L17 15 L13 17Z" fill={S.fault} />
              <path d="M17 30 L21 17 L17 19 L13 17Z" fill="#fff" />
            </g>
          </svg>
          <div>
            <div className="text-[14px] font-semibold">Looking N 25° E</div>
            <div className="text-[11.5px] opacity-75">Camera azimuth from device</div>
          </div>
        </div>
        {/* scale bar */}
        <div className="absolute bottom-8 left-8 px-3 py-2" style={{ background: "rgba(20,21,24,0.72)", borderRadius: 8 }}>
          <div className="flex h-[8px] w-[180px]" style={{ border: "1.5px solid #fff" }}>
            <span className="flex-1 bg-white" /><span className="flex-1" /><span className="flex-1 bg-white" /><span className="flex-1" />
          </div>
          <div className="mt-1 flex justify-between text-[11px] text-white" style={{ fontFamily: MONO }}><span>0</span><span>10 cm</span></div>
        </div>
        <span className="absolute right-8 top-8 px-2.5 py-1 text-[13px] font-semibold" style={{ borderRadius: 6, background: unit("Cq").color, color: unit("Cq").ink, border: `1px solid ${unit("Cq").ink}` }}>Cambrian Quartzite</span>
      </div>
      <Win style={{ left: 820, width: 520, top: 470 }}>
        <Head t="Thin sections" s="Click to inspect under the microscope" />
        <Rule />
        {[["TS-118a", "Cross-polarized, 4×"], ["TS-118b", "Plane light, 10×"]].map(([n, d], k) => (
          <div key={n} className="flex items-center gap-3 px-6 py-3">
            <div className="h-12 w-12 overflow-hidden" style={{ borderRadius: "50%" }}>
              <Rock u={k ? "Ols" : "pCg"} seed={k + 20} style={{ width: 48, height: 48 }} />
            </div>
            <div>
              <div className="text-[14px] font-medium" style={{ fontFamily: MONO, color: C.ink }}>{n}</div>
              <div className="text-[12px]" style={{ color: C.muted }}>{d}</div>
            </div>
            <span className="ml-auto text-[13px]" style={{ color: S.blue }}>Inspect →</span>
          </div>
        ))}
        <div className="h-2" />
      </Win>
    </>
  );
}

/* ═════════════════════════ 10 · growth loop: before and after ═════════════════════════ */

function Card10() {
  const Step = ({ t, bad }: { t: string; bad?: boolean }) => (
    <div className="px-4 py-3 text-[14px] font-medium" style={{ borderRadius: 8, background: bad ? "#F4EDEC" : "#fff", color: bad ? "#7A2A27" : C.ink, border: `1px solid ${bad ? "#E3C3C0" : "rgba(0,0,0,0.1)"}`, boxShadow: bad ? "none" : "0 2px 8px rgba(0,0,0,0.06)" }}>
      {t}
    </div>
  );
  const Arrow = () => <span className="text-[18px]" style={{ color: C.faint }}>→</span>;
  return (
    <div className="absolute inset-0 flex flex-col justify-center gap-14 px-24">
      <div>
        <div className="text-[28px] font-semibold" style={{ color: C.ink }}>Growth loop</div>
        <div className="mt-1 text-[16px]" style={{ color: C.muted }}>From friction to advocacy</div>
      </div>
      <div>
        <Micro>Before</Micro>
        <div className="mt-3 flex items-center gap-4">
          <Step bad t="12 steps deep in a project" /><Arrow />
          <Step bad t="Screenshots with no name on them" /><Arrow />
          <Step bad t="No one outside sees StraboSpot" />
        </div>
      </div>
      <div>
        <Micro>After</Micro>
        <div className="relative mt-3 flex items-center gap-4">
          <Step t="Search before the trip" /><Arrow />
          <Step t="Share the trip in 1 click" /><Arrow />
          <Step t="Named photos in classes and talks" /><Arrow />
          <Step t="Peers sign up" />
          <svg className="absolute left-0 top-full" width="1240" height="70" aria-hidden>
            <path d="M1150,6 C1150,60 1100,62 600,62 C120,62 90,60 90,8" fill="none" stroke={S.blue} strokeWidth="2" strokeDasharray="5 5" />
            <path d="M84,16 L90,4 L96,16" fill="none" stroke={S.blue} strokeWidth="2" />
          </svg>
        </div>
        <div className="mt-20 text-[13px]" style={{ color: S.blue }}>New users bring their own field trips, and the loop runs again.</div>
      </div>
    </div>
  );
}

/* ═════════════════════════ 11 · one-click share sheet ═════════════════════════ */

function Card11() {
  return (
    <>
      <Win style={{ left: -1, right: -1, top: 50, height: 74 }} chrome={false} shadow={false}>
        <div className="flex h-full items-center gap-3 px-6">
          <span className="text-[14px] font-semibold" style={{ color: C.ink }}>Big Horn Basin trip</span>
          <span className="text-[12px]" style={{ color: C.muted }}>GEOL 3010, 24 students</span>
          <span className="ml-auto flex items-center gap-2 px-3 py-1.5 text-[13px] font-medium text-white" style={{ background: S.blue, borderRadius: 6 }}>Share field trip</span>
        </div>
      </Win>
      <Win style={{ left: 120, right: 50, top: 124 }}>
        <Head t="Share field trip" s="One click, three formats" />
        <Rule />
        {[
          ["Live web link", "Students open it without an account", true],
          ["PDF field guide", "Map, legend, stop list, photos", false],
          ["KMZ / GeoJSON", "For Google Earth and GIS", false],
        ].map(([t, d, on]) => (
          <div key={t as string} className="flex items-center gap-3 px-6 py-3">
            <span className="flex h-4 w-4 items-center justify-center" style={{ borderRadius: "50%", border: `1.5px solid ${on ? S.blue : "rgba(0,0,0,0.25)"}` }}>
              {on ? <span className="h-2 w-2" style={{ borderRadius: "50%", background: S.blue }} /> : null}
            </span>
            <div>
              <div className="text-[14px] font-medium" style={{ color: C.ink }}>{t}</div>
              <div className="text-[12px]" style={{ color: C.muted }}>{d}</div>
            </div>
          </div>
        ))}
        <Rule />
        <div className="flex items-center gap-2 px-6 py-4">
          <div className="flex-1 px-3 py-2 text-[12.5px]" style={{ fontFamily: MONO, background: "#F2EFE9", borderRadius: 6, color: C.body }}>strabospot.org/trip/bighorn-3010</div>
          <BtnPrimary>Copy link</BtnPrimary>
        </div>
      </Win>
    </>
  );
}

/* ═════════════════════════ 12 · watermarked gallery ═════════════════════════ */

function Card12() {
  const tiles: [UnitId, number][] = [["Cq", 2], ["pCg", 3], ["Ols", 8], ["Dsh", 5]];
  return (
    <div className="absolute grid grid-cols-2 gap-3" style={{ left: 50, right: 50, top: 50, bottom: 50 }}>
      {tiles.map(([u, s], k) => (
        <div key={k} className="relative overflow-hidden" style={{ borderRadius: 8, boxShadow: "0 10px 30px rgba(0,0,0,0.14)" }}>
          <Rock u={u} seed={s} style={{ position: "absolute", inset: 0 }} />
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between px-3 py-2" style={{ background: "linear-gradient(transparent, rgba(0,0,0,0.6))", color: "#fff" }}>
            <div>
              <div className="text-[12px] font-semibold">[Geologist name], [University]</div>
              <div className="text-[10.5px] opacity-80" style={{ fontFamily: MONO }}>44.62° N, 108.12° W</div>
            </div>
            <span className="text-[10.5px] font-semibold tracking-wide opacity-90">StraboSpot</span>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ═════════════════════════ 13 · watermark customizer (motion) ═════════════════════════ */

function Card13() {
  const opts = ["Author name", "Strike/dip overlay", "Coordinates", "StraboSpot mark"];
  const i = useTick(1100, 8);
  const on = opts.map((_, k) => (i < 4 ? k <= i : k > i - 4));
  return (
    <Win style={{ left: 80, right: 80, top: 70, bottom: 60 }}>
      <div className="grid flex-1 grid-cols-[1fr_340px]">
        <div className="relative m-5 overflow-hidden" style={{ borderRadius: 8 }}>
          <Rock u="Cq" seed={6} style={{ position: "absolute", inset: 0 }} />
          {on[1] ? (
            <svg className="absolute" style={{ left: "45%", top: "40%" }} width="120" height="80" aria-hidden>
              <DipSymbol x={60} y={40} s={42} d={38} k={2.2} />
            </svg>
          ) : null}
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between px-5 py-4" style={{ background: "linear-gradient(transparent, rgba(0,0,0,0.6))", color: "#fff", minHeight: 70 }}>
            <div>
              {on[0] ? <div className="text-[16px] font-semibold">[Geologist name], [University]</div> : null}
              {on[2] ? <div className="text-[13px] opacity-80" style={{ fontFamily: MONO }}>44.6215° N, 108.1192° W</div> : null}
            </div>
            {on[3] ? <span className="text-[14px] font-semibold tracking-wide">StraboSpot</span> : null}
          </div>
        </div>
        <div className="flex flex-col" style={{ borderLeft: DASH }}>
          <Head t="Export preview" s="Updates as you toggle" />
          <Rule />
          {opts.map((o, k) => (
            <div key={o} className="flex items-center justify-between px-6 py-3.5">
              <span className="text-[14px]" style={{ color: C.ink }}>{o}</span>
              <span className="relative h-[22px] w-[38px]" style={{ borderRadius: 11, background: on[k] ? "#34C759" : "rgba(0,0,0,0.12)", transition: "background 250ms" }}>
                <span className="absolute top-[2px] h-[18px] w-[18px] bg-white" style={{ borderRadius: "50%", left: on[k] ? 18 : 2, boxShadow: "0 1px 3px rgba(0,0,0,0.25)", transition: "left 250ms" }} />
              </span>
            </div>
          ))}
          <div className="mt-auto flex justify-end gap-2 px-6 py-5">
            <BtnSand>Download</BtnSand>
            <BtnPrimary>Copy share link</BtnPrimary>
          </div>
        </div>
      </div>
    </Win>
  );
}

/* ═════════════════════════ 14 · shared read-only viewer ═════════════════════════ */

function Card14() {
  return (
    <Win style={{ left: 110, right: 110, top: 90, bottom: -1 }}>
      <div className="flex items-center gap-3 px-5 py-3" style={{ borderBottom: DASH }}>
        <span className="text-[12.5px]" style={{ fontFamily: MONO, color: C.muted }}>strabospot.org/trip/bighorn-3010</span>
        <span className="ml-auto text-[12px]" style={{ color: C.muted }}>View only, no sign-in needed</span>
        <span className="px-3 py-1.5 text-[13px] font-medium text-white" style={{ background: S.blue, borderRadius: 6 }}>Clone dataset to my StraboSpot</span>
      </div>
      <div className="grid flex-1 grid-cols-[1fr_340px]">
        <div className="relative"><GeoMap /></div>
        <div className="flex flex-col gap-3 p-5" style={{ borderLeft: DASH }}>
          <div>
            <div className="text-[15px] font-semibold" style={{ color: C.ink }}>Big Horn Basin trip</div>
            <div className="text-[12px]" style={{ color: C.muted }}>Shared by [Professor name], 6 stops</div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(["Cq", "pCg", "Ols", "Dsh"] as UnitId[]).map((u, k) => (
              <Rock key={u} u={u} seed={k + 3} style={{ height: 100, borderRadius: 6 }} />
            ))}
          </div>
          {["Stop 1, Flathead Sandstone", "Stop 2, Sheep Mountain fold", "Stop 3, Rattlesnake fault"].map((s, k) => (
            <div key={s} className="flex items-center gap-2 text-[13px]" style={{ color: C.ink }}>
              <span className="flex h-5 w-5 items-center justify-center text-[11px] font-semibold text-white" style={{ background: S.navy, borderRadius: "50%" }}>{k + 1}</span>
              {s}
            </div>
          ))}
        </div>
      </div>
    </Win>
  );
}

/* ═════════════════════════ 15 · telemetry ═════════════════════════ */

function Card15() {
  const ev = [
    ["search_query_executed", "[1,284]", S.blue, 100],
    ["gallery_opened_1_click", "[1,031]", "#2B7A78", 80],
    ["back_button_abandonment", "[42]", S.fault, 4],
    ["watermarked_share_completed", "[318]", unit("Cq").ink, 25],
  ] as const;
  return (
    <Win style={{ left: 40, right: -1, top: 90 }}>
      <Head t="Event telemetry" s="Last 7 days, pre-trip workflow" right={<Pill>[placeholder data]</Pill>} />
      <Rule />
      <div className="flex flex-col gap-4 px-6 py-5">
        {ev.map(([n, v, c, w]) => (
          <div key={n}>
            <div className="flex justify-between text-[13px]">
              <span style={{ fontFamily: MONO, color: C.ink }}>{n}</span>
              <span style={{ fontFamily: MONO, color: C.muted }}>{v}</span>
            </div>
            <div className="mt-1.5 h-[8px]" style={{ background: "#ECE7DC", borderRadius: 4 }}>
              <div className="h-full" style={{ width: `${Math.max(w, 2)}%`, background: c, borderRadius: 4 }} />
            </div>
          </div>
        ))}
      </div>
      <Rule />
      <div className="grid grid-cols-2 px-6 py-4">
        <div>
          <div className="text-[11.5px]" style={{ color: C.label }}>Time to first photo</div>
          <div className="text-[22px] font-semibold" style={{ color: C.ink }}>[3.2 s]</div>
        </div>
        <div>
          <div className="text-[11.5px]" style={{ color: C.label }}>Task completion</div>
          <div className="text-[22px] font-semibold" style={{ color: C.ink }}>[86%]</div>
        </div>
      </div>
    </Win>
  );
}

/* ═════════════════════════ 16 · A/B comparison ═════════════════════════ */

function Card16() {
  const Col = ({ t, s, a, b, win }: { t: string; s: string; a: string; b: string; win?: boolean }) => (
    <div className="flex flex-col gap-4 p-5" style={{ background: win ? "rgba(47,111,208,0.05)" : "transparent" }}>
      <div>
        <div className="text-[14px] font-semibold" style={{ color: C.ink }}>{t}</div>
        <div className="text-[12px]" style={{ color: C.muted }}>{s}</div>
      </div>
      <div>
        <div className="text-[11.5px]" style={{ color: C.label }}>Pre-trip gallery completion</div>
        <div className="text-[26px] font-semibold" style={{ color: win ? S.blue : C.ink }}>{a}</div>
      </div>
      <div>
        <div className="text-[11.5px]" style={{ color: C.label }}>Time to first image</div>
        <div className="text-[26px] font-semibold" style={{ color: win ? S.blue : C.ink }}>{b}</div>
      </div>
    </div>
  );
  return (
    <Win style={{ left: -1, right: 40, top: 90 }}>
      <Head t="Experiment" s="Field-trip prep tasks" right={<Tag tone="teal">Variant B wins</Tag>} />
      <Rule />
      <div className="grid grid-cols-2" style={{ borderBottom: DASH }}>
        <div style={{ borderRight: DASH }}><Col t="A · Menu tree" s="Account, Project, Dataset, Spot" a="[24%]" b="[48 s]" /></div>
        <Col win t="B · Search and gallery" s="1 click from search" a="[86%]" b="[3.2 s]" />
      </div>
      <div className="flex items-center gap-3 px-5 py-4">
        <span className="text-[13px]" style={{ color: C.ink }}>Clicks to a photo</span>
        <span className="ml-auto text-[18px] font-semibold" style={{ fontFamily: MONO, color: C.ink }}>12 → 1</span>
      </div>
      <div className="px-5 pb-4 text-[12px]" style={{ color: C.muted }}>[n = sessions, confidence] to be filled from the study</div>
    </Win>
  );
}

/* ═════════════════════════ 17 · field testing overlay ═════════════════════════ */

function Card17() {
  const pins = [
    { x: 32, y: 24, n: 1, t: "Legend unreadable in sun", f: "Raised contrast, larger chips" },
    { x: 66, y: 46, n: 2, t: "No signal at the outcrop", f: "Offline tiles cached before the trip" },
    { x: 44, y: 74, n: 3, t: "One hand on the tablet", f: "Actions moved to the thumb zone" },
  ];
  return (
    <>
      <div className="absolute overflow-hidden" style={{ left: 100, top: 80, width: 820, height: 620, borderRadius: 30, border: "14px solid #1C1C1E", boxShadow: "0 22px 70px rgba(0,0,0,0.3)" }}>
        <GeoMap />
        <div className="absolute inset-0" style={{ background: "linear-gradient(120deg, rgba(255,255,255,0.45), rgba(255,255,255,0) 55%)" }} />
        {pins.map((p) => (
          <span key={p.n} className="absolute flex h-8 w-8 items-center justify-center text-[14px] font-bold text-white" style={{ left: `${p.x}%`, top: `${p.y}%`, background: S.fault, borderRadius: "50% 50% 50% 0", transform: "rotate(-45deg)", boxShadow: "0 4px 10px rgba(0,0,0,0.3)" }}>
            <span style={{ transform: "rotate(45deg)" }}>{p.n}</span>
          </span>
        ))}
      </div>
      <Win style={{ left: 960, right: 60, top: 140 }}>
        <Head t="Field sessions" s="[5] geologists, iPad and laptop, outdoors" />
        <Rule />
        {pins.map((p) => (
          <div key={p.n} className="flex gap-3 px-5 py-3.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center text-[12px] font-bold text-white" style={{ background: S.fault, borderRadius: "50%" }}>{p.n}</span>
            <div>
              <div className="text-[13.5px] font-semibold" style={{ color: C.ink }}>{p.t}</div>
              <div className="mt-0.5 flex items-center gap-1.5 text-[12.5px]" style={{ color: "#1F7A4D" }}><Check color="#1F7A4D" /> {p.f}</div>
            </div>
          </div>
        ))}
        <div className="h-2" />
      </Win>
    </>
  );
}

/* ═════════════════════════ 18 · retention & referral KPIs ═════════════════════════ */

function Card18() {
  const k = [
    ["30-day geologist retention", "[+41%]", "vs. before launch"],
    ["Shared field packets", "[3.4×]", "per active project"],
    ["Organic sign-ups", "[+62%]", "from shared links"],
    ["Clicks to photo gallery", "12 → 1", "from search"],
    ["Search-to-spot success", "[91%]", "first query"],
    ["NPS and peer mentions", "[+38 pts]", "post-launch survey"],
  ];
  return (
    <Win style={{ left: 120, right: -1, top: 90 }}>
      <Head t="Post-launch impact" s="Retention and referral cohorts" right={<Pill>[placeholder figures]</Pill>} />
      <Rule />
      <div className="grid grid-cols-3">
        {k.map(([t, v, s], i) => (
          <div key={t} className="px-6 py-6" style={{ borderRight: i % 3 < 2 ? DASH : "none", borderBottom: i < 3 ? DASH : "none", background: i === 3 ? C.obsidian : "transparent" }}>
            <div className="text-[12px]" style={{ color: i === 3 ? "#A8A49B" : C.label }}>{t}</div>
            <div className="mt-2 text-[34px] font-semibold tracking-[-0.02em]" style={{ color: i === 3 ? "#fff" : C.ink }}>{v}</div>
            <div className="mt-1 text-[12px]" style={{ color: i === 3 ? "#A8A49B" : C.muted }}>{s}</div>
            <svg className="mt-3" width="200" height="28" aria-hidden>
              <path d={`M0,${24 - i} C40,${20 - i} 70,22 100,14 S160,${8 - (i % 3)} 200,4`} fill="none" stroke={i === 3 ? C.gold : S.blue} strokeWidth="1.6" />
            </svg>
          </div>
        ))}
      </div>
    </Win>
  );
}

/* ═════════════════════════ 19 · token sheet ═════════════════════════ */

function Card19() {
  const ramps = [
    ["Brand navy", ["#E8EDF5", "#C3CFE2", "#8EA3C4", "#5A759F", "#34507A", "#1B2A41", "#111B2B"]],
    ["Sandstone ochre", ["#FBF3DE", "#F3E2B2", "#EAC77E", "#D4A54B", "#AE8030", "#7F5B1F", "#523A14"]],
    ["Shale slate", ["#EEF1EC", "#D3DBCF", "#A9B8A2", "#7F9277", "#5B6E54", "#3E4D39", "#263022"]],
    ["Fault crimson", ["#FBE9E8", "#F3C2BF", "#E68680", "#D4524B", "#C62828", "#931D1D", "#5E1313"]],
    ["Contact charcoal", ["#F3F3F2", "#D9D9D6", "#AEAEA9", "#7C7C77", "#52524E", "#323230", "#1E1E1E"]],
  ] as const;
  const steps = ["50", "200", "400", "500", "600", "800", "950"];
  return (
    <div className="absolute inset-0 flex flex-col gap-6 px-20 py-16" style={{ fontFamily: SANS }}>
      <div className="flex items-end justify-between">
        <div>
          <div className="text-[28px] font-semibold" style={{ color: C.ink }}>Cartographic tokens</div>
          <div className="mt-1 text-[16px]" style={{ color: C.muted }}>Brand navy with the USGS map palette</div>
        </div>
        <div className="flex gap-2">
          <Tag tone="gold">Field: sunlight</Tag>
          <Tag tone="blue">Lab: indoor</Tag>
        </div>
      </div>
      {ramps.map(([n, hexes]) => (
        <div key={n} className="grid grid-cols-[180px_1fr] items-center gap-4">
          <div className="text-[14px] font-semibold" style={{ color: C.ink }}>{n}</div>
          <div className="grid grid-cols-7 gap-[3px]">
            {hexes.map((h, i) => (
              <div key={h} className="flex h-[78px] flex-col justify-end p-2" style={{ background: h, borderRadius: 4 }}>
                <span className="text-[10.5px]" style={{ fontFamily: MONO, color: i < 3 ? "rgba(0,0,0,0.6)" : "rgba(255,255,255,0.85)" }}>{steps[i]}</span>
                <span className="text-[10.5px]" style={{ fontFamily: MONO, color: i < 3 ? "rgba(0,0,0,0.6)" : "rgba(255,255,255,0.85)" }}>{h}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ═════════════════════════ 20 · portal homepage ═════════════════════════ */

function Card20() {
  return (
    <Win style={{ left: 90, right: 90, top: 70, bottom: -1 }}>
      <div className="flex items-center gap-6 px-8 py-4" style={{ borderBottom: DASH }}>
        <span className="text-[17px] font-bold tracking-tight" style={{ color: S.navy }}>StraboSpot</span>
        {["StraboField", "StraboMicro", "StraboTools", "Field trips"].map((x) => (
          <span key={x} className="text-[13px]" style={{ color: C.body }}>{x}</span>
        ))}
        <span className="ml-auto text-[13px]" style={{ color: C.body }}>Sign in</span>
        <span className="px-3 py-1.5 text-[13px] font-medium text-white" style={{ background: S.blue, borderRadius: 6 }}>Start mapping</span>
      </div>
      <div className="grid flex-1 grid-cols-[480px_1fr]">
        <div className="flex flex-col justify-center gap-6 px-10">
          <div className="text-[40px] font-semibold leading-[1.1] tracking-[-0.02em]" style={{ color: S.navy }}>Field geology, on one live map</div>
          <div className="text-[15px] leading-[1.6]" style={{ color: C.body }}>Search units, structures and outcrop photos, then share the trip with your class.</div>
          <div className="flex items-center gap-2 px-4 py-3" style={{ background: "#fff", borderRadius: 8, border: "1px solid rgba(0,0,0,0.12)" }}>
            <SearchIcon />
            <span className="text-[14px]" style={{ color: C.faint }}>Try "quartzite with photos near Cody"</span>
          </div>
          <div>
            <Micro>Featured field trips</Micro>
            <div className="mt-3 flex gap-3">
              {(["Cq", "pCg", "Ols"] as UnitId[]).map((u, k) => (
                <div key={u} className="flex-1">
                  <Rock u={u} seed={k + 7} style={{ height: 80, borderRadius: 6 }} />
                  <div className="mt-1.5 text-[11.5px]" style={{ color: C.muted }}>[University] trip</div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="relative m-4 overflow-hidden" style={{ borderRadius: 10 }}>
          <GeoMap />
          <div className="absolute bottom-4 left-4 px-3 py-1.5 text-[12px] font-medium" style={{ background: "#fff", borderRadius: 6, color: C.ink }}>Live map: drag to explore</div>
        </div>
      </div>
    </Win>
  );
}

/* ───────────────────────── page parts ───────────────────────── */

export const STRABO_SECTIONS = [
  { id: "ss01", n: "01", t: "Cartographic Density" },
  { id: "ss02", n: "02", t: "Search & Photo Discovery" },
  { id: "ss03", n: "03", t: "Sharing & Growth Loop" },
  { id: "ss04", n: "04", t: "Metrics & Validation" },
  { id: "ss05", n: "05", t: "Design System & Portal" },
];

export const STRABO_PILLARS = [
  { t: "Map quality in two seconds", d: "Unit colours, faults and strike and dip on the first screen, with a legend that stays open." },
  { t: "Photos in one click, not twelve", d: "Search-first discovery and a gallery beside the map, with no back-button loop." },
  { t: "Sharing that brings people in", d: "One-click field trips and photos that carry the geologist's name." },
];

export function StraboSpotFlow() {
  return (
    <main className="grid grid-cols-1 content-start gap-2 md:grid-cols-2" style={{ fontFamily: SANS, color: C.ink }}>
      <style>{`@keyframes s150blink { 50% { opacity: 0 } }`}</style>
      <Frame id="ss01" size="full" kind="sand"><Card01 /></Frame>
      <Frame size="half" kind="sand"><Card02 /></Frame>
      <Frame size="half" kind="sand"><Card03 /></Frame>
      <Frame size="full" kind="obsidian"><Card04 /></Frame>
      <Frame id="ss02" size="full" kind="ocean-warn"><Card05 /></Frame>
      <Frame size="full" kind="sand"><Card06 /></Frame>
      <Frame size="half" kind="amber-win"><Card07 /></Frame>
      <Frame size="half" kind="ocean-warn"><Card08 /></Frame>
      <Frame size="full" kind="sand"><Card09 /></Frame>
      <Frame id="ss03" size="full" kind="sand"><Card10 /></Frame>
      <Frame size="half" kind="ocean-warn"><Card11 /></Frame>
      <Frame size="half" kind="obsidian"><Card12 /></Frame>
      <Frame size="full" kind="amber-win"><Card13 /></Frame>
      <Frame size="full" kind="sand"><Card14 /></Frame>
      <Frame id="ss04" size="half" kind="ocean-warn"><Card15 /></Frame>
      <Frame size="half" kind="sand"><Card16 /></Frame>
      <Frame size="full" kind="amber-win"><Card17 /></Frame>
      <Frame size="full" kind="sand"><Card18 /></Frame>
      <Frame id="ss05" size="full" kind="sand"><Card19 /></Frame>
      <Frame size="full" kind="ocean-warn"><Card20 /></Frame>
    </main>
  );
}
