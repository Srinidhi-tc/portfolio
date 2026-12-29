// Triage, execute, review, ship: a light packet runs along the pipeline.
import { motion } from "framer-motion";
import { C, Canvas, Packet, Txt, useStill } from "./primitives";

const STAGES = ["TRIAGE", "EXECUTE", "REVIEW", "SHIP"];
const X = [42, 126, 210, 294];
const DUR = 4.8;

export default function CodeCard() {
  const still = useStill();
  return (
    <Canvas label="Pipeline: triage, execute, review, ship">
      <path d={`M${X[0]} 112H${X[3]}`} stroke={C.line} />
      {STAGES.map((s, i) => (
        <g key={s}>
          <path d={`M${X[i]} 78V106`} stroke={C.faint} />
          <rect x={X[i] - 34} y={46} width={68} height={32} rx={5} fill={C.fill} stroke={C.line} />
          <motion.rect
            x={X[i] - 34} y={46} width={68} height={32} rx={5} fill={C.blue} fillOpacity={0.12} stroke={C.blue}
            initial={{ opacity: still && i === 3 ? 1 : 0 }}
            animate={still ? undefined : { opacity: [0, 1, 1, 0] }}
            transition={{ duration: DUR * 0.24, delay: i * DUR * 0.25, repeat: Infinity, repeatDelay: DUR * 0.76, ease: "easeInOut" }}
          />
          <Txt x={X[i]} y={65} size={10} fill={C.ink}>{s}</Txt>
          <circle cx={X[i]} cy={112} r={5} fill={C.fill} stroke={C.line} />
          <Txt x={X[i]} y={136}>{i + 1}</Txt>
        </g>
      ))}
      <Packet
        dur={DUR}
        points={[[X[0], 112], [X[0], 112], [X[1], 112], [X[1], 112], [X[2], 112], [X[2], 112], [X[3], 112], [X[3], 112]]}
        times={[0, 0.15, 0.25, 0.4, 0.5, 0.65, 0.75, 1]}
      />
    </Canvas>
  );
}
