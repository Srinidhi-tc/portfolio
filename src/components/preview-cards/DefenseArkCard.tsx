// Blast radius: two hops out from one node, synced to a policy file.
import { motion } from "framer-motion";
import { C, Canvas, Flow, Txt, useStill } from "./primitives";

const CX = 92, CY = 86;
const ENDS: [number, number][] = [[42, 40], [146, 46], [38, 128], [142, 132]];
const YAML = ["scope: 2-hop", "endpoints: 4", "sync: live"];

export default function DefenseArkCard() {
  const still = useStill();
  return (
    <Canvas label="Blast radius: a centre node, two hops, four endpoints, synced to CLI and YAML">
      {[34, 70].map((r) => <circle key={r} cx={CX} cy={CY} r={r} stroke={C.faint} />)}
      {!still && [0, 1].map((i) => (
        <motion.circle
          key={i} cx={CX} cy={CY} stroke={C.heart}
          initial={{ r: 8, opacity: 0 }} animate={{ r: [8, 34, 70], opacity: [0.9, 0.6, 0] }}
          transition={{ duration: 2.8, delay: i * 1.4, repeat: Infinity, ease: "easeOut" }}
        />
      ))}
      {ENDS.map(([x, y], i) => {
        const mx = CX + (x - CX) * 0.5, my = CY + (y - CY) * 0.5;
        return (
          <g key={i}>
            <path d={`M${CX} ${CY}L${x} ${y}`} stroke={C.line} />
            <circle cx={mx} cy={my} r={3.5} fill={C.fill} stroke={C.amber} />
            <circle cx={x} cy={y} r={6} fill={C.fill} stroke={C.ink} />
          </g>
        );
      })}
      <circle cx={CX} cy={CY} r={8} fill={C.heart} />
      <Flow d="M170 86H198" stroke={C.green} />

      <rect x={204} y={42} width={124} height={88} rx={6} fill={C.fill} stroke={C.line} />
      <path d="M204 62H328" stroke={C.line} />
      <Txt x={214} y={55} anchor="start" fill={C.green}>CLI / YAML SYNC</Txt>
      {YAML.map((l, i) => <Txt key={l} x={214} y={81 + i * 16} anchor="start" size={10} fill={C.ink}>{l}</Txt>)}
    </Canvas>
  );
}
