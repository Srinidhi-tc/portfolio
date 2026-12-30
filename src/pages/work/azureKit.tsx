/* Azure cards: shared stage, camera, pointer and time helpers.
   Every card is a pure function of time t (seconds), so a loop closes exactly, the scrubber
   can show any frame, and reduced motion is simply a paused frame.
   World space is 1200 x 800. The camera looks at a world point (x, y) at zoom s. */
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

export const SANS = "'Segoe UI Variable Text', 'Segoe UI Variable', 'Segoe UI', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif";
export const MONO = "'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, monospace";
/** White and blue. Blue is structure and action; the other hues only ever mean a status.
    Status colours are darkened from the Fluent brights so marks and text pass on white. */
export const C = {
  stage: "#EAF2FC", rule: "#CBDDF3", bg: "#FFFFFF", panel: "#F5F9FE", sunk: "#EBF3FC",
  line: "#D8E5F4", line2: "#B4CDEA", text: "#0B2341", dim: "#48607D", faint: "#52677F",
  blue: "#0F6CBD", deep: "#0C4F8D", sky: "#5CA3E6", pale: "#CFE4FA",
  ok: "#0A7F58", okText: "#0A6B4B", okBg: "#E3F6EE", amber: "#C26A00", amberText: "#8A4B00", amberBg: "#FEF3DF",
  red: "#C4183C", redText: "#A8163F", redBg: "#FCE9ED", none: "#6B7280",
};

/** The accent, about a tenth of a frame. Each gradient stays inside one hue and only shifts a little
    from deep to light: red means trouble, amber a warning, blue healthy or action, green done.
    Every stop under text carries white at 4.5:1. */
export const G = {
  heat: "linear-gradient(120deg, #A81236 0%, #C4183C 55%, #D42A4C 100%)",
  cool: "linear-gradient(120deg, #0C5AA6 0%, #0F6CBD 55%, #1777CB 100%)",
  grow: "linear-gradient(120deg, #0A6B4B 0%, #0A7F58 100%)",
  warm: "linear-gradient(90deg, #E39A3B 0%, #C26A00 100%)",
};
/** The blue tone as a function, for crowds that share one gradient. */
const SPEC = ["#0C5AA6", "#0F6CBD", "#3A8FDD"];
export const spec = (p: number) => { const q = clamp(p) * (SPEC.length - 1), i = Math.min(SPEC.length - 2, Math.floor(q)); return tint(SPEC[i], SPEC[i + 1], q - i); };

/* ---------- time ---------- */
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
export const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
type Ease = (p: number) => number;
const bezier = (x1: number, y1: number, x2: number, y2: number): Ease => {
  const f = (a: number, b: number, u: number) => 3 * a * u * (1 - u) ** 2 + 3 * b * u * u * (1 - u) + u ** 3;
  return (p) => {
    if (p <= 0) return 0;
    if (p >= 1) return 1;
    let lo = 0, hi = 1;
    for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (f(x1, x2, m) < p) lo = m; else hi = m; }
    return f(y1, y2, (lo + hi) / 2);
  };
};
/** The camera curve from the brief. */
export const OUT = bezier(0.22, 1, 0.36, 1);
/** Pointer and bodies that must leave and arrive at rest. */
export const GLIDE = bezier(0.55, 0, 0.2, 1);
export const ease = (t: number, a: number, b: number, e: Ease = GLIDE) => e(seg(t, a, b));
/** Damped spring from 0 to 1, dt seconds after release. */
export const spring = (dt: number, hz = 2.1, z = 0.62) => {
  if (dt <= 0) return 0;
  const w = 2 * Math.PI * hz, wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * dt) * (Math.cos(wd * dt) + ((z * w) / wd) * Math.sin(wd * dt));
};
/** Springs on at a, settles off at b. */
export const on = (t: number, a: number, b = Infinity, hz = 2.1, z = 0.62) => spring(t - a, hz, z) - spring(t - b, hz, 1 - 1e-6);
/** Pressed scale around each click. */
export const press = (t: number, at: number[], depth = 0.04) => {
  let s = 1;
  for (const c of at) s -= depth * (t < c ? seg(t, c - 0.09, c) : 1 - spring(t - c, 3.2, 0.5));
  return s;
};
/** Value that moves through [start, end, value] steps. */
export const steps = (t: number, v0: number, list: [number, number, number][], e: Ease = GLIDE) => {
  let v = v0;
  for (const [a, b, to] of list) { if (t < a) break; v = mix(v, to, ease(t, a, b, e)); }
  return v;
};
export const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const rgb = (h: string) => (h[0] === "#" ? [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) : h.match(/\d+/g)!.map(Number));
export const tint = (a: string, b: string, p: number) => { const A = rgb(a), B = rgb(b), q = clamp(p); return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], q))).join(",")})`; };

/* ---------- parts ---------- */
type Box = { x?: number; y?: number; w?: number; h?: number; style?: React.CSSProperties; children?: React.ReactNode };
export const At = ({ x = 0, y = 0, w, h, style, children }: Box) => <div style={{ position: "absolute", left: x, top: y, width: w, height: h, ...style }}>{children}</div>;

/** Gradient behind a panel's content. The panel must be a stacking context (transform or isolation). */
export const Fill = ({ g = G.heat, p = 1 }: { g?: string; p?: number }) => <i style={{ position: "absolute", inset: 0, zIndex: -1, borderRadius: "inherit", background: g, opacity: clamp(p) }} />;

export const PANEL: React.CSSProperties = { background: C.bg, border: `1px solid ${C.line}`, borderRadius: 12, boxShadow: "0 1px 2px rgba(12,79,141,0.06)" };
export const LIFT = "0 1px 2px rgba(12,79,141,0.10), 0 10px 24px -10px rgba(12,79,141,0.28)";

/** The app window: 1080 x 688 at (60, 56), title bar 52 tall. */
export const Win = ({ title, note, right, bg = C.bg }: { title: string; note?: string; right?: React.ReactNode; bg?: string }) => (
  <At x={60} y={56} w={1080} h={688} style={{ background: bg, borderRadius: 12, boxShadow: `0 24px 48px -12px rgba(12,79,141,0.28), 0 6px 14px -6px rgba(12,79,141,0.16), 0 0 0 1px ${C.line2}` }}>
    <div style={{ height: 52, padding: "0 20px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: `1px solid ${C.line}`, fontSize: 16, fontWeight: 600 }}>
      <div style={{ display: "flex", gap: 10, alignItems: "center" }}><i style={{ width: 10, height: 10, borderRadius: 3, background: C.blue }} />{title}{note ? <span style={{ color: C.faint, fontWeight: 400 }}>{note}</span> : null}</div>
      <div style={{ display: "flex", gap: 10, alignItems: "center", fontWeight: 400, fontSize: 15, color: C.dim }}>{right}</div>
    </div>
  </At>
);

/** Status always has a shape as well as a colour. */
export type State = "ok" | "warn" | "bad" | "none";
export const tone = (s: State) => ({ ok: C.ok, warn: C.amber, bad: C.red, none: C.none })[s];
export const toneText = (s: State) => ({ ok: C.okText, warn: C.amberText, bad: C.redText, none: "#555D6B" })[s];
export const Mark = ({ s, size = 16, inv }: { s: State; size?: number; inv?: boolean }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" style={{ flex: "none", display: "block" }}>
    {s === "ok" ? <><circle cx="8" cy="8" r="7" fill={C.ok} /><path d="M4.8 8.2l2.2 2.2 4.2-4.6" stroke="#fff" strokeWidth="1.8" fill="none" /></>
      : s === "warn" ? <><path d="M8 1.2l7.2 13H.8z" fill={C.amber} /><path d="M8 6v4M8 11.4v1.6" stroke="#fff" strokeWidth="1.7" /></>
      : s === "bad" ? <><path d="M5 1h6l4 4v6l-4 4H5l-4-4V5z" fill={inv ? "#fff" : C.red} /><path d="M8 4v5M8 10.6v1.8" stroke={inv ? "#A8163F" : "#fff"} strokeWidth="1.9" /></>
      : <><circle cx="8" cy="8" r="6.6" fill="#fff" stroke={C.none} strokeWidth="1.6" strokeDasharray="2.6 2" /><path d="M5 8h6" stroke={C.none} strokeWidth="1.8" /></>}
  </svg>
);

/** The radial signal count from the shipped work: healthy signals out of the total. */
export const Ring = ({ n, of = 4, size = 44, off = C.red }: { n: number; of?: number; size?: number; off?: string }) => {
  const r = size / 2 - 3, len = 2 * Math.PI * r, w = size > 80 ? 7 : 3.5, gap = size > 80 ? 9 : 4;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ flex: "none", display: "block", overflow: "visible" }}>
      {Array.from({ length: of }, (_, i) => <circle key={i} cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={w} stroke={i < Math.round(n) ? C.blue : off} strokeDasharray={`${len / of - gap} ${len - len / of + gap}`} transform={`rotate(${-90 + (360 / of) * i + 4} ${size / 2} ${size / 2})`} />)}
      <text x="50%" y="50%" dy="0.36em" textAnchor="middle" fill={C.text} style={{ font: `600 ${size * 0.28}px ${MONO}` }}>{Math.round(n)}/{of}</text>
    </svg>
  );
};

/** One entity. Every graph in the set uses this. */
export const Node = ({ x, y, w, h = 72, name, sub, s, o = 1, scale = 1, glow = 0, fill = 0, right, children }: { x: number; y: number; w: number; h?: number; name: string; sub?: React.ReactNode; s: State; o?: number; scale?: number; glow?: number; fill?: number; right?: React.ReactNode; children?: React.ReactNode }) => (
  <At x={x} y={y} w={w} h={h} style={{ background: C.bg, borderRadius: 11, border: `1.5px ${s === "none" ? "dashed" : "solid"} ${s === "ok" ? C.line2 : tint(tone(s), "#B0153A", fill)}`, color: tint(C.text, "#FFFFFF", fill), boxShadow: `${s === "none" ? "0 0 0 0 transparent" : LIFT}, 0 0 0 ${6 * glow}px ${s === "bad" ? "rgba(196,24,60,0.16)" : "rgba(194,106,0,0.15)"}`, opacity: clamp(o), transform: `scale(${scale})`, padding: "13px 14px", overflow: "hidden", whiteSpace: "nowrap" }}>
    {fill > 0 ? <Fill p={fill} /> : null}
    <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}><span style={{ fontSize: 16, fontWeight: 600 }}>{name}</span>{right}</div>
    {sub ? <div style={{ display: "flex", gap: 6, alignItems: "center", marginTop: 5, fontSize: 14, color: tint(toneText(s), "#FFFFFF", fill) }}><Mark s={s} size={14} inv={fill > 0.5} />{sub}</div> : null}
    {children}
  </At>
);

/** Curved link between two points, with dashes that travel along it. phase must complete whole 12-unit steps per loop. */
export const wire = (ax: number, ay: number, bx: number, by: number, v = false) => (v ? `M${ax} ${ay}C${ax} ${(ay + by) / 2} ${bx} ${(ay + by) / 2} ${bx} ${by}` : `M${ax} ${ay}C${(ax + bx) / 2} ${ay} ${(ax + bx) / 2} ${by} ${bx} ${by}`);
export const Wire = ({ d, color = C.sky, phase, o = 1, width = 1.5, draw = 1 }: { d: string; color?: string; phase?: number; o?: number; width?: number; draw?: number }) => (
  <g opacity={clamp(o)} fill="none" strokeLinecap="round">
    <path d={d} stroke={color} strokeWidth={width} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - clamp(draw)} opacity={phase === undefined ? 1 : 0.35} />
    {phase !== undefined && draw > 0.98 ? <path d={d} stroke={color} strokeWidth={width + 1.5} strokeDasharray="3 9" strokeDashoffset={phase} /> : null}
  </g>
);
export const Svg = ({ children, o = 1 }: { children: React.ReactNode; o?: number }) => <svg width="1200" height="800" style={{ position: "absolute", left: 0, top: 0, opacity: o, overflow: "visible" }}>{children}</svg>;
export const Dots = ({ x, y, w, h, r = 0 }: { x: number; y: number; w: number; h: number; r?: number }) => <At x={x} y={y} w={w} h={h} style={{ borderRadius: r, backgroundColor: C.panel, backgroundImage: `radial-gradient(${C.line2} 1px, transparent 1px)`, backgroundSize: "24px 24px" }} />;
export const M = ({ size = 15, w = 500, color, children }: { size?: number; w?: number; color?: string; children: React.ReactNode }) => <span style={{ fontFamily: MONO, fontSize: size, fontWeight: w, color, letterSpacing: "-0.01em" }}>{children}</span>;
/** The confirmation that closes a story. */
export const Badge = ({ x, y, p, children, bg = G.cool }: { x: number; y: number; p: number; children: React.ReactNode; bg?: string }) => (
  <At x={x} y={y} h={46} style={{ borderRadius: 23, padding: "0 20px 0 15px", display: "flex", gap: 9, alignItems: "center", background: bg, color: "#fff", fontSize: 16, fontWeight: 600, whiteSpace: "nowrap", opacity: clamp(p * 1.6), transform: `translateY(${10 * (1 - p)}px) scale(${mix(0.86, 1, p)})`, transformOrigin: "0 50%", boxShadow: LIFT }}>
    <svg width="17" height="17" viewBox="0 0 16 16"><path d="M3 8.4l3.4 3.4L13.2 4.6" stroke="#fff" strokeWidth="2.2" fill="none" /></svg>{children}
  </At>
);

export const Switch = ({ p }: { p: number }) => (
  <div style={{ width: 40, height: 24, borderRadius: 12, flex: "none", background: tint("#7F93AB", C.blue, p), position: "relative" }}>
    <div style={{ position: "absolute", top: 3, left: 3 + 16 * p, width: 18, height: 18, borderRadius: 9, background: "#fff", boxShadow: "0 1px 2px rgba(0,0,0,0.3)" }} />
  </div>
);
export const Btn = ({ x, y, w, h = 44, bg = C.blue, color = "#fff", s = 1, o = 1, children }: Box & { bg?: string; color?: string; s?: number; o?: number }) => (
  <At x={x} y={y} w={w} h={h} style={{ background: bg, color, borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 15.5, fontWeight: 600, whiteSpace: "nowrap", opacity: clamp(o), transform: `scale(${s})`, boxShadow: `inset 0 1px 0 rgba(255,255,255,0.25), ${LIFT}` }}>{children}</At>
);
export const Slider = ({ x, y, w, p, grab = 0, active = 0 }: { x: number; y: number; w: number; p: number; grab?: number; active?: number }) => (
  <>
    <At x={x} y={y - 3} w={w} h={6} style={{ borderRadius: 3, background: C.pale }} />
    <At x={x} y={y - 3} w={w * p} h={6} style={{ borderRadius: 3, background: G.cool, isolation: "isolate" }}><i style={{ position: "absolute", inset: 0, borderRadius: 3, background: G.heat, opacity: clamp(active) }} /></At>
    <At x={x + w * p - 14} y={y - 14} w={28} h={28} style={{ borderRadius: 14, background: "#fff", border: `2px solid ${tint(C.blue, C.red, active)}`, transform: `scale(${1 + 0.14 * grab})`, boxShadow: `0 2px 6px rgba(12,79,141,0.3), 0 0 0 ${8 * clamp(grab)}px ${active > 0.5 ? "rgba(196,24,60,0.18)" : "rgba(15,108,189,0.18)"}` }} />
  </>
);
/** Segmented control: pos is the (fractional) selected index. */
export const Tabs = ({ x, y, w, items, pos, s = 1 }: { x: number; y: number; w: number; items: string[]; pos: number; s?: number }) => (
  <At x={x} y={y} w={w * items.length + 8} h={48} style={{ borderRadius: 12, background: C.sunk, border: `1px solid ${C.line}`, transform: `scale(${s})` }}>
    <div style={{ position: "absolute", left: 3 + w * pos, top: 3, width: w, height: 40, borderRadius: 9, background: C.blue, boxShadow: LIFT }} />
    {items.map((l, i) => <div key={l} style={{ position: "absolute", left: 3 + i * w, top: 3, width: w, textAlign: "center", fontSize: 15.5, lineHeight: "40px", fontWeight: 600, whiteSpace: "nowrap", color: tint(C.dim, "#FFFFFF", 1 - Math.abs(pos - i) * 2) }}>{l}</div>)}
  </At>
);

/** Rolling digits. Each place only turns while the place below it wraps, like a real meter. */
export function Odometer({ value, size, places = 3, decimals = 2, prefix = "$", color = C.text }: { value: number; size: number; places?: number; decimals?: number; prefix?: string; color?: string }) {
  const unitsV = value * 10 ** decimals, lh = size * 1.12, cw = size * 0.6;
  const digit = (k: number) => {
    const raw = unitsV / 10 ** k, whole = Math.floor(raw + 1e-6);
    const low = k === 0 ? raw - whole : clamp((raw - whole - (1 - 1 / 10 ** Math.min(k, 2))) * 10 ** Math.min(k, 2));
    return { pos: (whole % 10) + low, shown: k <= decimals ? 1 : clamp((raw - 0.9) * 10) };
  };
  const cells: React.ReactNode[] = [];
  for (let k = places + decimals - 1; k >= 0; k--) {
    const { pos, shown } = digit(k);
    cells.push(
      <span key={k} style={{ display: "inline-block", width: cw * shown, height: lh, overflow: "hidden", opacity: shown, position: "relative", verticalAlign: "top" }}>
        <span style={{ position: "absolute", left: 0, top: 0, transform: `translateY(${-pos * lh}px)` }}>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d, i) => <span key={i} style={{ display: "block", height: lh, lineHeight: `${lh}px`, width: cw }}>{d}</span>)}
        </span>
      </span>
    );
    if (k === decimals && decimals) cells.push(<span key="dot" style={{ display: "inline-block", height: lh, lineHeight: `${lh}px`, verticalAlign: "top" }}>.</span>);
  }
  return <span style={{ display: "inline-block", height: lh, lineHeight: `${lh}px`, font: `600 ${size}px/${lh}px ${MONO}`, letterSpacing: 0, color, whiteSpace: "nowrap" }}><span style={{ verticalAlign: "top" }}>{prefix}</span>{cells}</span>;
}

/* ---------- stage ---------- */
/** [start, end, x, y, zoom] */
export type Shot = [number, number, number, number, number];
/** [start, end, x, y, bend] */
export type Move = [number, number, number, number, number?];
export type Pointer = { from: [number, number]; moves: Move[]; clicks?: number[]; hold?: [number, number][] };

const camera = (t: number, shots: Shot[]) => {
  let [, , x, y, s] = shots[0];
  for (const [a, b, X, Y, S] of shots.slice(1)) { if (t < a) break; const p = ease(t, a, b, OUT); x = mix(x, X, p); y = mix(y, Y, p); s = mix(s, S, p); }
  return { x, y, s };
};
const pointerAt = (t: number, { from, moves }: Pointer) => {
  let [x, y] = from;
  for (const [a, b, X, Y, bend = 0.12] of moves) {
    if (t < a) break;
    const p = ease(t, a, b), arc = Math.sin(Math.PI * p) * bend, dx = X - x, dy = Y - y;
    x = x + dx * p + dy * arc; y = y + dy * p - dx * arc;
  }
  return { x, y };
};

export type StageProps = {
  id: string; n: string; title: string; label: string;
  /** Loop length in story seconds, and story seconds per real second. */
  dur: number; rate?: number;
  /** Frame shown before play and under reduced motion. */
  poster: number;
  shots: Shot[]; shotsM: Shot[]; pointer?: Pointer;
  children: (t: number, small: boolean) => React.ReactNode;
};

export function Stage({ id, n, title, label, dur, rate = 1, poster, shots, shotsM, pointer, children }: StageProps) {
  const box = useRef<HTMLDivElement>(null);
  const calm = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  const [w, setW] = useState(0);
  const [near, setNear] = useState(false);
  const [seen, setSeen] = useState(false);
  const [play, setPlay] = useState(!calm);
  const [t, setT] = useState(calm ? poster : 0);

  useLayoutEffect(() => {
    const el = box.current!;
    setW(el.clientWidth);
    const size = new ResizeObserver(([e]) => setW(e.contentRect.width));
    const load = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "400px 0px" });
    // Play from 40% visible. Once the card has all but left, rewind it, so every visit starts at the first frame.
    // The gap between the two levels stops a small scroll from restarting a card that is being watched.
    const run = new IntersectionObserver((list) => {
      const r = list[list.length - 1].intersectionRatio;
      if (r >= 0.4) setSeen(true);
      else if (r <= 0.15) { setSeen(false); if (!calm) { setT(0); setPlay(true); } }
    }, { threshold: [0, 0.15, 0.4] });
    size.observe(el); load.observe(el); run.observe(el);
    return () => { size.disconnect(); load.disconnect(); run.disconnect(); };
  }, [calm]);

  useEffect(() => {
    if (!play || !seen) return;
    let raf = 0, last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000) * rate;
      last = now;
      setT((v) => (v + dt) % dur);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [play, seen, dur, rate]);

  const small = w > 0 && w < 600;
  const vh = small ? w * 1.25 : (w * 2) / 3, k = w / 1200;
  const cam = camera(t, small ? shotsM : shots), S = k * cam.s;
  const toX = (x: number) => w / 2 + (x - cam.x) * S, toY = (y: number) => vh / 2 + (y - cam.y) * S;

  let cursor: React.ReactNode = null;
  if (pointer && w) {
    const p = pointerAt(t, pointer), held = pointer.hold?.some(([a, b]) => t >= a && t <= b);
    const size = small ? 24 : 26 * Math.max(0.8, k) * cam.s ** 0.5;
    cursor = (
      <div style={{ position: "absolute", left: 0, top: 0, transform: `translate3d(${toX(p.x)}px, ${toY(p.y)}px, 0)` }}>
        {pointer.clicks?.map((c) => {
          const q = seg(t, c, c + 0.5);
          return q > 0 && q < 1 ? <span key={c} style={{ position: "absolute", left: -size, top: -size, width: size * 2, height: size * 2, borderRadius: "50%", border: `2px solid ${C.blue}`, opacity: (1 - q) * 0.9, transform: `scale(${mix(0.2, 1, OUT(q))})` }} /> : null;
        })}
        <svg width={size} height={size} viewBox="0 0 24 24" style={{ position: "absolute", left: -size * 0.12, top: -size * 0.08, transformOrigin: "12% 8%", transform: `scale(${held ? 0.88 : press(t, pointer.clicks ?? [], 0.16)})`, filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.35))" }}>
          <path d="M3 2l0 17.2 4.5-4.1 3 6.9 3.3-1.4-3-6.8 6.2-.5z" fill="#0B2341" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      </div>
    );
  }

  return (
    <section id={id} className="az-card" aria-label={title}>
      <div ref={box} className="az-stage" role="img" aria-label={label} style={small ? { aspectRatio: "4 / 5" } : undefined}>
        {w && near ? (
          <div aria-hidden style={{ position: "absolute", inset: 0, fontFamily: SANS, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums", lineHeight: 1.3, color: C.text, userSelect: "none" }}>
            <div style={{ position: "absolute", left: 0, top: 0, width: 1200, height: 800, transformOrigin: "0 0", transform: `translate(${toX(0)}px, ${toY(0)}px) scale(${S})` }}>
              {[60, 1140].map((x) => <i key={x} style={{ position: "absolute", left: x, top: -800, width: 1, height: 2400, background: C.rule }} />)}
              {[56, 744].map((y) => <i key={y} style={{ position: "absolute", top: y, left: -1200, height: 1, width: 3600, background: C.rule }} />)}
              {children(t, small)}
            </div>
            {cursor}
          </div>
        ) : null}
      </div>
      <div className="az-bar">
        <h2><span>{n}</span>{title}</h2>
        <div className="az-ring">
        <svg width="48" height="48" viewBox="0 0 48 48" aria-hidden>
          <defs><linearGradient id={`${id}-ring`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3B9BEA" /><stop offset="1" stopColor="#0F6CBD" /></linearGradient></defs>
          <circle cx="24" cy="24" r="21" fill="none" stroke="var(--border)" strokeWidth="3" />
          <circle cx="24" cy="24" r="21" fill="none" stroke={`url(#${id}-ring)`} strokeWidth="3" strokeLinecap="round" pathLength={1} strokeDasharray={`${clamp(t / dur, 0.001)} 2`} transform="rotate(-90 24 24)" />
        </svg>
        <input type="range" min={0} max={dur - 0.01} step={0.01} value={Math.min(t, dur - 0.01)} aria-label={`Scrub: ${title}`} aria-valuetext={`${t.toFixed(1)} of ${dur.toFixed(1)} seconds`} onChange={(e) => { setPlay(false); setT(Number(e.target.value)); }} />
        <button type="button" onClick={() => setPlay(!play)} aria-label={`${play ? "Pause" : "Play"}: ${title}`}>
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>{play ? <path d="M2.5 1.5h3v11h-3zM8.5 1.5h3v11h-3z" fill="currentColor" /> : <path d="M3 1.2l9.5 5.8L3 12.8z" fill="currentColor" />}</svg>
        </button>
        </div>
      </div>
    </section>
  );
}

export const AzStyles = () => (
  <>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&display=swap" />
    <style>{`
      .az-cards { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px }
      .az-card { scroll-margin-top: 24px; min-width: 0 }
      .az-stage { position: relative; overflow: hidden; aspect-ratio: 3 / 2; background: ${C.stage}; border-radius: 2px }
      .az-stage *, .az-stage *::before { box-sizing: border-box }
      .az-stage svg { max-width: none }
      .az-bar { display: grid; grid-template-columns: minmax(0, 1fr) 48px; align-items: center; column-gap: 16px; min-height: 64px }
      .az-bar h2 { margin: 0; font-size: var(--type-base); line-height: 24px; font-weight: var(--weight-regular); color: var(--text-primary) }
      .az-bar h2 span { color: var(--text-secondary); font-size: var(--type-caption); margin-right: 8px; font-variant-numeric: tabular-nums }
      .az-ring { position: relative; width: 48px; height: 48px; border-radius: 24px }
      .az-ring > svg { position: absolute; inset: 0; pointer-events: none }
      .az-ring button { position: absolute; inset: 0; padding: 0; border: 0; border-radius: 24px; background: none; color: var(--text-primary); display: grid; place-items: center; cursor: pointer }
      .az-ring button:hover { color: var(--link-blue) }
      .az-ring button:focus-visible, .az-ring:has(input:focus-visible) { outline: 2px solid var(--link-blue); outline-offset: 3px }
      /* Kept for the keyboard and screen readers: arrow keys step through the frames. */
      .az-ring input { position: absolute; left: 0; top: 0; width: 1px; height: 1px; margin: 0; opacity: 0; pointer-events: none }
    `}</style>
  </>
);
