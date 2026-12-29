// Switch or keyboard input, a focus trap, and fewer task errors.
import { motion } from "framer-motion";
import { Arrow, C, Canvas, Txt, useStill } from "./primitives";

const CURVE = "M250 42C268 46 274 76 324 84";

export default function TapIntoCard() {
  const still = useStill();
  return (
    <Canvas label="Switch or keyboard input, ARIA focus trap, 41 percent fewer task errors">
      <rect x={10} y={40} width={84} height={48} rx={6} fill={C.fill} stroke={C.line} />
      {[0, 1].flatMap((r) => [0, 1, 2, 3].map((c) => (
        <rect key={`${r}${c}`} x={18 + c * 18} y={47 + r * 13} width={14} height={9} rx={2} stroke={C.dim} />
      )))}
      <motion.rect
        x={32} y={74} width={40} height={8} rx={2} stroke={C.blue} fill={C.blue}
        initial={{ fillOpacity: 0.1 }} animate={still ? undefined : { fillOpacity: [0.1, 0.8, 0.1] }}
        transition={{ duration: 1.2, repeat: Infinity }}
      />
      <Arrow x1={100} x2={116} y={64} />

      <rect x={122} y={26} width={92} height={76} rx={6} stroke={C.line} strokeDasharray="4 3" />
      {[36, 57, 78].map((y) => <rect key={y} x={134} y={y} width={68} height={14} rx={3} fill={C.fill} stroke={C.line} />)}
      <motion.rect
        x={131} y={33} width={74} height={20} rx={5} stroke={C.blue}
        initial={{ y: 0 }} animate={still ? undefined : { y: [0, 0, 21, 21, 42, 42, 0] }}
        transition={{ duration: 3.6, times: [0, 0.23, 0.33, 0.56, 0.66, 0.9, 1], repeat: Infinity, ease: "easeInOut" }}
      />
      <Arrow x1={220} x2={236} y={64} />

      <path d="M246 34V94H328" stroke={C.line} />
      <motion.path
        d={CURVE} stroke={C.green} strokeLinecap="butt"
        initial={{ pathLength: still ? 1 : 0 }} animate={{ pathLength: 1 }}
        transition={still ? { duration: 0 } : { duration: 1.8, repeat: Infinity, repeatDelay: 1.8, ease: "easeOut" }}
      />
      <Txt x={52} y={122}>SWITCH /</Txt>
      <Txt x={52} y={134}>KEYBOARD</Txt>
      <Txt x={168} y={122}>ARIA</Txt>
      <Txt x={168} y={134}>FOCUS TRAP</Txt>
      <Txt x={287} y={124} size={16} fill={C.green} bold>-41%</Txt>
      <Txt x={287} y={138}>TASK ERROR</Txt>
    </Canvas>
  );
}
