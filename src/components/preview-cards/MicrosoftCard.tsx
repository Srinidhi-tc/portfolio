// p99 latency with one spike; three alerts converge on one root cause.
import { motion } from "framer-motion";
import { C, Canvas, Flow, Txt, useStill } from "./primitives";

const LINE = "M44 52L62 48L80 54L98 47L116 52L134 49L152 53L170 48L188 51L202 20L216 50L234 47L252 53L270 48L288 52L306 48L326 51";
const ALERTS = [94, 121, 148];

export default function MicrosoftCard() {
  const still = useStill();
  return (
    <Canvas label="p99 latency sparkline with one spike; three alerts converge into one root cause">
      <Txt x={8} y={53} anchor="start" size={11} fill={C.ink}>p99</Txt>
      <path d="M44 66H326" stroke={C.faint} />
      <motion.path
        d={LINE} stroke={C.blue} strokeLinecap="butt"
        initial={{ pathLength: still ? 1 : 0 }} animate={{ pathLength: 1 }}
        transition={still ? { duration: 0 } : { duration: 3.2, repeat: Infinity, repeatDelay: 1.6, ease: "linear" }}
      />
      <motion.circle
        cx={202} cy={20} r={5} stroke={C.heart}
        initial={{ opacity: still ? 1 : 0 }} animate={still ? undefined : { opacity: [0, 0, 1, 1] }}
        transition={{ duration: 3.2, times: [0, 0.55, 0.62, 1], repeat: Infinity, repeatDelay: 1.6 }}
      />
      {ALERTS.map((y, i) => (
        <g key={y}>
          <rect x={8} y={y - 9} width={70} height={18} rx={4} fill={C.fill} stroke={C.line} />
          <circle cx={19} cy={y} r={2.5} fill={C.amber} />
          <Txt x={28} y={y + 3} anchor="start">ALERT {i + 1}</Txt>
          <Flow d={`M82 ${y}C140 ${y} 150 121 208 121`} stroke={C.amber} delay={i * 0.2} />
        </g>
      ))}
      <rect x={212} y={104} width={114} height={34} rx={5} fill={C.fill} stroke={C.heart} />
      <Txt x={269} y={125} size={11} fill={C.ink} bold>1 ROOT CAUSE</Txt>
    </Canvas>
  );
}
