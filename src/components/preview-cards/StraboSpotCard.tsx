// Map layers, culled to the viewport, drawn at 60 fps.
import { motion } from "framer-motion";
import { Arrow, C, Canvas, Txt, useStill } from "./primitives";

const iso = (y: number) => `M56 ${y}L98 ${y + 17}L56 ${y + 34}L14 ${y + 17}Z`;
const DOTS = Array.from({ length: 30 }, (_, i) => ({ x: 128 + (i * 37) % 82, y: 28 + (i * 23) % 66 }));
const inView = (d: { x: number; y: number }) => d.x > 148 && d.x < 190 && d.y > 42 && d.y < 80;

export default function StraboSpotCard() {
  const still = useStill();
  return (
    <Canvas label="10,000 polygons, viewport culling, 60 frames per second, with a monetized tier">
      {[56, 42, 28].map((y, i) => (
        <motion.path
          key={y} d={iso(y)} fill={C.fill} stroke={i === 2 ? C.blue : C.line}
          initial={{ y: 0 }} animate={still ? undefined : { y: [0, (i - 1) * -4, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
      <Arrow x1={104} x2={118} y={61} />
      {DOTS.map((d, i) => (
        <motion.circle
          key={i} cx={d.x} cy={d.y} r={2} fill={inView(d) ? C.blue : C.dim}
          initial={{ opacity: inView(d) ? 1 : 0.25 }}
          animate={still || inView(d) ? undefined : { opacity: [0.8, 0.8, 0.1, 0.1, 0.8] }}
          transition={{ duration: 4, times: [0, 0.25, 0.4, 0.9, 1], repeat: Infinity }}
        />
      ))}
      <rect x={146} y={40} width={46} height={42} rx={3} stroke={C.blue} />
      <Arrow x1={218} x2={232} y={61} />
      <circle cx={282} cy={61} r={30} stroke={C.faint} strokeWidth={4} />
      <motion.circle
        cx={282} cy={61} r={30} stroke={C.green} strokeWidth={4} transform="rotate(-90 282 61)"
        initial={{ pathLength: still ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, ease: "easeOut" }}
      />
      <Txt x={282} y={65} size={16} fill={C.ink} bold>60</Txt>
      <Txt x={56} y={114}>10,000 POLYGONS</Txt>
      <Txt x={169} y={114}>VIEWPORT CULLING</Txt>
      <Txt x={282} y={114}>60 FPS</Txt>
      <rect x={118} y={132} width={102} height={22} rx={11} fill={C.fill} stroke={C.amber} />
      <Txt x={169} y={146} fill={C.amber}>MONETIZED TIER</Txt>
    </Canvas>
  );
}
