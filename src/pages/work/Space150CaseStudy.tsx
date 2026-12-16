/**
 * Space150CaseStudy.tsx — "Designing Trust into an AI Tutor" (ASEN / Space 150)
 * Batch 1 (rev 2): sharp frames, no captions, cropped-interface staging, mixed widths.
 * Rendered inside /work/ai-coding (src/pages/work/AiCoding.jsx) as the column 2–4 image flow.
 *
 * Every frame renders a fixed design canvas (full: 1440×900, half: 720×720) scaled to the
 * frame width, so each interface is cropped at exactly the same place at any screen size.
 */
import React, { useLayoutEffect, useRef, useState } from "react";
import deskPhoto from "../../assets/space150-imac-desk.png";

/* Frame backgrounds: src/assets/taccpicA…taccpicV, in page order (frame 1 = A, frame 2 = B …).
   Shared files: "taccpicI,S" serves I and S, "taccpicN,O" serves N and O; P is saved as "taccpiccP". */
const PIC_FILES = import.meta.glob("../../assets/taccpic*.{avif,jpg,jpeg,png,webp}", { eager: true, import: "default" }) as Record<string, string>;
const picFor = (letter: string) =>
  Object.entries(PIC_FILES).find(([k]) => new RegExp(`/taccpicc?([A-Z],)*${letter}(,[A-Z])*\\.`).test(k))?.[1];
const pic = (frame: number) => (frame >= 1 && frame <= 22 ? picFor(String.fromCharCode(64 + frame)) : undefined);

/* ───────────────────────── tokens ───────────────────────── */

const C = {
  obsidian: "#141518",
  paper: "#FAF8F5",
  sand: "#F4F0E8",
  ink: "#18181B",
  body: "#4A4843",
  muted: "#5C5A55",
  label: "#78736A",
  faint: "#A39E93",
  hair: "#E6E1D6",
  dash: "#D9D2C4",
  gold: "#CFB87C",
  teal: "#2B7A78",
  hitl: "#B4532A", // human-in-the-loop accent (terracotta)
};

const MONO = "'SF Mono', ui-monospace, SFMono-Regular, Menlo, monospace";
const SANS = "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'SF Pro Display', 'Inter', sans-serif";
const DASH = "1px solid rgba(0,0,0,0.08)"; // macOS hairline

const CHIP = {
  gold: { bg: "#F6EFE0", fg: "#7A5C1E", bd: "#E5D4AC" },
  blue: { bg: "#E6F0F5", fg: "#1E5670", bd: "#C2DCE8" },
  teal: { bg: "#E5F2F0", fg: "#1D5E58", bd: "#BFE0DC" },
};
type Tone = keyof typeof CHIP;

type Backdrop = "sand" | "ocean-warn" | "amber-win" | "obsidian";

const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

const BACKDROPS: Record<Backdrop, { bg: string; line: string; dark?: boolean }> = {
  sand: { bg: "radial-gradient(120% 120% at 30% 20%, #F2EFE9 0%, #ECE7DE 45%, #E4DDD0 100%)", line: "rgba(18,19,22,0.045)" },
  "ocean-warn": { bg: "radial-gradient(120% 120% at 30% 20%, #E4EDF1 0%, #DCE7EC 50%, #D2E0E7 100%)", line: "rgba(30,86,112,0.08)" },
  "amber-win": { bg: "radial-gradient(120% 120% at 30% 20%, #F6EAE0 0%, #F0DFD0 50%, #EAD5C2 100%)", line: "rgba(122,92,30,0.08)" },
  obsidian: { bg: "radial-gradient(120% 120% at 30% 20%, #181A1F 0%, #141519 55%, #111215 100%)", line: "rgba(250,248,245,0.06)", dark: true },
};

/* ───────────────────────── backdrop art ───────────────────────── */

function OrbitalArcs({ kind, w, h }: { kind: Backdrop; w: number; h: number }) {
  const { line } = BACKDROPS[kind];
  if (kind === "ocean-warn")
    return (
      <svg className="absolute inset-0" width={w} height={h} aria-hidden>
        {Array.from({ length: 9 }).map((_, i) => (
          <path key={i} d={`M -50 ${h * 0.18 + i * (h / 11)} C ${w * 0.2} ${h * 0.12 + i * (h / 11)}, ${w * 0.4} ${h * 0.25 + i * (h / 11)}, ${w * 0.6} ${h * 0.18 + i * (h / 11)} S ${w * 0.9} ${h * 0.12 + i * (h / 11)}, ${w + 50} ${h * 0.2 + i * (h / 11)}`} fill="none" stroke={line} />
        ))}
      </svg>
    );
  return (
    <svg className="absolute inset-0" width={w} height={h} aria-hidden>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <ellipse key={i} cx={w * 0.8} cy={-80} rx={w * 0.28 + i * w * 0.14} ry={h * 0.28 + i * h * 0.16} transform={`rotate(-14 ${w * 0.8} -80)`} fill="none" stroke={line} />
      ))}
      {[0, 1, 2].map((i) => (
        <ellipse key={`b${i}`} cx={w * 0.08} cy={h + 120} rx={w * 0.25 + i * w * 0.15} ry={h * 0.22 + i * h * 0.14} fill="none" stroke={line} />
      ))}
    </svg>
  );
}

/* ───────────────────────── frame + stage ───────────────────────── */

const SIZE = { full: { w: 1440, h: 900 }, half: { w: 720, h: 720 } };

function Frame({
  size = "full",
  kind = "sand",
  image,
  id,
  children,
}: {
  size?: keyof typeof SIZE;
  kind?: Backdrop;
  image?: string;
  id?: string;
  children: React.ReactNode;
}) {
  const { w, h } = SIZE[size];
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / w));
    ro.observe(el);
    return () => ro.disconnect();
  }, [w]);
  const b = BACKDROPS[kind];
  return (
    <div
      id={id}
      ref={ref}
      className={`relative w-full scroll-mt-10 overflow-hidden ${size === "full" ? "md:col-span-2" : ""}`}
      style={{ aspectRatio: `${w} / ${h}`, background: b.bg }}
    >
      <div className="absolute left-0 top-0" style={{ width: w, height: h, transform: `scale(${scale})`, transformOrigin: "0 0" }}>
        {image ? (
          <>
            <img src={image} alt="" decoding="async" className="no-snap absolute inset-0 h-full w-full object-cover" style={{ width: "100%", height: "100%", maxWidth: "none", objectFit: "cover" }} />
            {/* tone toward the sand / gold / teal palette without dulling the photo */}
            <div className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(160deg, #F2EFE9 0%, #E4DDD0 55%, #CFB87C 100%)", mixBlendMode: "soft-light", opacity: 0.55 }} />
            {/* even the brightness and drop contrast a touch so the interface leads */}
            <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(120% 110% at 50% 45%, rgba(242,239,233,0.10) 0%, rgba(242,239,233,0.16) 100%)" }} />
            {/* 2% grain dithers the gradients so they never band */}
            <div className="pointer-events-none absolute inset-0" style={{ backgroundImage: GRAIN, opacity: 0.02 }} />
          </>
        ) : (
          <>
            <div className="pointer-events-none absolute inset-0" style={{ backgroundImage: GRAIN, opacity: b.dark ? 0.05 : 0.03 }} />
            <OrbitalArcs kind={kind} w={w} h={h} />
          </>
        )}
        {children}
      </div>
    </div>
  );
}

/* ───────────────────────── primitives ───────────────────────── */

/** A window of the larger product UI. Sharp corners; cropped by the frame where positioned off-canvas. */
const Lights = () => (
  <span className="flex items-center gap-2" aria-hidden>
    {["#FF5F56", "#FFBD2E", "#27C93F"].map((c) => (
      <span key={c} className="h-3 w-3 rounded-full" style={{ background: c, boxShadow: "inset 0 0 0 0.5px rgba(0,0,0,0.15)" }} />
    ))}
  </span>
);

/** A macOS window of the larger product UI: traffic-light titlebar, 10px corners, hairline edge; cropped by the frame where positioned off-canvas. */
const Win = ({ style, children, shadow = true, chrome }: { style: React.CSSProperties; children: React.ReactNode; shadow?: boolean; chrome?: boolean }) => {
  const bar = chrome ?? false;
  return (
    <div
      className="absolute flex flex-col overflow-hidden"
      style={{
        background: C.paper,
        fontFamily: SANS,
        borderRadius: 10,
        border: "0.5px solid rgba(0,0,0,0.18)",
        boxShadow: shadow ? "0 0 0 0.5px rgba(0,0,0,0.06), 0 22px 70px rgba(0,0,0,0.22)" : "none",
        ...style,
      }}
    >
      {bar ? (
        <div className="flex h-[38px] shrink-0 items-center px-4" style={{ background: "rgba(246,246,246,0.8)", backdropFilter: "blur(20px)", borderBottom: DASH }}>
          <Lights />
        </div>
      ) : null}
      {children}
    </div>
  );
};

const Micro = ({ children, color = C.label }: { children: React.ReactNode; color?: string }) => (
  <div className="text-[11px] font-medium uppercase" style={{ letterSpacing: "0.06em", color }}>
    {children}
  </div>
);

const Pill = ({ children }: { children: React.ReactNode }) => (
  <span className="inline-flex items-center whitespace-nowrap px-2.5 py-[3px] text-[11px]" style={{ fontFamily: MONO, background: "#F0ECE3", border: "1px solid #E2DDD2", color: C.muted, borderRadius: 5 }}>
    {children}
  </span>
);

const Dot = ({ color = C.teal }: { color?: string }) => (
  <span className="relative inline-flex h-2 w-2">
    <span className="absolute inset-0 rounded-full" style={{ background: color, opacity: 0.18, transform: "scale(2.1)" }} />
    <span className="relative h-2 w-2 rounded-full" style={{ background: color }} />
  </span>
);

const VarChip = ({ name, tone }: { name: string; tone: Tone }) => (
  <span className="mx-[1px] inline-block whitespace-nowrap font-medium" style={{ padding: "2px 7px", borderRadius: 3, background: CHIP[tone].bg, color: CHIP[tone].fg, border: `1px solid ${CHIP[tone].bd}`, lineHeight: 1.4 }}>
    {`{{${name}}}`}
  </span>
);

const Tag = ({ tone, children }: { tone: Tone; children: React.ReactNode }) => (
  <span className="inline-flex items-center gap-1.5 whitespace-nowrap px-2 py-[3px] text-[11px] font-medium" style={{ background: CHIP[tone].bg, color: CHIP[tone].fg, border: `1px solid ${CHIP[tone].bd}`, borderRadius: 5 }}>
    {children}
  </span>
);

const BtnPrimary = ({ children }: { children: React.ReactNode }) => (
  <button type="button" className="whitespace-nowrap text-[12.5px] font-medium" style={{ background: C.obsidian, color: C.paper, padding: "5px 12px", borderRadius: 6, border: `1px solid ${C.obsidian}` }}>
    {children}
  </button>
);

const BtnSand = ({ children }: { children: React.ReactNode }) => (
  <button type="button" className="whitespace-nowrap text-[12.5px] font-medium" style={{ background: "#F2EDE2", color: "#27272A", padding: "5px 12px", borderRadius: 6, border: "0.5px solid rgba(0,0,0,0.2)", boxShadow: "0 1px 1px rgba(0,0,0,0.06)" }}>
    {children}
  </button>
);

const Check = ({ color = C.teal }: { color?: string }) => (
  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
    <path d="M2.5 6.2 5 8.6l4.5-5" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Cursor = () => (
  <span className="ml-[1px] inline-block h-[17px] w-[1.5px] align-middle" style={{ background: C.ink, animation: "s150blink 1.05s steps(1) infinite" }} />
);

/** A dashed divider that runs edge to edge across a window. */
const Rule = () => <div className="w-full shrink-0" style={{ borderTop: DASH }} />;

/* ═════════════════════════ CARD 01 · chat ═════════════════════════ */

function Card01() {
  return (
    <Win style={{ left: 150, right: 150, bottom: -1 }} chrome>
      {/* header */}
      <div className="flex items-center justify-between px-8 py-4">
        <div className="flex items-center gap-2.5">
          <Dot />
          <span className="text-[13px] font-medium" style={{ color: C.muted }}>
            ASEN 150, Orbital Mechanics
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <Pill>Ch. 4: Vis-Viva</Pill>
          <Pill>412 context tokens</Pill>
        </div>
      </div>
      <Rule />

      <div className="flex flex-col gap-6 px-8 pt-7">
        {/* bot opener */}
        <div className="flex items-start gap-3">
          <BotMark />
          <p className="m-0 pt-[3px] text-[15px] leading-[1.6]" style={{ color: C.ink }}>
            Hi bro.
          </p>
        </div>

        {/* student — right-aligned, sand box */}
        <div className="flex justify-end">
          <div className="max-w-[520px] px-5 py-3.5 text-[14.5px] leading-[1.6]" style={{ background: C.sand, border: `1px solid ${C.hair}`, color: C.ink }}>
            How do I raise a spacecraft from a 400 km LEO to a higher orbit? I keep mixing up which velocity to use.
          </div>
        </div>

        {/* bot response — full width, no box */}
        <div className="flex items-start gap-3">
          <BotMark />
          <div className="flex flex-1 flex-col gap-4">
            <p className="m-0 pt-[3px] text-[15px] leading-[1.65]" style={{ color: C.ink }}>
              To raise a spacecraft from a circular Low Earth Orbit to a higher target altitude, we apply a tangential velocity
              impulse using the Vis-Viva relation. Notice how orbital speed decreases as radial distance increases.
            </p>
            <div className="bg-white" style={{ border: `1px solid ${C.hair}` }}>
              <div className="flex items-center justify-between px-5 py-3">
                <Micro>Formula &amp; Variable Mapping</Micro>
                <span className="text-[11px]" style={{ fontFamily: MONO, color: C.faint }}>
                  python 3.11
                </span>
              </div>
              <Rule />
              <div className="px-5 py-4 text-[14px]" style={{ fontFamily: MONO, lineHeight: 1.8, color: C.ink }}>
                <span style={{ color: CHIP.teal.fg }}>v_orbital</span> <span style={{ color: C.faint }}>=</span> math.sqrt(
                <VarChip name="mu_earth" tone="gold" /> * (2 / <VarChip name="r_orbit" tone="blue" /> - 1 / <VarChip name="semi_major_a" tone="teal" />))
              </div>
              <Rule />
              <div className="grid grid-cols-3 px-5 py-3">
                {[
                  { t: "gold" as const, k: "μ⊕", v: "398,600.44 km³/s²" },
                  { t: "blue" as const, k: "r", v: "6,778 km (400 km LEO)" },
                  { t: "teal" as const, k: "a", v: "(r₁ + r₂) / 2" },
                ].map((r) => (
                  <div key={r.k} className="flex items-center gap-2 text-[11.5px]" style={{ fontFamily: MONO, color: C.muted }}>
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: CHIP[r.t].fg }} />
                    <span style={{ color: CHIP[r.t].fg }}>{r.k}</span>
                    {r.v}
                  </div>
                ))}
              </div>
            </div>
            <p className="m-0 text-[14px]" style={{ color: C.muted }}>
              Ready to test your intuition on the first burn?
            </p>
          </div>
        </div>
      </div>

      {/* reply box */}
      <div className="px-8 pb-8 pt-4">
        <div className="flex items-center gap-3 bg-white py-2.5 pl-5 pr-2.5" style={{ border: `1px solid ${C.obsidian}`, boxShadow: "0 0 0 3px rgba(20,21,24,0.05)" }}>
          <span className="flex-1 text-[14.5px]" style={{ color: "#B5AFA3" }}>
            I need a hint first
            <Cursor />
          </span>
          <BtnPrimary>Calculate Δv₁ Step-by-Step →</BtnPrimary>
        </div>
      </div>
    </Win>
  );
}

const BotMark = () => (
  <span className="flex h-7 w-7 shrink-0 items-center justify-center text-[10px] font-semibold" style={{ background: C.obsidian, color: C.gold, fontFamily: MONO, borderRadius: 5 }}>
    150
  </span>
);

/* ═════════════════════════ CARD 02 · RAG inspector ═════════════════════════ */

function Card02() {
  const sources = [
    { name: "Space 150 Textbook", loc: "Ch. 4.2, Two-Body Energy", score: "0.94", tone: "teal" as const },
    { name: "Lecture 09 Slides", loc: "Orbital Transfers, p. 11–14", score: "0.91", tone: "blue" as const },
    { name: "Lab 03 Grading Rubric", loc: "Δv budget, criteria 2a–2c", score: "0.87", tone: "gold" as const },
  ];
  return (
    <Win style={{ left: -1, bottom: -1, width: 650 }}>
      {/* request bar */}
      <div className="flex items-center justify-between px-5 py-3" style={{ fontFamily: MONO }}>
        <div className="flex items-center gap-2.5 text-[12px]" style={{ color: C.ink }}>
          <Tag tone="teal">GET</Tag>/api/asen150/curriculum-rag
        </div>
        <div className="flex items-center gap-3 text-[11.5px]" style={{ color: C.muted }}>
          <span className="flex items-center gap-1.5">
            <Dot /> 200 OK
          </span>
          <span>148 ms</span>
          <span className="ml-2 flex h-6 w-6 items-center justify-center text-[15px]" style={{ color: C.muted, border: `1px solid ${C.hair}`, borderRadius: 5 }} aria-label="Close">
            ×
          </span>
        </div>
      </div>
      <Rule />
      <div className="grid grid-cols-2 text-[11.5px] leading-[1.5]" style={{ color: C.muted }}>
        <div className="px-5 py-2.5" style={{ borderRight: DASH }}>
          <span className="font-medium" style={{ color: C.ink }}>200 OK</span> — the course corpus answered, so every claim below can carry a citation instead of a guess.
        </div>
        <div className="px-5 py-2.5">
          <span className="font-medium" style={{ color: C.ink }}>148 ms</span> — retrieval fits inside the 200 ms budget, so grounding adds no visible lag to the chat.
        </div>
      </div>
      <Rule />

      {/* sources */}
      <div className="px-5 pb-4 pt-4">
        <div className="flex items-center justify-between">
          <Micro>Verified Course Sources</Micro>
          <span className="text-[11px]" style={{ fontFamily: MONO, color: C.label }}>
            top-k 3, relevance
          </span>
        </div>
        <div className="mt-3 flex flex-col">
          {sources.map((s, i) => (
            <div key={s.name} className="flex items-center gap-3 bg-white px-3 py-2.5" style={{ border: `1px solid ${C.hair}`, borderTop: i ? "none" : `1px solid ${C.hair}` }}>
              <span className="flex h-7 w-7 items-center justify-center" style={{ background: CHIP[s.tone].bg, border: `1px solid ${CHIP[s.tone].bd}`, borderRadius: 5 }}>
                <svg width="13" height="13" viewBox="0 0 14 14" aria-hidden>
                  <path d="M3 2h6l2 2v8H3z" fill="none" stroke={CHIP[s.tone].fg} strokeWidth="1.1" />
                  <path d="M5 6.5h4M5 8.5h4M5 10.5h2.5" stroke={CHIP[s.tone].fg} strokeWidth="1.1" />
                </svg>
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[12.5px] font-medium" style={{ color: C.ink }}>
                  {s.name}
                </div>
                <div className="text-[11px]" style={{ color: C.label }}>
                  {s.loc}
                </div>
              </div>
              <Tag tone="teal">
                <Check color={CHIP.teal.fg} /> ground truth
              </Tag>
              <span className="w-8 text-right text-[11px]" style={{ fontFamily: MONO, color: C.muted }}>
                {s.score}
              </span>
            </div>
          ))}
          <button type="button" className="flex items-center gap-2 px-3 py-2.5 text-left text-[12.5px] font-medium" style={{ border: `1px dashed ${C.dash}`, borderTop: "none", color: C.muted, background: "transparent" }}>
            <span className="flex h-5 w-5 items-center justify-center text-[14px]" style={{ border: `1px solid ${C.hair}`, borderRadius: 3, color: C.ink }}>
              +
            </span>
            Add sources outside the syllabus
            <span className="ml-auto text-[11px] font-normal" style={{ color: C.faint }}>
              instructor approval
            </span>
          </button>
        </div>
      </div>
      <Rule />

      {/* schema + difficulty */}
      <div className="grid grid-cols-[1fr_1fr]">
        <div className="px-5 py-4" style={{ background: "#F7F4EE", borderRight: DASH }}>
          <div className="flex items-center justify-between">
            <Micro>Request Schema</Micro>
            <span className="text-[10.5px]" style={{ fontFamily: MONO, color: C.label }}>
              json
            </span>
          </div>
          <pre className="m-0 mt-3 bg-white px-3.5 py-3 text-[11.5px]" style={{ fontFamily: MONO, lineHeight: 1.75, border: `1px solid ${C.hair}`, color: C.ink }}>
            {"{\n  "}
            <span style={{ color: CHIP.blue.fg }}>"course_id"</span>: <span style={{ color: CHIP.gold.fg }}>"ASEN-150"</span>,{"\n  "}
            <span style={{ color: CHIP.blue.fg }}>"strict_syllabus_scope"</span>: <span style={{ color: CHIP.teal.fg }}>true</span>,{"\n  "}
            <span style={{ color: CHIP.blue.fg }}>"allowed_constants"</span>: [{"\n    "}
            <span style={{ color: CHIP.gold.fg }}>"mu_earth"</span>, <span style={{ color: CHIP.gold.fg }}>"R_earth"</span>
            {"\n  ]\n}"}
          </pre>
        </div>
        <div className="px-5 py-4">
          <div className="text-[14px] font-semibold tracking-[-0.01em]" style={{ color: C.ink }}>
            Difficulty score
          </div>
          <div className="mt-2 flex flex-col">
            {[
              ["Chunks retrieved", "3 / 1,284", "Few tight matches = a narrow question. Many weak ones = a harder, cross-chapter one."],
              ["Citation required", "yes", "Graded topics must quote the source — no invented formulas."],
            ].map(([k, v, why], i) => (
              <div key={k} className="py-2.5" style={{ borderTop: i ? DASH : "none" }}>
                <div className="flex items-baseline justify-between">
                  <span className="text-[11.5px]" style={{ color: C.label }}>
                    {k}
                  </span>
                  <span className="text-[13px] font-medium" style={{ fontFamily: MONO, color: C.ink }}>
                    {v}
                  </span>
                </div>
                <div className="mt-1 text-[11px] leading-[1.5]" style={{ color: C.muted }}>
                  {why}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Win>
  );
}

/* ═════════════════════════ CARD 03 · attachments list ═════════════════════════ */

function TransferDiagram() {
  return (
    <svg viewBox="0 0 320 180" className="h-full w-full" aria-label="Hohmann transfer orbit diagram">
      <defs>
        <pattern id="hwgrid" width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M16 0H0V16" fill="none" stroke="#E9E3D7" strokeWidth="0.6" />
        </pattern>
        <marker id="arr" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <path d="M0 0 6 3 0 6z" fill="#7A5C1E" />
        </marker>
        <marker id="arrB" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <path d="M0 0 6 3 0 6z" fill="#1E5670" />
        </marker>
      </defs>
      <rect width="320" height="180" fill="#FFFDF9" />
      <rect width="320" height="180" fill="url(#hwgrid)" />
      <circle cx="130" cy="90" r="34" fill="none" stroke="#1E5670" />
      <circle cx="130" cy="90" r="72" fill="none" stroke="#1D5E58" opacity="0.7" />
      <ellipse cx="149" cy="90" rx="53" ry="49.5" fill="none" stroke="#7A5C1E" strokeWidth="1.1" strokeDasharray="4 3" />
      <circle cx="130" cy="90" r="11" fill="#E6F0F5" stroke="#1E5670" strokeWidth="0.8" />
      <circle cx="96" cy="90" r="2.4" fill="#141518" />
      <line x1="96" y1="90" x2="96" y2="62" stroke="#7A5C1E" strokeWidth="1.2" markerEnd="url(#arr)" />
      <circle cx="202" cy="90" r="2.4" fill="#141518" />
      <line x1="202" y1="90" x2="202" y2="118" stroke="#1E5670" strokeWidth="1.2" markerEnd="url(#arrB)" />
      <g fontFamily="Inter" fontStyle="italic" fontSize="9" fill="#4A4843">
        <text x="66" y="58">Δv₁</text>
        <text x="208" y="128">Δv₂</text>
        <text x="160" y="30">r₂ = 42,164 km</text>
      </g>
    </svg>
  );
}

function CodeThumb() {
  const lines = [
    <><span style={{ color: "#CFB87C" }}>import</span> math</>,
    <>MU = <span style={{ color: "#8FC4BD" }}>398600.44</span></>,
    <>r1, r2 = <span style={{ color: "#8FC4BD" }}>6778</span>, <span style={{ color: "#8FC4BD" }}>42164</span></>,
    <>a = (r1 + r2) / <span style={{ color: "#8FC4BD" }}>2</span></>,
    <><span style={{ color: "#CFB87C" }}>def</span> <span style={{ color: "#9CC3DA" }}>vis_viva</span>(r, a):</>,
    <>  <span style={{ color: "#CFB87C" }}>return</span> math.sqrt(MU*(2/r-1/a))</>,
    <>dv1 = vis_viva(r1,a) - vis_viva(r1,r1)</>,
  ];
  return (
    <div className="h-full w-full px-2.5 py-2 text-[8.5px]" style={{ background: "#16171B", fontFamily: MONO, lineHeight: 1.75, color: "#D9D5CC" }}>
      {lines.map((l, i) => (
        <div key={i} className="flex gap-2 whitespace-nowrap">
          <span style={{ color: "#4A4843" }}>{i + 1}</span>
          <span>{l}</span>
        </div>
      ))}
    </div>
  );
}

function Card03() {
  const rows = [
    {
      thumb: <TransferDiagram />,
      name: "ellipse_transfer_hw4.png",
      kind: "PNG from URL",
      dims: "1280 × 720",
      size: "1.1 MB",
      checks: ["Free-Body Vectors Parsed", "LaTeX Equations Extracted"],
    },
    {
      thumb: <CodeThumb />,
      name: "compute_burn.py",
      kind: "Python from URL",
      dims: "14 lines",
      size: "2.3 KB",
      checks: ["AST Syntax Validated"],
    },
    {
      thumb: <div className="h-full w-full" style={{ background: "repeating-linear-gradient(0deg,#FFFDF9 0 11px,#EEE8DC 11px 12px)" }} />,
      name: "vis_viva_derivation.tex",
      kind: "LaTeX from URL",
      dims: "2 pages",
      size: "18 KB",
      checks: ["LaTeX Equations Extracted"],
    },
  ];
  return (
    <Win style={{ left: 60, right: 60, top: 96, bottom: 70 }}>
      <div className="flex items-center gap-3 px-6 py-4">
        <span className="flex h-7 w-7 items-center justify-center text-[10px] font-semibold" style={{ background: "#F0ECE3", border: "1px solid #E2DDD2", color: C.muted, borderRadius: 5 }}>
          ST
        </span>
        <div>
          <div className="text-[14px] font-semibold tracking-[-0.01em]" style={{ color: C.ink }}>
            Submitted Attachments
          </div>
          <div className="text-[12px]" style={{ color: C.faint }}>
            Homework 4, Hohmann Transfer
          </div>
        </div>
        <span className="ml-auto text-[11px]" style={{ fontFamily: MONO, color: C.label }}>
          3 files
        </span>
      </div>
      <Rule />
      {rows.map((r) => (
        <React.Fragment key={r.name}>
          <div className="flex gap-4 px-6 py-4">
            <div className="h-[124px] w-[220px] shrink-0 overflow-hidden" style={{ border: `1px solid ${C.hair}` }}>
              {r.thumb}
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-1.5 pt-0.5">
              <div className="text-[11px] font-medium uppercase" style={{ letterSpacing: "0.06em", color: C.label }}>
                {r.kind}
              </div>
              <div className="text-[13.5px] font-medium" style={{ fontFamily: MONO, color: C.ink }}>
                {r.name}
              </div>
              <div className="flex gap-3 text-[11.5px]" style={{ fontFamily: MONO, color: C.muted }}>
                <span>{r.dims}</span>
                <span style={{ color: C.dash }}></span>
                <span>{r.size}</span>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {r.checks.map((c) => (
                  <Tag key={c} tone="teal">
                    <Check color={CHIP.teal.fg} /> {c}
                  </Tag>
                ))}
              </div>
            </div>
          </div>
          <Rule />
        </React.Fragment>
      ))}
    </Win>
  );
}

/* ═════════════════════════ CARD 04 · prompt helpers ═════════════════════════ */

function Card04() {
  const paths = [
    { k: "Coding Tutor Practice", d: "Write & run Python for orbital problems", tone: "teal" as const, icon: "</>" },
    { k: "Concept Check", d: "3 quick questions on Vis-Viva", tone: "blue" as const, icon: "?" },
    { k: "Debug My Script", d: "Paste code — find unit & logic errors", tone: "gold" as const, icon: "⌁" },
    { k: "Exam Prep", d: "Midterm 2, Orbital Transfers", tone: "teal" as const, icon: "◎" },
  ];
  return (
    <Win style={{ left: 260, width: 920, top: 150 }} chrome>
      <div className="flex items-center justify-between px-6 py-4">
        <div>
          <div className="text-[15px] font-semibold tracking-[-0.01em]" style={{ color: C.ink }}>
            Start with a guided Space 150 path
          </div>
          <div className="mt-0.5 text-[12.5px]" style={{ color: C.label }}>
            Pick any
          </div>
        </div>
        <Pill>Week 9, Orbital Transfers</Pill>
      </div>
      <Rule />
      <div className="grid grid-cols-2 gap-2.5 px-6 py-5">
        {paths.map((p, i) => (
          <div
            key={p.k}
            className="flex items-start gap-3 p-4"
            style={{ background: i === 0 ? "#FFFFFF" : C.sand, border: `1px solid ${i === 0 ? C.obsidian : C.hair}`, boxShadow: i === 0 ? "0 0 0 3px rgba(20,21,24,0.06)" : "none" }}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center text-[12px]" style={{ fontFamily: MONO, background: CHIP[p.tone].bg, color: CHIP[p.tone].fg, border: `1px solid ${CHIP[p.tone].bd}`, borderRadius: 5 }}>
              {p.icon}
            </span>
            <div className="min-w-0">
              <div className="text-[13.5px] font-medium" style={{ color: C.ink }}>
                {p.k}
              </div>
              <div className="text-[12px] leading-[1.5]" style={{ color: C.muted }}>
                {p.d}
              </div>
            </div>
            <span className="ml-auto text-[11px]" style={{ fontFamily: MONO, color: C.faint }}>
              ⌘{i + 1}
            </span>
          </div>
        ))}
      </div>
      <div className="px-6 pb-5">
        <div className="flex items-center gap-3 bg-white px-4 py-3" style={{ border: `1px solid ${C.hair}` }}>
          <span className="text-[13.5px]" style={{ color: C.faint }}>
            Ask about orbits, or choose a path above…
          </span>
          <span className="ml-auto flex h-7 w-7 items-center justify-center text-[12px]" style={{ background: C.obsidian, color: C.paper, borderRadius: 5 }}>
            ↑
          </span>
        </div>
      </div>
      <Rule />
      <div className="flex items-center gap-3 px-6 py-3.5" style={{ background: "#FFFDF9" }}>
        <span className="text-[11px]" style={{ fontFamily: MONO, color: C.label }}>
          AFTER Q1
        </span>
        <span className="flex items-center gap-1.5 text-[12.5px]" style={{ color: C.muted }}>
          <Check /> Q1, Compute v_circ at 400 km — correct
        </span>
        <span className="ml-auto px-3.5 py-[6px] text-[12.5px] font-medium" style={{ background: CHIP.gold.bg, color: CHIP.gold.fg, border: `1px solid ${CHIP.gold.bd}`, borderRadius: 5 }}>
          Next: Now write the Python loop to plot altitude vs. velocity →
        </span>
      </div>
    </Win>
  );
}

/* ═════════════════════════ CARD 05 · study logs (month) ═════════════════════════ */

/* minutes per day split by difficulty attempted: [easy, medium, hard] */
const MONTH: [number, number, number][] = [
  [14, 8, 0], [0, 0, 0], [16, 12, 6], [12, 18, 11], [10, 8, 0], [14, 22, 16], [0, 0, 0], [12, 0, 0], [10, 16, 12], [12, 18, 16],
  [0, 0, 0], [12, 24, 25], [8, 12, 9], [10, 18, 16], [12, 26, 32], [0, 0, 0], [14, 11, 0], [10, 13, 10], [10, 22, 26], [8, 18, 21],
  [0, 0, 0], [10, 8, 0], [10, 24, 30], [8, 16, 15], [10, 26, 36], [8, 20, 27], [12, 10, 6], [8, 24, 34], [8, 18, 23], [8, 26, 40],
];
const XPDAYS = new Set([5, 11, 14, 18, 22, 24, 27, 29]);
const LEVEL_FILL = ["#E4D7BC", "#B59A5E", C.obsidian]; // easy, medium, hard

function Card05() {
  const max = 85;
  return (
    <>
      <Win style={{ left: -1, bottom: -1, right: 46 }}>
        {/* filter bar */}
        <div className="flex items-center gap-2 px-5 py-3">
          <span className="pr-1 text-[11px]" style={{ fontFamily: MONO, color: C.label }}>
            WHERE
          </span>
          {[
            ["Topic", "Orbital Mechanics"],
            ["Hint", "≤ 1 Nudge"],
            ["Status", "Mastered"],
          ].map(([k, v]) => (
            <span key={k} className="flex items-center gap-1.5 bg-white px-2 py-[5px] text-[11.5px]" style={{ border: `1px solid ${C.hair}`, borderRadius: 5 }}>
              <span style={{ color: C.label }}>{k}:</span>
              <span className="font-medium" style={{ color: C.ink }}>
                {v}
              </span>
            </span>
          ))}
          <span className="ml-auto flex items-center gap-1.5 px-2.5 py-[5px] text-[11.5px] font-medium" style={{ border: "0.5px solid rgba(0,0,0,0.18)", color: C.ink, borderRadius: 6, background: "#fff", boxShadow: "0 0.5px 1px rgba(0,0,0,0.08)" }}>
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"><path d="M2 3.5h12M4.5 8h7M7 12.5h2" /></svg>
            Filter
          </span>
        </div>
        <Rule />

        <div className="flex items-end justify-between px-5 pt-4">
          <div>
            <div className="text-[14px] font-semibold" style={{ color: C.ink }}>Daily study sessions</div>
            <div className="text-[11.5px]" style={{ color: C.muted }}>November</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-[26px] font-semibold tracking-[-0.02em]" style={{ color: C.ink }}>
                1,180 min
              </span>
              <span className="text-[12px]" style={{ color: CHIP.teal.fg }}>
                +22% vs October
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3 text-[11px]" style={{ color: C.muted }}>
            {["Easy", "Medium", "Hard"].map((l, i) => (
              <span key={l} className="flex items-center gap-1.5">
                <span className="h-2 w-2" style={{ background: LEVEL_FILL[i] }} /> {l}
              </span>
            ))}
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rotate-45" style={{ background: C.gold }} /> XP
            </span>
          </div>
        </div>

        {/* month chart */}
        <div className="relative mx-5 mt-4 h-[200px]">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="absolute left-0 right-0" style={{ bottom: `${(i / 4) * 100}%`, borderTop: i === 0 ? `1px solid ${C.dash}` : DASH }} />
          ))}
          <div className="absolute inset-0 flex items-end gap-[4px]">
            {MONTH.map((d, i) => {
              const total = d[0] + d[1] + d[2];
              return (
                <div key={i} className="relative flex h-full flex-1 flex-col-reverse items-stretch">
                  {d.map((v, j) =>
                    v ? <div key={j} style={{ height: `${(v / max) * 100}%`, background: LEVEL_FILL[j], borderTop: j ? "1px solid #FAF8F5" : "none" }} /> : null,
                  )}
                  {XPDAYS.has(i) && <span className="absolute left-1/2 h-[7px] w-[7px] -translate-x-1/2 rotate-45" style={{ bottom: `calc(${(total / max) * 100}% + 6px)`, background: C.gold }} />}
                </div>
              );
            })}
          </div>
        </div>
        <div className="mx-5 mt-2 flex gap-[4px] text-[9.5px]" style={{ fontFamily: MONO, color: C.label }}>
          {MONTH.map((_, i) => (
            <span key={i} className="flex-1 text-center">
              {i % 5 === 0 || i === 29 ? i + 1 : ""}
            </span>
          ))}
        </div>

        <div className="mt-5 flex items-center gap-3 px-5 py-3.5" style={{ background: C.obsidian }}>
          <span className="text-[12.5px] font-medium" style={{ color: C.gold }}>
            +1,240 Mastery XP
          </span>
          <span style={{ color: "#4A4843" }}></span>
          <span className="text-[12.5px]" style={{ color: "#E8E4DB" }}>
            6-Day Study Streak
          </span>
          <span className="ml-auto text-[10.5px]" style={{ fontFamily: MONO, color: "#8E8A80" }}>
            Free CU Student Access, $0.00
          </span>
        </div>
      </Win>

      {/* overlay: filter field picker opened from "+ Filter" */}
      <div
        className="absolute flex flex-col"
        style={{ right: 26, top: 232, width: 220, background: "rgba(255,255,255,0.96)", backdropFilter: "blur(20px)", border: "0.5px solid rgba(0,0,0,0.18)", borderRadius: 8, padding: "4px 0", boxShadow: "0 0 0 0.5px rgba(0,0,0,0.04), 0 10px 30px rgba(0,0,0,0.16)" }}
      >
        <div className="flex items-center gap-1.5 px-3 py-2 text-[10.5px] font-medium uppercase" style={{ letterSpacing: "0.06em", color: C.label }}>
          <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M2 3.5h12M4.5 8h7M7 12.5h2" /></svg>
          Add filter
        </div>
        <Rule />
        {[
          ["Session ID", "sess_…"],
          ["Latency", "ms"],
          ["Cost", "$"],
          ["Tokens", "#"],
          ["Completion", "%"],
        ].map(([k, u], i) => (
          <div key={k} className="flex items-center justify-between px-3 py-[7px] text-[12px]" style={{ margin: "0 4px", borderRadius: 5, background: i === 1 ? "#0A84FF" : "transparent", color: i === 1 ? "#fff" : C.ink }}>
            {k}
            <span className="text-[10.5px]" style={{ fontFamily: MONO, color: C.faint }}>
              {u}
            </span>
          </div>
        ))}
      </div>
    </>
  );
}

/* ═════════════════════════ CARD 06 · information architecture (no frame) ═════════════════════════ */

const STAGES = ["Explore", "Iterate", "Evaluate", "Monitor"];
const LANES: { lane: string; tone: "ink" | Tone | "hitl"; cells: string[] }[] = [
  { lane: "Student flow", tone: "ink", cells: ["Prompt helpers, starter paths", "Easy → Hard guided Q&A & code", "End-of-session scoring rubric", "Weekly mastery & weakness log"] },
  { lane: "API integrations", tone: "blue", cells: ["Curriculum RAG API, textbook, slides, labs", "LLM API + Python sandbox", "Rubric scoring API", "Telemetry & logging API"] },
  { lane: "LLM dev process", tone: "teal", cells: ["Evaluation datasets, past exams, HW keys", "Iterate prompts, retrieval & model", "Deployments, staged to one section first", "Logs & analytics, latency, tokens, cost"] },
  { lane: "AI evals", tone: "gold", cells: ["Groundedness eval, every answer cites a source", "Answer-accuracy & code-grading evals", "Evaluation rubric, grades students consistently", "Progress & drift monitors per topic"] },
  { lane: "Human in the loop", tone: "hitl", cells: ["Professor approves sources outside the syllabus", "TA reviews answers the evals flag", "Professor calibrates the rubric on edge cases", "Professor sees weak-topic report, steps in"] },
];

function Card06() {
  const toneColor = (t: (typeof LANES)[number]["tone"]) => (t === "ink" ? C.ink : t === "hitl" ? C.hitl : CHIP[t].fg);
  return (
    <section id="ia" className="md:col-span-2 py-10" style={{ borderTop: DASH, borderBottom: DASH }}>
      <div className="mb-6 flex items-baseline justify-between">
        <div>
          <div className="text-[20px] font-semibold tracking-[-0.01em]" style={{ color: C.ink }}>
            Information architecture
          </div>
          <div className="mt-1 text-[14px]" style={{ color: C.muted }}>
            Student loop, LLM ops and human oversight
          </div>
        </div>
        <div className="flex items-center gap-4 text-[11.5px]" style={{ color: C.muted }}>
          <span className="flex items-center gap-1.5">
            <span className="w-5" style={{ borderTop: `1.5px solid ${C.ink}` }} /> flow
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-5" style={{ borderTop: `1.5px dashed ${CHIP.gold.fg}` }} /> feedback loop
          </span>
          <span className="flex items-center gap-1.5 font-semibold" style={{ color: C.hitl }}>
            <span className="h-2 w-2" style={{ background: C.hitl }} /> human in the loop
          </span>
        </div>
      </div>

      <div className="grid grid-cols-[150px_repeat(4,1fr)]">
        {/* stage header */}
        <div />
        {STAGES.map((s, i) => (
          <div key={s} className="relative flex items-center gap-2 pb-3 pl-3">
            <span className="text-[11px]" style={{ fontFamily: MONO, color: C.label }}>
              0{i + 1}
            </span>
            <span className="text-[15px] font-semibold" style={{ color: C.ink }}>
              {s}
            </span>
            {i < 3 && <span className="absolute right-[-6px] text-[13px]" style={{ color: C.faint }}>→</span>}
          </div>
        ))}

        {LANES.map((L, r) => (
          <React.Fragment key={L.lane}>
            <div className="flex items-center pr-3 text-[12px]" style={{ borderTop: DASH, color: toneColor(L.tone), fontWeight: L.tone === "hitl" ? 700 : 500 }}>
              {L.lane}
            </div>
            {L.cells.map((c, i) => (
              <div key={c} className="relative px-2 py-3" style={{ borderTop: DASH }}>
                <div
                  className="relative z-10 px-3 py-2.5 text-[12px] leading-[1.45]"
                  style={{
                    background: L.tone === "hitl" ? "#FBEDE5" : L.tone === "ink" ? "#fff" : CHIP[L.tone as Tone].bg,
                    border: `1px solid ${L.tone === "hitl" ? C.hitl : L.tone === "ink" ? C.obsidian : CHIP[L.tone as Tone].bd}`,
                    color: L.tone === "hitl" ? C.hitl : C.ink,
                    fontWeight: L.tone === "hitl" ? 700 : 400,
                  }}
                >
                  {c}
                </div>
                {/* vertical connector down to the next lane */}
                {r < LANES.length - 1 && <span className="absolute bottom-[-12px] left-1/2 h-[24px]" style={{ borderLeft: `1px solid ${C.dash}` }} />}
                {/* horizontal flow on the student lane */}
                {r === 0 && i < 3 && <span className="absolute right-[-8px] top-1/2 w-4" style={{ borderTop: `1.5px solid ${C.ink}` }} />}
              </div>
            ))}
          </React.Fragment>
        ))}

        {/* feedback loops */}
        <div />
        <div className="col-span-4 pt-4">
          <svg viewBox="0 0 1000 44" preserveAspectRatio="none" className="block h-[44px] w-full" aria-hidden>
            <path d="M 875 0 V 30 H 375 V 4" fill="none" stroke={CHIP.gold.fg} strokeDasharray="4 3" vectorEffect="non-scaling-stroke" />
            <path d="M 625 0 V 18 H 395 V 4" fill="none" stroke={C.hitl} strokeDasharray="4 3" vectorEffect="non-scaling-stroke" />
            <path d="M 875 0 V 40 H 125 V 4" fill="none" stroke={C.faint} vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="mt-2 grid grid-cols-3 gap-4 text-[11.5px] leading-[1.5]" style={{ color: C.muted }}>
            <span>
              <b style={{ color: CHIP.gold.fg }}>Rubric gaps → targeted practice.</b> Weak criteria reseed the next Iterate session.
            </span>
            <span>
              <b style={{ color: C.hitl }}>Professor in the chain.</b> Flagged grades and calibrations return to Iterate before students see them.
            </span>
            <span>
              <b style={{ color: C.ink }}>Logs → new eval data.</b> Monitored failures become evaluation datasets for the next deployment.
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═════════════════════════ CARD 07 · progress tracker ═════════════════════════ */

function Card07() {
  const levels = [
    { k: "Easy", done: 4, total: 4, state: "done" },
    { k: "Medium", done: 2, total: 4, state: "active" },
    { k: "Hard", done: 0, total: 3, state: "locked" },
  ];
  return (
    <Win style={{ left: -80, width: 760, top: 150 }}>
      <div className="py-5 pl-[104px] pr-6">
        <div className="text-[15px] font-semibold tracking-[-0.01em]" style={{ color: C.ink }}>
          Progress tracker
        </div>
        <div className="mt-1.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Dot color={C.gold} />
            <span className="text-[12px] font-medium" style={{ color: C.muted }}>
              Session, Hohmann Transfers
            </span>
            <span className="text-[11px]" style={{ fontFamily: MONO, color: C.label }}>
              topic locked until Hard is cleared
            </span>
          </div>
          <span className="text-[11.5px]" style={{ fontFamily: MONO, color: C.ink }}>
            6 / 11
          </span>
        </div>
        <div className="mt-4 grid grid-cols-[4fr_4fr_3fr] gap-2">
          {levels.map((l) => (
            <div key={l.k}>
              <div className="flex gap-[3px]">
                {Array.from({ length: l.total }).map((_, i) => {
                  const filled = i < l.done;
                  const current = l.state === "active" && i === l.done;
                  return (
                    <span
                      key={i}
                      className="h-[6px] flex-1"
                      style={{ background: filled ? (l.state === "done" ? C.obsidian : C.gold) : current ? "rgba(207,184,124,0.35)" : "#ECE7DC", outline: current ? `1px solid ${C.gold}` : "none" }}
                    />
                  );
                })}
              </div>
              <div className="mt-2 flex items-center justify-between text-[11.5px]">
                <span className="flex items-center gap-1.5 font-medium" style={{ color: l.state === "locked" ? C.faint : C.ink }}>
                  {l.state === "done" && <Check color={C.obsidian} />}
                  {l.state === "locked" && (
                    <svg width="10" height="11" viewBox="0 0 10 11" aria-hidden>
                      <rect x="1" y="4.5" width="8" height="6" rx="1.2" fill="none" stroke={C.faint} />
                      <path d="M3 4.5V3a2 2 0 0 1 4 0v1.5" fill="none" stroke={C.faint} />
                    </svg>
                  )}
                  {l.k}
                </span>
                <span style={{ fontFamily: MONO, color: C.label }}>
                  {l.done}/{l.total}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
      <Rule />
      <div className="flex flex-col gap-3 py-5 pl-[104px] pr-6" style={{ background: "#FFFDF9" }}>
        <div className="flex items-center gap-2">
          <Tag tone="gold">MEDIUM, Q3</Tag>
          <span className="text-[11.5px]" style={{ color: C.label }}>
            builds on Easy Q2 (circular velocity)
          </span>
        </div>
        <div className="p-4 text-[14px] leading-[1.6]" style={{ background: C.sand, color: C.ink }}>
          A satellite in a 400 km circular LEO must reach GEO. Using Vis-Viva, find the velocity at perigee of the transfer ellipse, then compute{" "}
          <span style={{ fontFamily: MONO, fontSize: 13 }}>Δv₁</span>.
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[11.5px]" style={{ color: C.muted }}>
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: C.teal }} />
            Next unlock: <span className="font-medium" style={{ color: C.ink }}>Hard, Bi-elliptic</span>
          </div>
          <div className="flex gap-2">
            <BtnSand>Show a nudge</BtnSand>
            <BtnPrimary>Submit →</BtnPrimary>
          </div>
        </div>
      </div>
    </Win>
  );
}


/* ═════════════════════════ CARD 08 · weekly mastery KPIs ═════════════════════════ */

function Card08() {
  const kpis = [
    { k: "Concepts Mastered", v: "14", d: "+3 vs last week", tone: "teal" as Tone, spark: [6, 8, 7, 9, 11, 14] },
    { k: "Avg Rubric Score", v: "91%", d: "rubric-weighted", tone: "gold" as Tone, spark: [78, 82, 85, 84, 88, 91] },
    { k: "Topics Completed", v: "4/5", d: "Hard cleared in 4", tone: "blue" as Tone, spark: [1, 1, 2, 3, 3, 4] },
    { k: "Mastery Points", v: "1,240 XP", d: "+310 this week", tone: "gold" as Tone, spark: [420, 610, 780, 930, 1080, 1240] },
    { k: "Code Exercises", v: "28", d: "AST-validated", tone: "teal" as Tone, spark: [3, 7, 12, 17, 22, 28] },
    { k: "Study Streak", v: "6 Days", d: "longest this term", tone: "blue" as Tone, spark: [1, 2, 3, 4, 5, 6] },
  ];
  return (
    <Win style={{ left: 120, right: -1, bottom: -1 }} chrome>
      <div className="flex items-center justify-between px-7 py-4">
        <div className="flex items-baseline gap-3">
          <span className="text-[15px] font-semibold tracking-[-0.01em]" style={{ color: C.ink }}>
            Weekly mastery report
          </span>
          <span className="text-[12px]" style={{ color: C.faint }}>
            Week 9, Nov 24 – Nov 30
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <Pill>longitudinal competency</Pill>
          <Pill>retention analytics</Pill>
        </div>
      </div>
      <Rule />
      <div className="grid grid-cols-3">
        {kpis.map((m, i) => {
          const lo = Math.min(...m.spark), hi = Math.max(...m.spark);
          const pts = m.spark.map((v, j) => `${j * 30},${34 - ((v - lo) / (hi - lo || 1)) * 30}`).join(" ");
          return (
            <div key={m.k} className="px-7 py-9" style={{ borderRight: i % 3 < 2 ? DASH : "none", borderBottom: i < 3 ? DASH : "none", background: i === 3 ? C.obsidian : "transparent" }}>
              <div className="flex items-center justify-between">
                <Micro color={i === 3 ? "#B8B2A5" : C.label}>{m.k}</Micro>
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: i === 3 ? C.gold : CHIP[m.tone].fg }} />
              </div>
              <div className="mt-5 flex items-end justify-between">
                <div>
                  <div className="text-[34px] font-semibold leading-none tracking-[-0.03em]" style={{ color: i === 3 ? C.gold : C.ink }}>
                    {m.v}
                  </div>
                  <div className="mt-2 text-[12px]" style={{ color: i === 3 ? "#B8B2A5" : C.muted }}>
                    {m.d}
                  </div>
                </div>
                <svg width="152" height="38" viewBox="-1 -2 152 40" aria-hidden>
                  <polyline points={pts} fill="none" stroke={i === 3 ? C.gold : CHIP[m.tone].fg} strokeWidth="1.5" />
                </svg>
              </div>
            </div>
          );
        })}
      </div>
    </Win>
  );
}

/* ═════════════════════════ CARD 09 · art direction (your photo) ═════════════════════════ */

const ME = Object.values(import.meta.glob("../../assets/space150-me.{jpg,jpeg,png,webp}", { eager: true, import: "default" }) as Record<string, string>)[0];

function Card09() {
  if (!ME)
    return (
      <div className="absolute flex flex-col items-center justify-center gap-2 border border-dashed text-center" style={{ left: 160, top: 220, width: 400, height: 280, borderColor: "rgba(20,21,24,0.18)", color: C.label }}>
        <span className="text-[12px] uppercase tracking-[0.08em]" style={{ fontFamily: MONO }}>
          Art direction photo
        </span>
        <span className="text-[12px]">add src/assets/space150-me.jpg</span>
      </div>
    );
  return (
    <>
      <img src={ME} alt="Art direction: warm, human, tactile" className="no-snap absolute inset-0 h-full w-full object-cover" style={{ width: "100%", height: "100%", maxWidth: "none", objectFit: "cover" }} />
      <div className="absolute bottom-0 left-0 flex items-center gap-3 px-5 py-3" style={{ background: "rgba(250,248,245,0.92)", borderTop: DASH, borderRight: DASH }}>
        {["#F2EFE9", "#E4DDD0", C.gold, C.teal, C.obsidian].map((c) => (
          <span key={c} className="h-4 w-4" style={{ background: c, border: "1px solid rgba(13,14,18,0.12)" }} />
        ))}
        <span className="text-[11px]" style={{ fontFamily: MONO, color: C.muted }}>
          warm, human, tactile — not neon sci-fi
        </span>
      </div>
    </>
  );
}

/* ═════════════════════════ CARD 10 · tonal colour scales ═════════════════════════ */

const RAMPS: { name: string; base: string; steps: string[] }[] = [
  { name: "CU Gold", base: "#CFB87C", steps: ["#FBF8F0", "#F6EFE0", "#EDE0BF", "#E1CD9B", "#CFB87C", "#B89C5A", "#977B3D", "#7A5C1E", "#5C4517", "#3E2E10", "#251B09"] },
  { name: "Coastal Sand", base: "#E4DDD0", steps: ["#FAF8F5", "#F4F0E8", "#EFEAE0", "#E9E3D7", "#E4DDD0", "#D2C8B6", "#B5AA95", "#8E8572", "#6A6253", "#47413A", "#2A2622"] },
  { name: "Oceanic Teal", base: "#2B7A78", steps: ["#F0F7F6", "#E5F2F0", "#BFE0DC", "#8FC4BD", "#5AA39C", "#2B7A78", "#1D5E58", "#174B47", "#123A37", "#0D2A28", "#081B1A"] },
  { name: "Obsidian", base: "#141518", steps: ["#F5F5F6", "#E6E6E8", "#C9CACE", "#A3A4AA", "#7A7C83", "#55575E", "#3A3B40", "#2A2B30", "#1E1F23", "#18191C", "#141518"] },
];
const tone = (hex: string, amt: number) => {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
  return `rgb(${ch(n >> 16)}, ${ch((n >> 8) & 255)}, ${ch(n & 255)})`;
};
const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
};
const STEPS = ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"];

function Card10() {
  // Thick acrylic swatches straight on the palette: displaced edges, ridged relief, sandpaper grain, cast shadow.
  const colW = 128, gap = 34, stripeH = 46, x0 = 96, y0 = 70;
  return (
    <>
      <div className="absolute inset-0" style={{ background: "radial-gradient(120% 100% at 40% 30%, #F1EFEB 0%, #E7E4DE 60%, #DDD9D1 100%)" }} />
      <div className="pointer-events-none absolute inset-0" style={{ backgroundImage: GRAIN, opacity: 0.07 }} />
      <svg className="absolute inset-0" width={720} height={720} aria-label="Tonal colour scales painted as thick acrylic">
        <defs>
          {RAMPS.map((_, ri) => (
            <filter key={ri} id={`impasto${ri}`} x="-12%" y="-40%" width="124%" height="200%" colorInterpolationFilters="sRGB">
              <feTurbulence type="fractalNoise" baseFrequency="0.012 0.045" numOctaves="2" seed={ri * 7 + 3} result="warp" />
              <feDisplacementMap in="SourceGraphic" in2="warp" scale="9" xChannelSelector="R" yChannelSelector="G" result="paint" />
              <feTurbulence type="fractalNoise" baseFrequency="0.008 0.05" numOctaves="2" seed={ri * 5 + 11} result="ridges" />
              <feDiffuseLighting in="ridges" surfaceScale="2.2" diffuseConstant="1.05" lightingColor="#ffffff" result="light">
                <feDistantLight azimuth="240" elevation="62" />
              </feDiffuseLighting>
              <feSpecularLighting in="ridges" surfaceScale="2.2" specularConstant="0.45" specularExponent="28" lightingColor="#ffffff" result="spec">
                <feDistantLight azimuth="240" elevation="40" />
              </feSpecularLighting>
              <feBlend in="paint" in2="light" mode="multiply" result="lit" />
              <feComposite in="spec" in2="paint" operator="in" result="specIn" />
              <feComposite in="lit" in2="specIn" operator="arithmetic" k1="0" k2="1" k3="0.3" k4="0" result="glossy" />
              <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="4" result="sand" />
              <feColorMatrix in="sand" type="saturate" values="0" result="sandG" />
              <feComposite in="glossy" in2="sandG" operator="arithmetic" k1="0" k2="1" k3="0.1" k4="-0.05" result="grained" />
              <feComposite in="grained" in2="paint" operator="in" result="body" />
              <feGaussianBlur in="paint" stdDeviation="3" result="sb" />
              <feOffset in="sb" dx="4" dy="6" result="so" />
              <feColorMatrix in="so" type="matrix" values="0 0 0 0 0.08  0 0 0 0 0.07  0 0 0 0 0.06  0 0 0 0.32 0" result="shadow" />
              <feMerge>
                <feMergeNode in="shadow" />
                <feMergeNode in="body" />
              </feMerge>
            </filter>
          ))}
          {/* each stripe is a rounded ridge of paint: lit crest, shadowed underside */}
          <linearGradient id="ridge" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#000" stopOpacity="0.22" />
            <stop offset="0.18" stopColor="#fff" stopOpacity="0.28" />
            <stop offset="0.42" stopColor="#fff" stopOpacity="0.06" />
            <stop offset="0.8" stopColor="#000" stopOpacity="0.06" />
            <stop offset="1" stopColor="#000" stopOpacity="0.3" />
          </linearGradient>
        </defs>
        {/* step labels */}
        {STEPS.map((st, i) => (
          <text key={st} x={x0 - 22} y={y0 + i * stripeH + stripeH / 2 + 4} textAnchor="end" fontFamily={MONO} fontSize="10" fill="#8E877A">
            {st}
          </text>
        ))}
        {RAMPS.map((r, ri) => {
          const x = x0 + ri * (colW + gap);
          return (
            <g key={r.name}>
              {r.steps.map((c, i) => (
                <g key={c}>
                  <g filter={`url(#impasto${ri})`}>
                    <rect x={x} y={y0 + i * stripeH - 3} width={colW} height={stripeH + 8} rx="14" fill={c} />
                    <rect x={x} y={y0 + i * stripeH - 3} width={colW} height={stripeH + 8} rx="14" fill="url(#ridge)" />
                  </g>
                  <text x={x + colW / 2} y={y0 + i * stripeH + stripeH / 2 + 4} textAnchor="middle" fontFamily={MONO} fontSize="10" fontWeight="500" fill={lum(c) > 0.5 ? tone(c, -0.38) : tone(c, 0.42)}>
                    {c.toUpperCase()}
                  </text>
                </g>
              ))}
              {/* base-colour highlighter: a dry-brushed tick beside the swatch */}
              {(() => {
                const bi = r.steps.indexOf(r.base);
                const y = y0 + bi * stripeH + stripeH / 2;
                return <path d={`M ${x + colW + 8} ${y - 12} q 6 12 0 24`} fill="none" stroke={C.ink} strokeWidth="2.2" strokeLinecap="round" opacity="0.8" />;
              })()}
              <text x={x + colW / 2} y={y0 + 11 * stripeH + 34} textAnchor="middle" fontFamily={SANS} fontSize="12" fontWeight="600" fill={C.ink}>
                {r.name}
              </text>
              <text x={x + colW / 2} y={y0 + 11 * stripeH + 52} textAnchor="middle" fontFamily={MONO} fontSize="10" fill="#8E877A">
                {r.base}
              </text>
            </g>
          );
        })}
        <text x={x0} y={34} fontFamily="Inter, sans-serif" fontSize="15" fontWeight="600" fill="#3A372F">
          Tonal scales
        </text>
        <text x={x0} y={52} fontFamily="Inter, sans-serif" fontSize="11.5" fill="#78736A">
          50–950, OKLCH-normalized
        </text>
      </svg>
    </>
  );
}

/* ═════════════════════════ CARD 11 · concept tier switcher ═════════════════════════ */

function Card11() {
  const tiers = [
    { n: "Tier 1", t: "Core Physics & Coding Basics", d: "Newton’s laws, vectors, Python loops & NumPy", deps: ["kinematics", "numpy"], tone: "blue" as Tone },
    { n: "Tier 2", t: "Intermediate Orbital Mechanics", d: "Vis-Viva, Hohmann transfers, orbital energy", deps: ["needs Tier 1", "vis-viva"], tone: "teal" as Tone },
    { n: "Tier 3", t: "Niche Aerospace Applications", d: "Spacecraft attitude control, quaternions, PID", deps: ["needs Tier 2", "attitude"], tone: "gold" as Tone },
  ];
  return (
    <>
      <Win style={{ left: 60, right: -1, top: -1, height: 74 }} shadow={false}>
        <div className="flex h-full items-center gap-3 px-6">
          <Dot />
          <span className="text-[12.5px] font-medium" style={{ color: C.muted }}>
            ASEN 150, Hohmann Transfers
          </span>
          <span className="ml-auto flex items-center gap-2 bg-white px-3 py-2 text-[12.5px] font-medium" style={{ border: `1px solid ${C.obsidian}`, color: C.ink, borderRadius: 4 }}>
            <Tag tone="teal">Tier 2</Tag> Intermediate Orbital Mechanics
            <span style={{ color: C.faint }}>▾</span>
          </span>
        </div>
      </Win>
      <Win style={{ left: 190, width: 520, top: 84 }}>
        <div className="flex items-center justify-between px-5 py-3">
          <Micro>Concept depth</Micro>
          <span className="text-[10.5px]" style={{ fontFamily: MONO, color: C.faint }}>
            progressive complexity routing
          </span>
        </div>
        <Rule />
        {tiers.map((t, i) => (
          <React.Fragment key={t.n}>
            <div className="flex items-start gap-3 px-5 py-4" style={{ background: i === 1 ? C.sand : "transparent" }}>
              <span className="mt-[3px] flex h-4 w-4 shrink-0 items-center justify-center rounded-full" style={{ border: `1.5px solid ${i === 1 ? C.obsidian : C.dash}` }}>
                {i === 1 && <span className="h-2 w-2 rounded-full" style={{ background: C.obsidian }} />}
              </span>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <Tag tone={t.tone}>{t.n}</Tag>
                  <span className="text-[13.5px] font-medium" style={{ color: C.ink }}>
                    {t.t}
                  </span>
                </div>
                <div className="mt-1.5 text-[12px]" style={{ color: C.muted }}>
                  {t.d}
                </div>
                <div className="mt-2 flex gap-1.5">
                  {t.deps.map((d) => (
                    <span key={d} className="text-[10.5px]" style={{ fontFamily: MONO, color: C.label, border: DASH, padding: "1px 6px" }}>
                      {d}
                    </span>
                  ))}
                </div>
              </div>
              <span className="text-[11px]" style={{ fontFamily: MONO, color: C.faint }}>
                ⌥{i + 1}
              </span>
            </div>
            <Rule />
          </React.Fragment>
        ))}
        {/* dependency graph */}
        <div className="px-5 py-4">
          <Micro>Curriculum dependency graph</Micro>
          <svg viewBox="0 0 480 70" className="mt-2 block w-full" aria-hidden>
            {[
              ["vectors", 40, 18, "blue"], ["python loops", 40, 52, "blue"], ["vis-viva", 200, 18, "teal"], ["Δv budget", 200, 52, "teal"], ["attitude ctrl", 380, 35, "gold"],
            ].map(([l, x, y, tone]) => (
              <g key={l as string}>
                <rect x={(x as number) - 38} y={(y as number) - 11} width="96" height="22" fill={CHIP[tone as Tone].bg} stroke={CHIP[tone as Tone].bd} />
                <text x={(x as number) + 10} y={(y as number) + 4} textAnchor="middle" fontFamily={MONO} fontSize="9.5" fill={CHIP[tone as Tone].fg}>
                  {l}
                </text>
              </g>
            ))}
            {[
              [98, 18, 162, 18], [98, 52, 162, 52], [98, 18, 162, 52], [258, 18, 342, 35], [258, 52, 342, 35],
            ].map(([a, b2, c, d], k) => (
              <line key={k} x1={a} y1={b2} x2={c} y2={d} stroke="#B8B2A5" strokeDasharray="3 3" />
            ))}
          </svg>
        </div>
      </Win>
    </>
  );
}

/* ═════════════════════════ CARD 12 · coding sandbox + test harness ═════════════════════════ */

function Card12() {
  const K = (t: string) => <span style={{ color: "#CFB87C" }}>{t}</span>;
  const N = (t: string) => <span style={{ color: "#8FC4BD" }}>{t}</span>;
  const Cm = (t: string) => <span style={{ color: "#6B6860" }}>{t}</span>;
  const F = (t: string) => <span style={{ color: "#9CC3DA" }}>{t}</span>;
  const lines: React.ReactNode[] = [
    <>{K("import")} numpy {K("as")} np</>,
    <>{K("from")} asen150 {K("import")} constants {K("as")} k   {Cm("# syllabus API")}</>,
    <> </>,
    <>{K("def")} {F("hohmann_dv1")}(r1_km, r2_km):</>,
    <>    {Cm("# TODO 1: semi-major axis of the transfer")}</>,
    <>    a = <span style={{ background: "rgba(207,184,124,0.16)", outline: "1px dashed rgba(207,184,124,0.5)", padding: "0 4px" }}>___</span></>,
    <>    {Cm("# TODO 2: vis-viva at perigee minus circular speed")}</>,
    <>    {K("return")} <span style={{ background: "rgba(207,184,124,0.16)", outline: "1px dashed rgba(207,184,124,0.5)", padding: "0 4px" }}>___</span></>,
    <> </>,
    <>{Cm("# ── Space 150 test harness (pre-seeded, read-only) ──")}</>,
    <>delta_v = hohmann_dv1(k.R_EARTH + {N("400")}, k.R_EARTH + {N("35786")}) * {N("1000")}</>,
    <>{K("assert")} np.isclose(delta_v, {N("2456.8")}, atol={N("0.5")})</>,
    <>{K("assert")} {F("units_ok")}(delta_v, {N('"m/s"')})</>,
  ];
  return (
    <Win style={{ left: 54, right: -1, top: 70, bottom: 60 }}>
      <div className="flex items-center gap-0 text-[11.5px]" style={{ fontFamily: MONO }}>
        {["hw5_hohmann.py", "test_hw5.py", "hw5.m"].map((t, i) => (
          <span key={t} className="px-5 py-3" style={{ color: i === 0 ? C.ink : C.faint, borderRight: DASH, background: i === 0 ? "#fff" : "transparent", fontWeight: i === 0 ? 500 : 400 }}>
            {t}
          </span>
        ))}
        <span className="ml-auto flex items-center gap-2 pr-5">
          <Tag tone="teal">sandboxed</Tag>
          <BtnPrimary>▶ Run tests</BtnPrimary>
        </span>
      </div>
      <Rule />
      <div className="flex-1 px-5 py-4 text-[12px]" style={{ background: "#16171B", fontFamily: MONO, lineHeight: 1.85, color: "#D9D5CC" }}>
        {lines.map((l, i) => (
          <div key={i} className="flex gap-4 whitespace-pre">
            <span style={{ color: "#4A4843", width: 16, textAlign: "right" }}>{i + 1}</span>
            <span>{l}</span>
          </div>
        ))}
      </div>
      <div className="px-5 py-3 text-[11.5px]" style={{ fontFamily: MONO, color: C.muted, borderTop: DASH }}>
        <div className="flex items-center gap-2">
          <Check /> <span style={{ color: C.ink }}>2 assertions pre-seeded</span>
          inline scaffolding: 2 blanks
          python 3.11, MATLAB R2024b
        </div>
      </div>
    </Win>
  );
}

/* ═════════════════════════ CARD 13 · split-pane variables & error pin ═════════════════════════ */

function Card13() {
  const vars = [
    { k: "initial_altitude", v: "400", u: "km", ok: true },
    { k: "target_altitude", v: "35786", u: "km", ok: true },
    { k: "r_earth", v: "6378137", u: "m", ok: false },
    { k: "mu_earth", v: "398600.44", u: "km³/s²", ok: true },
  ];
  const steps = [
    ["Fix units first", "r_earth arrived in metres. Converted 6,378,137 m → 6,378.137 km so every radius shares one unit."],
    ["Radii", "r₁ = 6,378.137 + 400 = 6,778.1 km  ,   r₂ = 6,378.137 + 35,786 = 42,164.1 km"],
    ["Transfer orbit", "a = (r₁ + r₂) / 2 = 24,471.1 km"],
    ["Vis-Viva at perigee", "v_p = √(μ(2/r₁ − 1/a)) = 10.14 km/s   vs   v_circ = √(μ/r₁) = 7.67 km/s"],
    ["First burn", "Δv₁ = v_p − v_circ ≈ 2.46 km/s"],
  ];
  return (
    <Win style={{ left: 90, right: -1, top: 90, bottom: -1 }}>
      <div className="flex items-center gap-3 px-7 py-4">
        <div>
          <div className="text-[15px] font-semibold" style={{ color: C.ink }}>
            Debug my script
          </div>
          <div className="text-[12px]" style={{ color: C.muted }}>
            Hohmann Δv₁
          </div>
        </div>
        <span className="text-[12px]" style={{ fontFamily: MONO, color: C.faint }}>
          compute_burn.py
        </span>
        <span className="ml-auto flex gap-1.5">
          <Pill>structured input isolation</Pill>
          <Pill>deterministic unit validation</Pill>
        </span>
      </div>
      <Rule />
      <div className="grid flex-1 grid-cols-[440px_1fr]">
        {/* left: variables */}
        <div className="px-7 py-6" style={{ borderRight: DASH, background: "#F7F4EE" }}>
          <Micro>Input variables</Micro>
          <div className="mt-4 flex flex-col">
            {vars.map((v, i) => (
              <div key={v.k} className="relative">
                <div
                  className="flex items-center gap-3 px-3.5 py-3 text-[13px]"
                  style={{
                    fontFamily: MONO,
                    background: v.ok ? "#fff" : "#E6F0F5",
                    border: `1px solid ${v.ok ? C.hair : "#1E5670"}`,
                    borderTop: i && v.ok ? "none" : undefined,
                  }}
                >
                  <span style={{ color: CHIP.teal.fg }}>{v.k}</span>
                  <span style={{ color: C.faint }}>=</span>
                  <span style={{ color: C.ink }}>{v.v}</span>
                  <span className="ml-auto text-[11px]" style={{ color: v.ok ? C.label : "#1E5670", fontWeight: v.ok ? 400 : 600 }}>
                    {v.u}
                  </span>
                </div>
                {!v.ok && (
                  <div className="px-3.5 py-2.5 text-[12px]" style={{ background: "#1E5670", color: "#F0F6F9", fontFamily: MONO }}>
                    <span style={{ color: "#9CC3DA" }}>● pinned, line 3</span>
                    <br />
                    ValueError: Expected km, received meters
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="mt-5 text-[12px] leading-[1.6]" style={{ color: C.muted }}>
            The tutor reads values from the student’s code as typed fields, so a unit mismatch is caught and pinned to its line before any physics is explained.
          </div>
        </div>
        {/* right: explanation */}
        <div className="px-8 py-6">
          <div className="flex items-center justify-between">
            <Micro>Step-by-step</Micro>
            <Tag tone="teal">
              <Check color={CHIP.teal.fg} /> units validated
            </Tag>
          </div>
          <ol className="m-0 mt-4 flex list-none flex-col p-0">
            {steps.map(([t, d], i) => (
              <li key={t} className="grid grid-cols-[28px_1fr] gap-3 py-3.5" style={{ borderTop: i ? DASH : "none" }}>
                <span className="text-[11px]" style={{ fontFamily: MONO, color: i === 0 ? "#1E5670" : C.label }}>
                  0{i + 1}
                </span>
                <div>
                  <div className="text-[13.5px] font-medium" style={{ color: i === 0 ? "#1E5670" : C.ink }}>
                    {t}
                  </div>
                  <div className="mt-1 text-[12.5px]" style={{ fontFamily: i ? MONO : SANS, color: C.body, lineHeight: 1.6 }}>
                    {d}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Win>
  );
}



/* ═════════════════════════ CARD 14 · verified rubric cases ═════════════════════════ */

function Card14() {
  const cases = [
    { t: "Lab 3: Orbital Rendezvous", m: "95% Rubric Match", s: "Completed", when: "2 days ago", tone: "teal" as Tone, open: true },
    { t: "Lab 4: Hohmann Transfer Δv Budget", m: "88% Rubric Match", s: "Completed", when: "Yesterday", tone: "teal" as Tone },
    { t: "Exam 1, Problem 3: Vis-Viva", m: "100% Rubric Match", s: "Verified", when: "Oct 14", tone: "gold" as Tone },
    { t: "HW 5: Bi-elliptic vs. Hohmann", m: "72%, in progress", s: "Open", when: "now", tone: "blue" as Tone },
  ];
  const criteria = [
    ["2a", "States relative-motion frame (Clohessy–Wiltshire)", "10/10", true],
    ["2b", "Computes phasing orbit period with units", "10/10", true],
    ["2c", "Δv total within ±2% of key", "8/10", false],
    ["2d", "Python sim matches analytic result", "10/10", true],
  ] as const;
  return (
    <Win style={{ left: 40, right: -1, top: 60, bottom: 60 }}>
      <div className="flex items-center gap-3 px-6 py-4">
        <div>
          <div className="text-[14px] font-semibold tracking-[-0.01em]" style={{ color: C.ink }}>
            Verified course cases
          </div>
          <div className="text-[12px]" style={{ color: C.faint }}>
            Every practice problem maps to a real graded outcome
          </div>
        </div>
        <span className="ml-auto">
          <Pill>course-specific eval set</Pill>
        </span>
      </div>
      <Rule />
      {cases.map((c) => (
        <React.Fragment key={c.t}>
          <div className="flex items-center gap-3 px-6 py-3.5" style={{ background: c.open ? C.sand : "transparent" }}>
            <span className="text-[11px]" style={{ color: C.faint, transform: c.open ? "rotate(90deg)" : "none", display: "inline-block" }}>
              ▸
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-medium" style={{ color: C.ink }}>
                {c.t}
              </div>
              <div className="mt-0.5 flex items-center gap-2 text-[11px]" style={{ fontFamily: MONO, color: C.label }}>
                <span>{c.s}</span>
                <span style={{ color: C.dash }}></span>
                <span>{c.when}</span>
              </div>
            </div>
            <Tag tone={c.tone}>{c.m}</Tag>
          </div>
          {c.open && (
            <div className="px-6 pb-4" style={{ background: C.sand }}>
              <div className="bg-white" style={{ border: `1px solid ${C.hair}` }}>
                {criteria.map(([id, d, pts, ok], i) => (
                  <div key={id} className="flex items-center gap-3 px-4 py-2.5 text-[12px]" style={{ borderTop: i ? DASH : "none" }}>
                    <span style={{ fontFamily: MONO, color: C.label, width: 20 }}>{id}</span>
                    {ok ? <Check /> : <span style={{ color: CHIP.gold.fg, width: 12, textAlign: "center" }}>!</span>}
                    <span className="flex-1" style={{ color: C.ink }}>
                      {d}
                    </span>
                    <span style={{ fontFamily: MONO, color: ok ? C.muted : CHIP.gold.fg }}>{pts}</span>
                  </div>
                ))}
              </div>
              <div className="mt-2 text-[11px]" style={{ fontFamily: MONO, color: C.label }}>
                rubric-aligned benchmark, graded by TA, replayed as test case
              </div>
            </div>
          )}
          <Rule />
        </React.Fragment>
      ))}
    </Win>
  );
}

/* ═════════════════════════ CARD 15 · verification trace waterfall ═════════════════════════ */

function Card15() {
  const total = 1284;
  const spans = [
    { d: 0, n: "check_student_answer", a: 0, b: 1284, tone: "ink" },
    { d: 1, n: "1, parse_equations_and_code", a: 0, b: 310, tone: "blue" },
    { d: 2, n: "latex_ocr", a: 0, b: 182, tone: "blue" },
    { d: 2, n: "python_ast_parse", a: 182, b: 310, tone: "blue" },
    { d: 1, n: "2, validate_physical_units", a: 310, b: 418, tone: "teal", g: "guardrail" },
    { d: 1, n: "3, compare_against_rubric", a: 418, b: 978, tone: "gold" },
    { d: 2, n: "symbolic_equivalence", a: 426, b: 702, tone: "gold" },
    { d: 2, n: "rubric_step_match", a: 702, b: 972, tone: "gold" },
    { d: 1, n: "4, generate_next_hint", a: 978, b: 1284, tone: "teal", g: "llm" },
  ];
  const W = 220;
  return (
    <Win style={{ left: 36, width: 660, top: 80, bottom: 60 }}>
      <div className="flex items-center justify-between px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <span className="text-[13.5px] font-semibold" style={{ color: C.ink }}>
            Trace
          </span>
          <span className="text-[11.5px]" style={{ fontFamily: MONO, color: C.label }}>
            tr_8f21, Lab 4, Q3
          </span>
        </div>
        <span className="text-[11.5px]" style={{ fontFamily: MONO, color: C.ink }}>
          {total.toLocaleString()} ms
        </span>
      </div>
      <Rule />
      <div className="flex px-5 py-2 text-[10px]" style={{ fontFamily: MONO, color: C.faint }}>
        <span className="flex-1">span</span>
        <span className="flex justify-between" style={{ width: W }}>
          {[0, 400, 800, 1200].map((t) => (
            <span key={t}>{t}</span>
          ))}
        </span>
      </div>
      <Rule />
      {spans.map((s, i) => {
        const col = s.tone === "ink" ? C.obsidian : CHIP[s.tone as Tone].fg;
        const bg = s.tone === "ink" ? C.obsidian : CHIP[s.tone as Tone].bg;
        return (
          <div key={i} className="flex items-center px-5 py-[9px]" style={{ borderTop: i ? DASH : "none", background: s.d === 1 ? "#FFFDF9" : "transparent" }}>
            <div className="flex flex-1 items-center gap-2 text-[11.5px]" style={{ fontFamily: MONO, paddingLeft: s.d * 16, color: s.d === 2 ? C.muted : C.ink, fontWeight: s.d === 1 ? 500 : 400 }}>
              {s.d > 0 && <span style={{ color: C.dash }}>└</span>}
              {s.n}
              {s.g && (
                <span className="text-[9.5px]" style={{ color: col, border: `1px solid ${col}`, padding: "0 4px" }}>
                  {s.g}
                </span>
              )}
            </div>
            <div className="relative h-[14px]" style={{ width: W }}>
              <div
                className="absolute top-0 h-full"
                style={{ left: `${(s.a / total) * 100}%`, width: `${((s.b - s.a) / total) * 100}%`, background: s.d === 2 ? bg : col, border: `1px solid ${col}`, opacity: s.d === 0 ? 0.9 : 1 }}
              />
              <span className="absolute top-[-1px] text-[9.5px]" style={{ fontFamily: MONO, color: C.label, left: `calc(${(s.b / total) * 100}% + 4px)`, whiteSpace: "nowrap", display: s.b > 1150 ? "none" : "block" }}>
                {s.b - s.a} ms
              </span>
            </div>
          </div>
        );
      })}
      <Rule />
      <div className="flex gap-2 px-5 py-3">
        <Tag tone="teal">
          <Check color={CHIP.teal.fg} /> units OK
        </Tag>
        <Tag tone="gold">symbolically equivalent, 3/4 steps</Tag>
      </div>
    </Win>
  );
}

/* ═════════════════════════ CARD 16 · guided tutor workspace (hero) ═════════════════════════ */

function Card16() {
  return (
    <Win style={{ left: 110, right: 110, top: 120, bottom: 90 }} chrome>
      {/* progress */}
      <div className="px-8 pt-5">
        <div className="flex items-center justify-between text-[12px]">
          <span className="font-semibold" style={{ color: C.ink }}>
            Hohmann Transfers
          </span>
          <span style={{ fontFamily: MONO, color: C.label }}>Medium, 6 / 11</span>
        </div>
        <div className="mt-2.5 flex h-[6px] gap-[3px]">
          {Array.from({ length: 11 }).map((_, i) => (
            <span key={i} className="flex-1" style={{ background: i < 4 ? CHIP.teal.fg : i < 6 ? CHIP.blue.fg : i === 6 ? "#C2DCE8" : "#ECE7DC" }} />
          ))}
        </div>
      </div>
      <div className="mt-5">
        <Rule />
      </div>
      <div className="flex flex-col gap-7 px-8 pb-12 pt-8">
        <div className="flex justify-end">
          <div className="max-w-[500px] px-5 py-3.5 text-[14.5px] leading-[1.6]" style={{ background: C.sand, border: `1px solid ${C.hair}`, color: C.ink }}>
            I got v_p = 10.14 km/s. Is that the Δv?
          </div>
        </div>
        <div className="flex items-start gap-3">
          <BotMark />
          <div className="flex flex-1 flex-col gap-4">
            <p className="m-0 pt-[3px] text-[16px] font-medium leading-[1.55]" style={{ color: C.ink }}>
              Close — that’s the speed you need, not the change in speed.
            </p>
            <div className="grid grid-cols-3" style={{ border: `1px solid ${C.hair}` }}>
              {[
                ["You have", "v_p = 10.14 km/s", "perigee of the transfer"],
                ["You also need", "v_circ = 7.67 km/s", "speed you already have in LEO"],
                ["So the burn is", "Δv₁ = v_p − v_circ", "what the engine adds"],
              ].map(([k, v, d], i) => (
                <div key={k} className="bg-white p-6" style={{ borderLeft: i ? DASH : "none" }}>
                  <Micro>{k}</Micro>
                  <div className="mt-2.5 text-[15px]" style={{ fontFamily: MONO, color: C.ink }}>
                    {v}
                  </div>
                  <div className="mt-1.5 text-[12px]" style={{ color: C.muted }}>
                    {d}
                  </div>
                </div>
              ))}
            </div>
            <p className="m-0 text-[14px]" style={{ color: C.muted }}>
              What do you get when you subtract them?
            </p>
          </div>
        </div>
        <div className="flex gap-2 pl-10">
          {["Δv₁ ≈ 2.46 km/s", "Why subtract, not add?", "Show it on the orbit diagram"].map((c, i) => (
            <span key={c} className="px-3.5 py-2 text-[12.5px] font-medium" style={{ background: i ? "#F2EDE2" : C.obsidian, color: i ? "#27272A" : C.paper, border: `1px solid ${i ? "#DFD8C8" : C.obsidian}`, borderRadius: 4 }}>
              {c}
            </span>
          ))}
        </div>
      </div>
    </Win>
  );
}

/* ═════════════════════════ CARD 17 · single-turn undo tooltip ═════════════════════════ */

function Card17() {
  const icon = (d: string, on = false) => (
    <span className="flex h-11 w-11 items-center justify-center" style={{ border: `1px solid ${on ? C.obsidian : C.hair}`, background: on ? "#fff" : "transparent", borderRadius: 4, boxShadow: on ? "0 0 0 4px rgba(20,21,24,0.06)" : "none" }}>
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke={on ? C.ink : C.muted} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={d} />
      </svg>
    </span>
  );
  return (
    <>
      <Win style={{ left: 60, right: 60, top: 420 }}>
        <div className="px-10 pt-8 text-[16px] leading-[1.6]" style={{ color: C.body }}>
          …so the transfer orbit’s perigee speed is 10.14 km/s, and the first burn adds the difference to your circular speed.
        </div>
        <div className="flex items-center gap-2.5 px-10 py-6">
          {icon("M6 6h9v9H6zM3 12V3h9")}
          {icon("M6 9v8H3V9zm0 0 4-6c1.5 0 2 1 2 2v3h4.5l-1.5 9H6")}
          {icon("M15 6.5A6 6 0 1 0 16 12M15 3v3.5h-3.5", true)}
          {icon("M4 10h.01M10 10h.01M16 10h.01")}
          <span className="ml-auto text-[12px]" style={{ fontFamily: MONO, color: C.label }}>
            progress 6 / 11, streak 6 days
          </span>
        </div>
        <Rule />
      </Win>
      {/* tooltip */}
      <div className="absolute" style={{ left: 120, top: 330, width: 420, transform: "translateY(-100%)" }}>
        <div className="px-5 py-4" style={{ background: C.obsidian, color: C.paper, boxShadow: "0 18px 36px -12px rgba(13,14,18,0.35)" }}>
          <div className="flex items-center justify-between gap-3">
            <span className="text-[14px] font-medium">Regenerate last response only</span>
            <span className="flex gap-1">
              {["⌘", "Z"].map((k) => (
                <span key={k} className="flex h-6 min-w-6 items-center justify-center px-1.5 text-[11.5px]" style={{ fontFamily: MONO, border: "1px solid #3A3B40", color: "#E8E4DB" }}>
                  {k}
                </span>
              ))}
            </span>
          </div>
          <div className="mt-1 text-[12.5px]" style={{ color: C.gold }}>
            Session progress preserved
          </div>
          <div className="mt-3 pt-3 text-[12.5px] leading-[1.5]" style={{ borderTop: "1px dashed #3A3B40", color: "#B8B2A5" }}>
            Re-explain this step differently (Your progress bar stays intact)
          </div>
        </div>
        <svg width="18" height="10" viewBox="0 0 18 10" className="absolute" style={{ left: 47, bottom: -9 }} aria-hidden>
          <path d="M0 0h18L9 10z" fill={C.obsidian} />
        </svg>
      </div>
    </>
  );
}

/* ═════════════════════════ CARD 18 · "I don't know" scaffold ═════════════════════════ */

function Card18() {
  return (
    <Win style={{ left: 50, right: 50, top: 70 }}>
      <div className="flex justify-end px-6 pt-6">
        <div className="px-4 py-2.5 text-[14px]" style={{ background: C.sand, border: `1px solid ${C.hair}`, color: C.ink }}>
          I don’t know
        </div>
      </div>
      <div className="px-6 pb-6 pt-5">
        <div style={{ border: "1px solid #1E5670", background: "#fff" }}>
          <div className="flex items-center gap-2.5 px-5 py-3" style={{ background: "#E6F0F5" }}>
            <span className="flex h-5 w-5 items-center justify-center text-[11px] font-semibold" style={{ background: "#1E5670", color: "#fff" }}>
              ?
            </span>
            <span className="text-[13px] font-semibold" style={{ color: "#1E5670" }}>
              Concept unlock
            </span>
            <span className="ml-auto text-[10.5px]" style={{ fontFamily: MONO, color: "#1E5670" }}>
              socratic fallback
            </span>
          </div>
          <div className="px-5 py-5">
            <p className="m-0 text-[15px] leading-[1.6]" style={{ color: C.ink }}>
              No worries—let’s break this down.
            </p>
            <div className="mt-4 flex items-center gap-2">
              <span className="text-[11.5px]" style={{ color: C.label }}>
                Missing prerequisite
              </span>
              <Tag tone="gold">Formula Recall: Vis-Viva Equation</Tag>
            </div>
            <div className="mt-4 px-4 py-3.5 text-[14px] leading-[1.6]" style={{ background: C.sand, color: C.ink, borderLeft: `2px solid ${C.gold}` }}>
              Which two variables do we already know from the problem statement?
            </div>
            <div className="mt-3 flex gap-2 text-[12px]" style={{ fontFamily: MONO }}>
              {["r₁ = ___", "r₂ = ___"].map((v) => (
                <span key={v} className="px-3 py-1.5" style={{ border: DASH, color: C.muted }}>
                  {v}
                </span>
              ))}
            </div>
          </div>
          <Rule />
          <div className="flex items-center justify-between px-5 py-3.5">
            <span className="text-[11px]" style={{ fontFamily: MONO, color: C.label }}>
              anti-overwhelm guardrail, 1 question, 0 walls of text
            </span>
            <BtnPrimary>Try Step 1 With Hint →</BtnPrimary>
          </div>
        </div>
      </div>
    </Win>
  );
}

/* ═════════════════════════ CARD 19 · attempt history drawer ═════════════════════════ */

function Card19() {
  const attempts = [
    { n: "Attempt 1", t: "Missing unit conversion", s: 60, when: "Nov 26, 9:14 pm", tone: "blue" as Tone },
    { n: "Attempt 2", t: "Correct logic", s: 85, when: "Nov 26, 9:31 pm", tone: "teal" as Tone },
    { n: "Attempt 3", t: "Full rubric mastery", s: 100, when: "Nov 27, 4:02 pm", tone: "gold" as Tone },
  ];
  return (
    <>
      <Win style={{ right: -1, top: -1, bottom: -1, width: 430 }}>
        <div className="flex items-center justify-between px-6 pb-4 pt-8">
          <div>
            <div className="text-[14px] font-semibold" style={{ color: C.ink }}>
              Attempt history
            </div>
            <div className="text-[12px]" style={{ color: C.faint }}>
              Lab 4, Q3, criterion-referenced
            </div>
          </div>
          <span className="text-[16px]" style={{ color: C.muted }}>
            ×
          </span>
        </div>
        <Rule />
        <div className="relative flex flex-col px-6 py-5">
          <span className="absolute bottom-10 left-[33px] top-9" style={{ borderLeft: DASH }} />
          {attempts.map((a, i) => (
            <div key={a.n} className="relative flex gap-4 py-3.5">
              <span className="relative z-10 mt-1 h-[10px] w-[10px] shrink-0 rounded-full" style={{ background: i === 2 ? C.gold : "#fff", border: `1.5px solid ${CHIP[a.tone].fg}`, marginLeft: 4 }} />
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-medium" style={{ color: C.ink }}>
                    {a.n}
                  </span>
                  <span className="text-[13px] font-semibold" style={{ fontFamily: MONO, color: CHIP[a.tone].fg }}>
                    {a.s}%
                  </span>
                </div>
                <div className="mt-0.5 text-[12.5px]" style={{ color: C.body }}>
                  {a.t}
                </div>
                <div className="mt-2 h-[4px]" style={{ background: "#ECE7DC" }}>
                  <div className="h-full" style={{ width: `${a.s}%`, background: CHIP[a.tone].fg }} />
                </div>
                <div className="mt-1.5 text-[10.5px]" style={{ fontFamily: MONO, color: C.faint }}>
                  {a.when}
                </div>
              </div>
            </div>
          ))}
        </div>
        <Rule />
        <div className="px-6 py-4">
          <BtnSand>View Rubric Breakdown →</BtnSand>
        </div>
      </Win>
    </>
  );
}

/* ═════════════════════════ CARD 20 · end-of-session rubric + mastery curve ═════════════════════════ */

function Card20() {
  const pts = [
    [0, 58], [60, 66], [120, 71], [180, 69], [240, 78], [300, 84], [360, 82], [420, 89], [480, 92],
  ];
  const y = (v: number) => 130 - ((v - 50) / 50) * 120;
  const path = pts.map(([x, v], i) => `${i ? "L" : "M"} ${x} ${y(v)}`).join(" ");
  return (
    <Win style={{ left: 40, right: 40, top: 60, bottom: 60 }}>
      <div className="flex items-center justify-between px-6 py-4">
        <div>
          <div className="text-[15px] font-semibold" style={{ color: C.ink }}>
            Session summary
          </div>
          <div className="text-[12px]" style={{ color: C.muted }}>
            Scoring rubric
          </div>
        </div>
        <Pill>52 min, 11 questions</Pill>
      </div>
      <Rule />
      <div className="flex items-end justify-between px-6 pt-5">
        <div>
          <Micro>Mastery</Micro>
          <div className="text-[40px] font-semibold leading-none tracking-[-0.03em]" style={{ color: C.ink }}>
            92%
          </div>
        </div>
        <span className="text-[12px]" style={{ color: CHIP.teal.fg }}>
          +34 pts across tiers
        </span>
      </div>
      <div className="px-6 pt-3">
        <svg viewBox="-4 -6 492 150" className="block w-full" aria-hidden>
          <defs>
            <linearGradient id="mcurve" x1="0" x2="1">
              <stop offset="0" stopColor={CHIP.blue.fg} />
              <stop offset="1" stopColor={CHIP.teal.fg} />
            </linearGradient>
            <linearGradient id="mfill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={CHIP.teal.fg} stopOpacity="0.14" />
              <stop offset="1" stopColor={CHIP.teal.fg} stopOpacity="0" />
            </linearGradient>
          </defs>
          {[160, 320].map((x) => (
            <line key={x} x1={x} x2={x} y1="0" y2="132" stroke={C.dash} strokeDasharray="3 3" />
          ))}
          <path d={`${path} L 480 132 L 0 132 Z`} fill="url(#mfill)" />
          <path d={path} fill="none" stroke="url(#mcurve)" strokeWidth="2.2" />
          <circle cx="480" cy={y(92)} r="4" fill={CHIP.teal.fg} />
          {["Easy", "Medium", "Hard"].map((t, i) => (
            <text key={t} x={i * 160 + 8} y="146" fontFamily={MONO} fontSize="10" fill={C.label}>
              {t}
            </text>
          ))}
        </svg>
      </div>
      <Rule />
      <div className="grid grid-cols-2">
        <div className="px-6 py-4" style={{ borderRight: DASH }}>
          <Micro>Strengths</Micro>
          {["Vis-Viva setup", "Unit consistency", "Python implementation"].map((s) => (
            <div key={s} className="mt-2 flex items-center gap-2 text-[12.5px]" style={{ color: C.ink }}>
              <Check /> {s}
            </div>
          ))}
        </div>
        <div className="px-6 py-4">
          <Micro>Review one thing</Micro>
          <div className="mt-2 text-[12.5px] font-medium" style={{ color: CHIP.gold.fg }}>
            Criterion 2c, Δv budget tolerance
          </div>
          <div className="mt-1 text-[11.5px]" style={{ color: C.muted }}>
            Off by 3.1% on the Hard tier.
          </div>
          <div className="mt-3">
            <BtnPrimary>Practice Weakest Criterion →</BtnPrimary>
          </div>
        </div>
      </div>
    </Win>
  );
}

/* ═════════════════════════ CARD 21 · difficulty & hint-depth toolbar ═════════════════════════ */

function Card21() {
  const Seg = ({ items, on }: { items: string[]; on: number }) => (
    <span className="flex" style={{ border: `1px solid ${C.hair}`, background: "#fff" }}>
      {items.map((t, i) => (
        <span key={t} className="px-3.5 py-2 text-[13px]" style={{ background: i === on ? C.obsidian : "transparent", color: i === on ? C.paper : C.muted, borderLeft: i ? `1px solid ${C.hair}` : "none", fontWeight: i === on ? 500 : 400 }}>
          {t}
        </span>
      ))}
    </span>
  );
  const ctl = [
    { l: "Challenge level", el: <Seg items={["Easy", "Medium", "Hard"]} on={1} />, m: "temperature 0.3, problem tier 2" },
    { l: "Guidance style", el: <Seg items={["Socratic hints", "Step-by-step"]} on={0} />, m: "max_hint_depth 1, reveal_answer false" },
    {
      l: "Format",
      el: (
        <span className="flex gap-1.5">
          <Tag tone="teal">Code</Tag>
          <span style={{ color: C.faint }}>+</span>
          <Tag tone="gold">Math</Tag>
        </span>
      ),
      m: "output_schema: python + latex blocks",
    },
  ];
  return (
    <Win style={{ left: 90, right: 90, top: 330 }}>
      <div className="grid grid-cols-3">
        {ctl.map((c, i) => (
          <div key={c.l} className="px-12 py-7" style={{ borderLeft: i ? DASH : "none" }}>
            <Micro>{c.l}</Micro>
            <div className="mt-3">{c.el}</div>
            <div className="mt-3 text-[11px]" style={{ fontFamily: MONO, color: C.faint }}>
              ↳ {c.m}
            </div>
          </div>
        ))}
      </div>
      <Rule />
      <div className="px-12 py-7">
        <div className="flex items-center gap-3 bg-white py-3 pl-5 pr-3" style={{ border: `1px solid ${C.obsidian}` }}>
          <span className="flex-1 text-[15px]" style={{ color: "#B5AFA3" }}>
            Ask about bi-elliptic transfers…
            <Cursor />
          </span>
          <span className="flex h-9 w-9 items-center justify-center text-[14px]" style={{ background: C.obsidian, color: C.paper, borderRadius: 4 }}>
            ↑
          </span>
        </div>
        <div className="mt-3 text-[11.5px]" style={{ fontFamily: MONO, color: C.label }}>
          pedagogical parameter abstraction, raw LLM settings stay out of the student’s way
        </div>
      </div>
    </Win>
  );
}

/* ═════════════════════════ CARDS 22–23 · code answer, light & dark ═════════════════════════ */

const CODE_THEME = {
  light: { bg: "#FBF8F2", panel: "#F3EEE4", border: "#E2DBCC", text: "#27272A", ln: "#C2BAA9", kw: "#8A5A00", fn: "#1E5670", num: "#1D5E58", str: "#7A5C1E", com: "#9A9384", ann: { bg: "#F6EFE0", fg: "#7A5C1E", bd: "#E5D4AC" }, btn: "#fff" },
  dark: { bg: "#17181C", panel: "#1D1F24", border: "#2A2C32", text: "#DAD6CD", ln: "#4A4B52", kw: "#D9BF7E", fn: "#8EC1DB", num: "#7FC2B8", str: "#D9BF7E", com: "#6E6A62", ann: { bg: "#2A2619", fg: "#D9BF7E", bd: "#4A3F22" }, btn: "#24262C" },
};

function CodeAnswer({ mode }: { mode: "light" | "dark" }) {
  const t = CODE_THEME[mode];
  const k = (s: string) => <span style={{ color: t.kw }}>{s}</span>;
  const f = (s: string) => <span style={{ color: t.fn }}>{s}</span>;
  const n = (s: string) => <span style={{ color: t.num }}>{s}</span>;
  const c = (s: string) => <span style={{ color: t.com, fontStyle: "italic" }}>{s}</span>;
  const lines: [React.ReactNode, string?][] = [
    [<>{k("import")} numpy {k("as")} np</>],
    [<>MU = {n("398_600.44")}</>, "μ⊕ km³/s²"],
    [<> </>],
    [<>{k("def")} {f("propagate")}(r0, v0, dt={n("10.0")}, steps={n("8640")}):</>],
    [<>    {c('"""Two-body orbit, semi-implicit Euler (1 day)."""')}</>],
    [<>    r, v = np.{f("array")}(r0, float), np.{f("array")}(v0, float)</>],
    [<>    path = [r.{f("copy")}()]</>],
    [<>    {k("for")} _ {k("in")} {f("range")}(steps):</>],
    [<>        a = -MU * r / np.linalg.{f("norm")}(r) ** {n("3")}</>, "gravity"],
    [<>        v += a * dt</>],
    [<>        r += v * dt</>],
    [<>        path.{f("append")}(r.{f("copy")}())</>],
    [<>    {k("return")} np.{f("array")}(path)</>],
    [<> </>],
    [<>orbit = {f("propagate")}([{n("6778")}, {n("0")}, {n("0")}], [{n("0")}, {n("7.67")}, {n("0")}])</>, "400 km LEO"],
  ];
  return (
    <div className="absolute flex flex-col" style={{ left: mode === "light" ? 60 : -1, right: mode === "light" ? -1 : 60, top: 150, bottom: -1, background: t.bg, border: `1px solid ${t.border}`, boxShadow: "0 32px 64px -16px rgba(13,14,18,0.18)" }}>
      <div className="flex items-center gap-3 px-5 py-3" style={{ background: t.panel, borderBottom: `1px dashed ${t.border}` }}>
        <span className="text-[12px] font-medium" style={{ fontFamily: MONO, color: t.text }}>
          orbit_sim.py
        </span>
        <span className="text-[11px]" style={{ fontFamily: MONO, color: t.com }}>
          python
        </span>
        <span className="ml-auto flex gap-2">
          {["Copy", "▶ Run"].map((b) => (
            <span key={b} className="px-3 py-1.5 text-[11.5px]" style={{ background: t.btn, color: t.text, border: `1px solid ${t.border}`, borderRadius: 5 }}>
              {b}
            </span>
          ))}
        </span>
      </div>
      <div className="flex-1 py-5 text-[13.5px]" style={{ fontFamily: MONO, lineHeight: 2, color: t.text }}>
        {lines.map(([l, a], i) => (
          <div key={i} className="flex items-center gap-4 whitespace-pre px-5">
            <span style={{ color: t.ln, width: 18, textAlign: "right" }}>{i + 1}</span>
            <span>{l}</span>
            {a && (
              <span className="ml-1 px-1.5 text-[10.5px]" style={{ background: t.ann.bg, color: t.ann.fg, border: `1px solid ${t.ann.bd}`, borderRadius: 3, lineHeight: 1.6 }}>
                ← {a}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ═════════════════════════ EDGE CASE A · forward to professor (human in the loop) ═════════════════════════ */

function CardEdgeProfessor() {
  return (
    <Win style={{ left: 40, right: -1, top: 56, bottom: -1 }} chrome>
      <div className="flex items-center gap-2.5 px-6 py-3.5">
        <span className="h-2 w-2" style={{ background: C.hitl }} />
        <div>
          <div className="text-[13px] font-semibold" style={{ color: C.hitl }}>
            Edge case
          </div>
          <div className="text-[11.5px]" style={{ color: C.muted }}>
            Human in the loop
          </div>
        </div>
        <span className="ml-auto text-[11px]" style={{ fontFamily: MONO, color: C.label }}>
          confidence 0.31, below 0.6
        </span>
      </div>
      <Rule />
      <div className="flex flex-col gap-4 px-6 py-5">
        <div className="flex justify-end">
          <div className="max-w-[420px] px-4 py-3 text-[13.5px] leading-[1.55]" style={{ background: C.sand, border: `1px solid ${C.hair}`, color: C.ink }}>
            Can I use the J2 correction on Lab 4, or should we assume a perfect sphere?
          </div>
        </div>
        <div className="flex items-start gap-3">
          <BotMark />
          <p className="m-0 pt-[3px] text-[14px] leading-[1.6]" style={{ color: C.ink }}>
            I don’t know — that’s a grading call only your professor can make. Want me to ask for you?
          </p>
        </div>
        {/* email draft */}
        <div className="ml-10 bg-white" style={{ border: `1px solid ${C.hitl}` }}>
          <div className="flex items-center gap-2 px-4 py-2.5" style={{ background: "#FBEDE5" }}>
            <span className="text-[11px] font-semibold uppercase" style={{ letterSpacing: "0.06em", color: C.hitl }}>
              Draft, not sent
            </span>
          </div>
          <div className="text-[12px]" style={{ fontFamily: MONO }}>
            {[
              ["To", "Professor, ASEN 150"],
              ["Subject", "Lab 4 — J2 correction allowed?"],
            ].map(([k, v]) => (
              <div key={k} className="flex gap-3 px-4 py-2" style={{ borderTop: DASH }}>
                <span className="w-[56px]" style={{ color: C.label }}>
                  {k}
                </span>
                <span style={{ color: C.ink }}>{v}</span>
              </div>
            ))}
          </div>
          <div className="px-4 py-3 text-[13px] leading-[1.6]" style={{ borderTop: DASH, color: C.body }}>
            Hi Professor — for Lab 4, may we include the J2 oblateness correction, or should Earth be treated as a perfect sphere? Thanks, Alex (Section 002)
          </div>
          <div className="flex items-center gap-2 px-4 py-3" style={{ borderTop: DASH }}>
            <span className="flex items-center gap-2 text-[11.5px]" style={{ color: C.ink }}>
              <span className="flex h-4 w-4 items-center justify-center" style={{ background: C.hitl, color: "#fff", fontSize: 10 }}>
                ✓
              </span>
              Send with my name
            </span>
            <span className="ml-auto flex gap-2">
              <BtnSand>Edit</BtnSand>
              <button type="button" className="text-[12.5px] font-medium" style={{ background: C.hitl, color: "#fff", padding: "8px 14px", borderRadius: 4, border: `1px solid ${C.hitl}` }}>
                Send to professor →
              </button>
            </span>
          </div>
        </div>
        <div className="ml-10 text-[11px]" style={{ fontFamily: MONO, color: C.label }}>
          only sent with your permission, reply appears in this chat
        </div>
      </div>
    </Win>
  );
}

/* ═════════════════════════ EDGE CASE B · not in the course material ═════════════════════════ */

function CardEdgeNoSource() {
  const sources = ["Space 150 Textbook", "Lecture slides 01–14", "Labs 1–6 & rubrics"];
  return (
    <Win style={{ left: -1, right: 40, top: 56, bottom: -1 }} chrome>
      <div className="flex items-center gap-2.5 px-6 py-3.5">
        <span className="h-2 w-2 rounded-full" style={{ background: "#1E5670" }} />
        <div>
          <div className="text-[13px] font-semibold" style={{ color: "#1E5670" }}>
            Edge case
          </div>
          <div className="text-[11.5px]" style={{ color: C.muted }}>
            Outside the syllabus
          </div>
        </div>
        <span className="ml-auto text-[11px]" style={{ fontFamily: MONO, color: C.label }}>
          0 / 1,284 chunks matched
        </span>
      </div>
      <Rule />
      <div className="flex flex-col gap-4 px-6 py-5">
        <div className="flex justify-end">
          <div className="max-w-[420px] px-4 py-3 text-[13.5px] leading-[1.55]" style={{ background: C.sand, border: `1px solid ${C.hair}`, color: C.ink }}>
            How would a solar sail change a satellite’s orbital energy?
          </div>
        </div>
        <div className="flex items-start gap-3">
          <BotMark />
          <p className="m-0 pt-[3px] text-[14px] leading-[1.6]" style={{ color: C.ink }}>
            Your course material doesn’t cover solar sails, so I won’t give you an answer that sounds official but isn’t.
          </p>
        </div>
        {/* retrieval result */}
        <div className="ml-10 bg-white" style={{ border: "1px solid #C2DCE8" }}>
          <div className="px-4 py-2.5 text-[11px] font-semibold uppercase" style={{ letterSpacing: "0.06em", color: "#1E5670", background: "#E6F0F5" }}>
            Searched your course
          </div>
          {sources.map((src) => (
            <div key={src} className="flex items-center gap-3 px-4 py-2.5 text-[12.5px]" style={{ borderTop: DASH }}>
              <span style={{ color: "#1E5670", fontSize: 13, width: 12 }}>×</span>
              <span style={{ color: C.ink }}>{src}</span>
              <span className="ml-auto text-[11px]" style={{ fontFamily: MONO, color: C.label }}>
                no match
              </span>
            </div>
          ))}
          <div className="flex items-center gap-3 px-4 py-2.5 text-[12.5px]" style={{ borderTop: DASH, background: "#FFFDF9" }}>
            <Check />
            <span style={{ color: C.ink }}>Closest topic: Ch. 4.2, Orbital energy</span>
          </div>
        </div>
        <div className="ml-10 flex flex-col gap-2">
          {[
            ["Learn the closest course topic", true],
            ["Answer from general knowledge, marked unverified, not graded", false],
            ["Ask my professor", false],
          ].map(([t, primary]) => (
            <span
              key={t as string}
              className="px-3.5 py-2.5 text-[12.5px] font-medium"
              style={{ background: primary ? C.obsidian : "#F2EDE2", color: primary ? C.paper : "#27272A", border: `1px solid ${primary ? C.obsidian : "#DFD8C8"}`, borderRadius: 4 }}
            >
              {t} →
            </span>
          ))}
        </div>
      </div>
    </Win>
  );
}

/* ═════════════════════════ CARD 24 · normalized perceived lightness ═════════════════════════ */

function Card24() {
  const hues = [88, 64, 40, 18, 350, 305, 262, 232, 200, 168];
  const raw = ["#E8C547", "#E89A3C", "#D9622B", "#C8403A", "#B83A7A", "#7B4BC4", "#3D5BD9", "#2E86C9", "#2BA3A0", "#3DAA5C"];
  const tokens = [
    ["--surface-sand", "oklch(0.96 0.012 85)", "#F4F0E8", "bg"],
    ["--accent-gold-border", "oklch(0.72 0.09 88)", "oklch(0.72 0.09 88)", "AA 4.9:1"],
    ["--status-mastery-teal", "oklch(0.72 0.09 185)", "oklch(0.72 0.09 185)", "AA 5.2:1"],
  ];
  return (
    <div className="absolute flex flex-col" style={{ left: 100, right: -1, top: 80, bottom: -1, background: "#17181C", border: "1px solid #2A2C32" }}>
      <div className="flex items-start justify-between px-8 py-5" style={{ borderBottom: "1px dashed #2A2C32" }}>
        <div>
          <div className="text-[22px] font-semibold leading-tight" style={{ color: "#EDEAE3" }}>
            Accent scale
          </div>
          <div className="mt-1 text-[14px]" style={{ color: "#8E8A80" }}>
            Normalized perceived lightness
          </div>
        </div>
        <div className="flex flex-col items-end gap-0.5 text-[11px]" style={{ fontFamily: MONO, color: "#8E8A80" }}>
          <span style={{ color: "#EDEAE3" }}>OKLCH</span>
          <span>L = 0.72</span>
          <span>C = 0.09</span>
        </div>
      </div>
      <div className="px-8 pt-6">
        <div className="text-[15px] font-semibold" style={{ color: "#EDEAE3" }}>
          Raw hex
        </div>
        <div className="mt-0.5 text-[12.5px]" style={{ color: "#8E8A80" }}>
          Same saturation, uneven brightness
        </div>
        <div className="mt-2 grid grid-cols-10 gap-[3px]">
          {raw.map((h) => (
            <span key={h} className="h-[34px]" style={{ background: h }} />
          ))}
        </div>
        <div className="mt-6 text-[15px] font-semibold" style={{ color: "#EDEAE3" }}>
          Normalized
        </div>
        <div className="mt-0.5 text-[12.5px]" style={{ color: "#8E8A80" }}>
          Every accent carries equal visual weight
        </div>
        <div className="mt-2 grid grid-cols-10 gap-[3px]">
          {hues.map((h, i) => (
            <div key={h} className="flex flex-col gap-2">
              <span className="h-[64px]" style={{ background: `oklch(0.72 0.09 ${h})`, outline: i === 2 ? "1.5px solid #EDEAE3" : "none", outlineOffset: 3 }} />
              <span className="text-center text-[10px]" style={{ fontFamily: MONO, color: i === 2 ? "#EDEAE3" : "#6E6A62" }}>
                accent-{i + 1}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-6 grid flex-1 grid-cols-[1fr_1.1fr]" style={{ borderTop: "1px dashed #2A2C32" }}>
        <div className="px-8 py-5" style={{ borderRight: "1px dashed #2A2C32" }}>
          <div className="text-[10.5px] uppercase" style={{ fontFamily: MONO, letterSpacing: "0.06em", color: "#6E6A62" }}>
            accent-3 as container
          </div>
          <div className="mt-3 text-[12.5px] leading-[2.2]" style={{ fontFamily: MONO, color: "#DAD6CD" }}>
            v = sqrt(
            {["mu_earth", "r_orbit"].map((v, i) => (
              <span key={v} className="mx-1 px-1.5 py-[1px]" style={{ background: `oklch(0.32 0.05 ${i ? 232 : 40})`, color: `oklch(0.85 0.08 ${i ? 232 : 40})`, border: `1px solid oklch(0.45 0.07 ${i ? 232 : 40})` }}>
                {`{{${v}}}`}
              </span>
            ))}
            )
          </div>
          <div className="mt-3 flex h-[6px] gap-[3px]">
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} className="flex-1" style={{ background: i < 3 ? "oklch(0.72 0.09 40)" : "#2A2C32" }} />
            ))}
          </div>
        </div>
        <div className="px-8 py-5">
          <div className="text-[10.5px] uppercase" style={{ fontFamily: MONO, letterSpacing: "0.06em", color: "#6E6A62" }}>
            Semantic tokens
          </div>
          {tokens.map(([name, val, sw, ratio]) => (
            <div key={name} className="mt-2.5 flex items-center gap-3 text-[11.5px]" style={{ fontFamily: MONO }}>
              <span className="h-4 w-4 shrink-0" style={{ background: sw, border: "1px solid #3A3B40" }} />
              <span style={{ color: "#EDEAE3" }}>{name}</span>
              <span className="ml-auto" style={{ color: "#8E8A80" }}>
                {val}
              </span>
              <span className="w-[62px] text-right" style={{ color: "oklch(0.72 0.09 185)" }}>
                {ratio}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ═════════════════════════ CARD 25 · onboarding website hero ═════════════════════════ */

function HeroArt() {
  return (
    <svg viewBox="0 0 520 420" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#141518" />
          <stop offset="0.55" stopColor="#1C3A44" />
          <stop offset="1" stopColor="#5E9A93" />
        </linearGradient>
        <radialGradient id="sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#F3E3B5" />
          <stop offset="1" stopColor="#CFB87C" />
        </radialGradient>
      </defs>
      <rect width="520" height="420" fill="url(#sky)" />
      {Array.from({ length: 40 }).map((_, i) => (
        <circle key={i} cx={(i * 137) % 520} cy={(i * 53) % 200} r={i % 5 ? 0.8 : 1.4} fill="#EDEAE3" opacity={0.25 + (i % 4) * 0.12} />
      ))}
      {[120, 170, 220].map((r, i) => (
        <ellipse key={r} cx="300" cy="170" rx={r} ry={r * 0.34} fill="none" stroke="#CFB87C" strokeOpacity={0.35 - i * 0.08} transform="rotate(-12 300 170)" />
      ))}
      <circle cx="300" cy="170" r="34" fill="url(#sun)" />
      <circle cx="410" cy="132" r="5" fill="#EDEAE3" />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M -10 ${320 + i * 22} C 120 ${300 + i * 22}, 220 ${345 + i * 22}, 330 ${322 + i * 22} S 470 ${300 + i * 22}, 540 ${318 + i * 22}`} fill="none" stroke="#EDEAE3" strokeOpacity={0.12 + i * 0.05} />
      ))}
    </svg>
  );
}

function Card25() {
  const modules = [
    ["01", "Orbital Mechanics", "Vis-Viva, Hohmann, phasing"],
    ["02", "Python for Aerospace", "NumPy, plotting, sims"],
    ["03", "Labs & Rubrics", "Lab 1–6, graded criteria"],
    ["04", "Exam Prep", "Midterm 2, past problems"],
  ];
  return (
    <div className="absolute flex flex-col" style={{ left: 70, right: 70, top: 46, bottom: -1, background: C.paper, border: "1px solid rgba(13,14,18,0.10)", boxShadow: "0 32px 64px -16px rgba(13,14,18,0.16)" }}>
      {/* browser chrome */}
      <div className="flex items-center gap-3 px-4 py-2.5" style={{ background: "#EFEBE3", borderBottom: DASH }}>
        <Lights />
        <span className="mx-auto px-4 py-1 text-[11px]" style={{ fontFamily: MONO, color: C.muted, background: "#FAF8F5", border: `1px solid ${C.hair}` }}>
          space150-tutor.colorado.edu
        </span>
      </div>
      {/* nav */}
      <div className="flex items-center gap-8 px-10 py-4" style={{ borderBottom: DASH }}>
        <span className="flex items-center gap-2 text-[13px] font-semibold" style={{ color: C.ink }}>
          <span className="flex h-6 w-6 items-center justify-center text-[9px]" style={{ background: C.obsidian, color: C.gold, fontFamily: MONO }}>
            150
          </span>
          Space 150 AI Tutor
        </span>
        {["Modules", "How it works", "Rubrics", "For instructors"].map((t) => (
          <span key={t} className="text-[12.5px]" style={{ color: C.muted }}>
            {t}
          </span>
        ))}
        <span className="ml-auto">
          <BtnPrimary>Sign in with CU Boulder</BtnPrimary>
        </span>
      </div>
      {/* hero */}
      <div className="grid grid-cols-[1fr_520px]">
        <div className="flex flex-col justify-center px-10 py-10">
          <div className="text-[11px] tracking-widest" style={{ fontFamily: MONO, color: CHIP.gold.fg }}>
            CU BOULDER, ASEN 150, FREE FOR STUDENTS
          </div>
          <div className="mt-4 text-[38px] font-semibold leading-[1.1] tracking-[-0.03em]" style={{ color: C.obsidian }}>
            Your Space 150 AI Tutor—grounded in your textbook, labs, and grading rubrics.
          </div>
          <p className="m-0 mt-4 max-w-[460px] text-[14.5px] leading-[1.6]" style={{ color: C.body }}>
            Not a generic chatbot. Every answer cites the course, checks your units, and walks you Easy → Hard until it clicks.
          </p>
          <div className="mt-6 flex gap-2">
            <BtnPrimary>Start a guided session →</BtnPrimary>
            <BtnSand>See how grading works</BtnSand>
          </div>
        </div>
        <div className="relative h-[420px] overflow-hidden">
          <HeroArt />
          {/* modular answer preview */}
          <div className="absolute bottom-6 left-6 right-10 bg-[#FAF8F5] p-4" style={{ border: "1px solid rgba(13,14,18,0.12)", boxShadow: "0 18px 36px -12px rgba(0,0,0,0.4)" }}>
            <div className="flex items-center gap-2 text-[11px]" style={{ color: C.muted }}>
              <Dot /> ASEN 150, Orbital Mechanics
              <span className="ml-auto">
                <Pill>Ch. 4: Vis-Viva</Pill>
              </span>
            </div>
            <div className="mt-3 text-[12.5px]" style={{ fontFamily: MONO, color: C.ink, lineHeight: 1.9 }}>
              v = sqrt(<VarChip name="mu_earth" tone="gold" /> * (2/<VarChip name="r_orbit" tone="blue" /> − 1/a))
            </div>
            <div className="mt-2 flex gap-1.5">
              <Tag tone="teal">
                <Check color={CHIP.teal.fg} /> Textbook Ch. 4.2
              </Tag>
              <Tag tone="teal">
                <Check color={CHIP.teal.fg} /> units OK
              </Tag>
            </div>
          </div>
        </div>
      </div>
      {/* quick-start modules */}
      <div className="grid grid-cols-4" style={{ borderTop: DASH }}>
        {modules.map(([n, t, d], i) => (
          <div key={n} className="px-8 py-6" style={{ borderLeft: i ? DASH : "none" }}>
            <span className="text-[11px]" style={{ fontFamily: MONO, color: C.label }}>
              {n}
            </span>
            <div className="mt-2 text-[14px] font-semibold" style={{ color: C.ink }}>
              {t}
            </div>
            <div className="mt-1 text-[12px]" style={{ color: C.muted }}>
              {d}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ═════════════════════════ CARD 26 · iMac onboarding mockup ═════════════════════════ */

const HERO_PRODUCT = "Space 150 Tutor"; // fills "Learn faster with ______"

function DesertScene() {
  return (
    <svg viewBox="0 0 1000 560" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="dsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F4EEE2" />
          <stop offset="1" stopColor="#EBDDC4" />
        </linearGradient>
        <linearGradient id="dune1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E2CFA8" />
          <stop offset="1" stopColor="#D7BF90" />
        </linearGradient>
        <linearGradient id="dune2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#D4B887" />
          <stop offset="1" stopColor="#C9A874" />
        </linearGradient>
        <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8FC4BD" />
          <stop offset="1" stopColor="#2B7A78" />
        </linearGradient>
      </defs>
      <rect width="1000" height="560" fill="url(#dsky)" />
      <circle cx="780" cy="120" r="46" fill="#CFB87C" opacity="0.55" />
      <path d="M0 350 C 180 300, 330 320, 500 345 S 820 300, 1000 330 V560 H0Z" fill="url(#dune1)" />
      <path d="M0 420 C 220 380, 420 440, 640 410 S 900 380, 1000 400 V560 H0Z" fill="url(#dune2)" />
      {/* oasis */}
      <ellipse cx="700" cy="440" rx="120" ry="16" fill="url(#water)" />
      <ellipse cx="700" cy="436" rx="80" ry="5" fill="#E5F2F0" opacity="0.5" />
      <path d="M590 440 q 30 -14 60 -6 M760 432 q 30 -8 60 4" stroke="#1D5E58" strokeWidth="2" fill="none" opacity="0.5" />
      {/* small cactus */}
      <g transform="translate(250 360)" fill="#1D5E58">
        <rect x="-7" y="0" width="14" height="70" rx="7" />
        <path d="M -7 34 h -10 a 6 6 0 0 1 -6 -6 v -16 a 5 5 0 0 1 10 0 v 12 h 6z" />
        <path d="M 7 24 h 10 a 6 6 0 0 0 6 -6 v -14 a 5 5 0 0 0 -10 0 v 10 h -6z" />
      </g>
      <ellipse cx="250" cy="432" rx="26" ry="4" fill="#141518" opacity="0.12" />
    </svg>
  );
}

function LandingPage() {
  return (
    <div className="absolute inset-0">
      <DesertScene />
      <div className="absolute left-0 right-0 top-0 flex items-center px-8 py-4">
        <span className="flex items-center gap-2 text-[13px] font-semibold" style={{ color: C.ink }}>
          <span className="flex h-6 w-6 items-center justify-center text-[9px]" style={{ background: C.obsidian, color: C.gold, fontFamily: MONO }}>
            150
          </span>
          {HERO_PRODUCT}
        </span>
        <span className="ml-auto flex items-center gap-4 text-[12px]">
          <span style={{ color: C.ink }}>Log in</span>
          <span className="px-3 py-1.5 font-medium" style={{ border: `1px solid ${C.obsidian}`, color: C.ink, borderRadius: 5 }}>
            Sign up
          </span>
        </span>
      </div>
      <div className="absolute left-0 right-0 top-[96px] flex flex-col items-center text-center">
        <div className="text-[46px] font-semibold leading-[1.05] tracking-[-0.035em]" style={{ color: C.obsidian }}>
          Learn faster with
          <br />
          {HERO_PRODUCT}
        </div>
        <div className="mt-3 text-[14px]" style={{ color: C.body }}>
          An oasis of calm, course-grounded help in a desert of generic answers.
        </div>
        <span className="mt-5 px-5 py-2.5 text-[13px] font-medium" style={{ background: C.obsidian, color: C.paper, borderRadius: 4 }}>
          Download the tutor →
        </span>
        <div className="mt-4 text-[10.5px] tracking-widest" style={{ fontFamily: MONO, color: C.label }}>
          TRUSTED BY CU BOULDER ASEN, SPONSORED BY TACC
        </div>
      </div>
    </div>
  );
}

/** Landing page composited onto the screen of a real desk photo (screen measured at x 232–817, y 137–466 of 1024²). */
function Card26() {
  const k = 1440 / 1024; // photo scale in the 1440-wide canvas
  const shift = 60; // crop from the top of the square photo
  const scr = { x: 232 * k, y: 137 * k - shift, w: 586 * k, h: 330 * k };
  const pageW = 876; // LandingPage design width
  return (
    <>
      <img src={deskPhoto} alt="" className="absolute left-0" style={{ top: -shift, width: 1440, height: 1440 }} />
      <div className="absolute overflow-hidden" style={{ left: scr.x, top: scr.y, width: scr.w, height: scr.h }}>
        <div className="absolute left-0 top-0" style={{ width: pageW, height: (pageW * scr.h) / scr.w, transform: `scale(${scr.w / pageW})`, transformOrigin: "0 0" }}>
          <LandingPage />
        </div>
        {/* screen glass: faint sheen + edge falloff so the page sits in the photo */}
        <div className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(115deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0) 35%), radial-gradient(120% 120% at 50% 40%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.08) 100%)" }} />
      </div>
    </>
  );
}

/* ───────────────────────── placeholders 26 ───────────────────────── */

const SLOTS: { n: number; kind: Backdrop; id?: string }[] = [
];

function Placeholder({ n, kind }: { n: number; kind: Backdrop }) {
  const dark = BACKDROPS[kind].dark;
  return (
    <div className="absolute flex flex-col items-center justify-center gap-2 border border-dashed" style={{ left: 420, top: 300, width: 600, height: 300, borderColor: dark ? "rgba(250,248,245,0.16)" : "rgba(20,21,24,0.14)", color: dark ? "#8E8A80" : C.label }}>
      <span className="text-[13px] uppercase tracking-[0.08em]" style={{ fontFamily: MONO }}>
        Card{String(n).padStart(2, "0")}
      </span>
      <span className="text-[13px]">Reserved for a later batch</span>
    </div>
  );
}

/* ───────────────────────── page ───────────────────────── */

export const SECTIONS = [
  { id: "s01", n: "01", t: "Core Learning & RAG" },
  { id: "s02", n: "02", t: "Mastery & Telemetry" },
  { id: "s03", n: "03", t: "Brand & Color System" },
  { id: "s04", n: "04", t: "Tutor & Code Craft" },
  { id: "s05", n: "05", t: "Onboarding Website" },
];

export const PILLARS = [
  { t: "Pedagogical State & Scaffolding", d: "Replacing walls of text and dead-end “I don’t know” replies with chunked response blocks, starter prompt helpers, and non-destructive single-turn undo." },
  { t: "Curriculum-Grounded Verification", d: "Anchoring every response via textbook/syllabus RAG, multimodal diagram/LaTeX parsing, and end-of-session scoring rubrics." },
  { t: "Perceptual Color & Dual-Theme Craft", d: "Harmonizing CU Boulder Gold (#CFB87C) and Obsidian with warm coastal sand and OKLCH-normalized semantic tokens." },
];

/* The image flow alone: every card, in order. The page around it (sticky text
   column, dark background) lives in AiCoding.jsx and uses the site's tokens.
   Inter / JetBrains Mono are kept for the card interfaces only. */
export function Space150Flow() {
  return (
    <div style={{ color: C.obsidian, fontFamily: SANS }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
@keyframes s150blink{0%,49%{opacity:1}50%,100%{opacity:0}}`}</style>
        <div className="grid grid-cols-1 content-start gap-2 md:grid-cols-2">
          <Frame id="s01" size="full" kind="sand" image={pic(1)}>
            <Card01 />
          </Frame>
          <Frame size="half" kind="sand" image={pic(2)}>
            <Card02 />
          </Frame>
          <Frame size="half" kind="sand" image={pic(3)}>
            <Card03 />
          </Frame>
          <Frame size="full" kind="sand" image={pic(4)}>
            <Card04 />
          </Frame>
          <Frame id="s02" size="half" kind="amber-win" image={pic(5)}>
            <Card05 />
          </Frame>
          <Frame size="half" kind="amber-win" image={pic(6)}>
            <Card07 />
          </Frame>
          <Card06 />
          <Frame size="full" kind="amber-win" image={pic(7)}>
            <Card08 />
          </Frame>
          <Frame id="s03" size="half" kind="sand" image={pic(8)}>
            <Card09 />
          </Frame>
          <Frame size="half" kind="sand" image={pic(9)}>
            <Card10 />
          </Frame>
          <Frame size="full" kind="obsidian" image={undefined}>
            <Card24 />
          </Frame>
          <Frame size="half" kind="sand" image={pic(10)}>
            <Card11 />
          </Frame>
          <Frame size="half" kind="obsidian" image={pic(11)}>
            <Card12 />
          </Frame>
          <Frame id="s04" size="full" kind="ocean-warn" image={picFor("A")}>
            <Card13 />
          </Frame>
          <Frame size="half" kind="amber-win" image={pic(13)}>
            <Card14 />
          </Frame>
          <Frame size="half" kind="sand" image={pic(14)}>
            <Card15 />
          </Frame>
          <Frame size="full" kind="sand" image={pic(15)}>
            <Card16 />
          </Frame>
          <Frame size="half" kind="sand" image={pic(16)}>
            <Card17 />
          </Frame>
          <Frame size="half" kind="ocean-warn" image={pic(17)}>
            <Card18 />
          </Frame>
          <Frame size="half" kind="sand" image={pic(18)}>
            <Card19 />
          </Frame>
          <Frame size="half" kind="amber-win" image={pic(19)}>
            <Card20 />
          </Frame>
          <Frame size="full" kind="sand" image={pic(20)}>
            <Card21 />
          </Frame>
          <Frame size="half" kind="sand" image={pic(21)}>
            <CodeAnswer mode="light" />
          </Frame>
          <Frame size="half" kind="sand" image={pic(22)}>
            <CardEdgeProfessor />
          </Frame>
          <Frame size="half" kind="ocean-warn" image={pic(23)}>
            <CardEdgeNoSource />
          </Frame>
          <Frame size="half" kind="obsidian" image={pic(24)}>
            <CodeAnswer mode="dark" />
          </Frame>
          <Frame id="s05" size="full" kind="sand" image={pic(26)}>
            <Card25 />
          </Frame>
          <Frame size="full" kind="sand" image={pic(27)}>
            <Card26 />
          </Frame>
          {SLOTS.map((s) => (
            <Frame key={s.n} id={s.id} size="full" kind={s.kind} image={pic(28)}>
              <Placeholder n={s.n} kind={s.kind} />
            </Frame>
          ))}
        </div>
    </div>
  );
}

/* Shared with the StraboSpot case study. */
export { C, MONO, SANS, DASH, CHIP, Frame, Win, Micro, Pill, Dot, Tag, BtnPrimary, BtnSand, Check, Rule };
export type { Tone };
