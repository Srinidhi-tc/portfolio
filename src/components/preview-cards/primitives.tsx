// Shared SVG parts for the preview cards. Every card draws on a 336 x 172 canvas.
import { createContext, useContext, type ReactNode } from "react";
import { motion } from "framer-motion";

export const C = {
  ink: "rgba(255,255,255,0.92)",
  dim: "rgba(255,255,255,0.62)",
  line: "rgba(255,255,255,0.30)",
  faint: "rgba(255,255,255,0.12)",
  fill: "#14161A",
  heart: "#E5484D",
  blue: "#7DB0FF",
  amber: "#F5B544",
  green: "#5BD98A",
};
export const SW = 1.25;

/** True when the visitor prefers reduced motion: cards draw their final state. */
export const StillContext = createContext(false);
export const useStill = () => useContext(StillContext);

export function Canvas({ label, children }: { label: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 336 172" role="img" aria-label={label} className="block h-full w-full" fill="none" strokeWidth={SW} strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

type TxtProps = { x: number; y: number; children: ReactNode; size?: number; fill?: string; anchor?: "start" | "middle" | "end"; bold?: boolean };
export function Txt({ x, y, children, size = 9, fill = C.dim, anchor = "middle", bold }: TxtProps) {
  return (
    <text x={x} y={y} fontSize={size} fill={fill} textAnchor={anchor} fontWeight={bold ? 700 : 500} className="font-mono tabular-nums">
      {children}
    </text>
  );
}

type NodeProps = { x: number; y: number; w: number; h: number; lines: string[]; stroke?: string; fill?: string };
export function Node({ x, y, w, h, lines, stroke = C.line, fill = C.ink }: NodeProps) {
  const top = y + h / 2 + 3 - ((lines.length - 1) * 12) / 2;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={5} fill={C.fill} stroke={stroke} />
      {lines.map((l, i) => <Txt key={l} x={x + w / 2} y={top + i * 12} fill={fill}>{l}</Txt>)}
    </g>
  );
}

export function Arrow({ x1, x2, y, stroke = C.line }: { x1: number; x2: number; y: number; stroke?: string }) {
  return <path d={`M${x1} ${y}H${x2}M${x2 - 4} ${y - 3}L${x2} ${y}L${x2 - 4} ${y + 3}`} stroke={stroke} />;
}

/** A glowing dot that travels through the points, with optional key times. */
export function Packet({ points, times, dur = 4, color = C.blue }: { points: [number, number][]; times?: number[]; dur?: number; color?: string }) {
  const still = useStill();
  const [x0, y0] = points[0];
  if (still) {
    const [x, y] = points[points.length - 1];
    return <circle cx={x} cy={y} r={3} fill={color} />;
  }
  const xs = points.map((p) => p[0] - x0);
  const ys = points.map((p) => p[1] - y0);
  return (
    <motion.g
      initial={{ x: 0, y: 0 }}
      animate={{ x: xs, y: ys }}
      transition={{ duration: dur, times, repeat: Infinity, ease: "linear" }}
    >
      <circle cx={x0} cy={y0} r={8} fill={color} opacity={0.22} />
      <circle cx={x0} cy={y0} r={3} fill={color} />
    </motion.g>
  );
}

/** A dashed connector whose dashes flow towards the end of the path. */
export function Flow({ d, stroke = C.line, delay = 0 }: { d: string; stroke?: string; delay?: number }) {
  const still = useStill();
  return (
    <motion.path
      d={d} stroke={stroke} strokeDasharray="3 4"
      initial={{ strokeDashoffset: 0 }}
      animate={still ? undefined : { strokeDashoffset: -14 }}
      transition={{ duration: 0.9, delay, repeat: Infinity, ease: "linear" }}
    />
  );
}
