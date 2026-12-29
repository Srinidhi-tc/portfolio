// Focus groups feed a normal distribution.
import { motion } from "framer-motion";
import { C, Canvas, Flow, Txt, useStill } from "./primitives";

const PEOPLE = [0, 1, 2].flatMap((r) => [0, 1, 2, 3].map((c) => ({ x: 22 + c * 25 + (r % 2) * 8, y: 34 + r * 34 })));
const BELL = "M198 120C226 120 234 40 262 40C290 40 298 120 326 120";

export default function StatisticsCard() {
  const still = useStill();
  return (
    <Canvas label="Focus groups of 120 people feeding a normal distribution, p below 0.01, ANOVA">
      {PEOPLE.map((p, i) => (
        <motion.g
          key={i} stroke={i % 5 === 0 ? C.blue : C.dim}
          initial={{ opacity: still ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ delay: still ? 0 : i * 0.04 }}
        >
          <circle cx={p.x} cy={p.y - 7} r={4} />
          <path d={`M${p.x - 7} ${p.y + 9}C${p.x - 7} ${p.y - 1} ${p.x + 7} ${p.y - 1} ${p.x + 7} ${p.y + 9}Z`} />
        </motion.g>
      ))}
      <Flow d="M118 34C160 34 168 76 200 90" />
      <Flow d="M126 68C158 68 170 90 200 98" stroke={C.blue} delay={0.2} />
      <Flow d="M118 102C150 102 170 104 200 106" delay={0.4} />

      <path d="M194 120H330" stroke={C.line} />
      <path d="M262 120V40" stroke={C.faint} />
      <path d={BELL} fill={C.blue} fillOpacity={0.1} />
      <motion.path
        d={BELL} stroke={C.blue} strokeLinecap="butt"
        initial={{ pathLength: still ? 1 : 0 }} animate={{ pathLength: 1 }}
        transition={still ? { duration: 0 } : { duration: 1.6, repeat: Infinity, repeatType: "reverse", repeatDelay: 1.6, ease: "easeInOut" }}
      />
      {[218, 240, 284, 306].map((x) => <path key={x} d={`M${x} 118V122`} stroke={C.line} />)}

      <Txt x={64} y={146}>FOCUS GROUPS (n=120)</Txt>
      <Txt x={262} y={146} size={10} fill={C.ink}>{"p < 0.01 · ANOVA"}</Txt>
    </Canvas>
  );
}
