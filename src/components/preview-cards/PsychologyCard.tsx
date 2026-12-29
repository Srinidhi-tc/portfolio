// Cognitive load, A/B: dense raw numbers against three radial gauges.
import { motion } from "framer-motion";
import { C, Canvas, Txt, useStill } from "./primitives";

const RAW = ["48213 0.72 9104", "0.318 7725 66.1", "1190 0.054 3382", "92.7 40816 0.91", "6673 12.08 517"];
const GAUGES = [{ x: 208, v: 0.72 }, { x: 254, v: 0.48 }, { x: 300, v: 0.86 }];
const R = 15;

export default function PsychologyCard() {
  const still = useStill();
  return (
    <Canvas label="Dense raw numbers take 4.2 seconds to read; three radial gauges take 1.1 seconds">
      <rect x={6} y={12} width={150} height={148} rx={6} fill={C.fill} stroke={C.line} />
      <Txt x={16} y={29} anchor="start">A</Txt>
      <Txt x={146} y={29} anchor="end">HIGH LOAD</Txt>
      {RAW.map((r, i) => <Txt key={r} x={81} y={50 + i * 15} size={11} fill="rgba(255,255,255,0.42)">{r}</Txt>)}
      <motion.path
        d="M22 47L140 50L30 62L136 78L26 92L142 108" stroke={C.heart} strokeLinecap="butt"
        initial={{ pathLength: still ? 1 : 0 }} animate={{ pathLength: 1 }}
        transition={still ? { duration: 0 } : { duration: 4.2, repeat: Infinity, repeatDelay: 0.6, ease: "linear" }}
      />
      <Txt x={81} y={146} size={14} fill={C.heart} bold>4.2s load</Txt>

      <rect x={180} y={12} width={150} height={148} rx={6} fill={C.fill} stroke={C.line} />
      <Txt x={190} y={29} anchor="start">B</Txt>
      <Txt x={320} y={29} anchor="end">LOW LOAD</Txt>
      {GAUGES.map((g) => (
        <g key={g.x}>
          <circle cx={g.x} cy={80} r={R} stroke={C.faint} strokeWidth={4} />
          <motion.circle
            cx={g.x} cy={80} r={R} stroke={C.green} strokeWidth={4} transform={`rotate(-90 ${g.x} 80)`}
            initial={{ pathLength: still ? g.v : 0 }} animate={{ pathLength: g.v }} transition={{ duration: 0.8 }}
          />
        </g>
      ))}
      <motion.circle
        cx={208} cy={80} r={21} stroke={C.ink} strokeDasharray="4 3"
        initial={{ x: 0 }} animate={still ? undefined : { x: [0, 0, 46, 46, 92, 92, 0] }}
        transition={{ duration: 3.3, times: [0, 0.22, 0.33, 0.55, 0.66, 0.9, 1], repeat: Infinity, ease: "easeInOut" }}
      />
      <Txt x={255} y={146} size={14} fill={C.green} bold>1.1s load</Txt>
    </Canvas>
  );
}
