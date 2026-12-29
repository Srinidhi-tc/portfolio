// An agent plan stops at a confidence gate until a person decides.
import { motion } from "framer-motion";
import { Arrow, C, Canvas, Node, Packet, Txt, useStill } from "./primitives";

export default function TaccCard() {
  const still = useStill();
  return (
    <Canvas label="Agent plan, confidence 78 percent and paused, human override, verified">
      <Arrow x1={70} x2={84} y={66} />
      <Arrow x1={162} x2={176} y={66} />
      <Arrow x1={250} x2={264} y={66} />
      <Node x={4} y={42} w={64} h={48} lines={["AGENT", "PLAN"]} />
      <Node x={86} y={36} w={74} h={60} lines={["CONFIDENCE", "78%", "[PAUSE]"]} stroke={C.amber} fill={C.amber} />
      <motion.rect
        x={82} y={32} width={82} height={68} rx={8} stroke={C.amber}
        initial={{ opacity: 0.5 }} animate={still ? undefined : { opacity: [0.1, 0.7, 0.1] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
      />
      <Node x={178} y={42} w={70} h={48} lines={["HUMAN", "OVERRIDE"]} stroke={C.blue} />
      <Node x={266} y={42} w={66} h={48} lines={["VERIFIED"]} stroke={C.green} fill={C.green} />

      {/* The run itself, on its own rail: it waits under the gate. */}
      <path d="M36 128H299" stroke={C.line} />
      {[36, 123, 213, 299].map((x) => <circle key={x} cx={x} cy={128} r={4} fill={C.fill} stroke={C.line} />)}
      <Packet
        color={C.amber} dur={5}
        points={[[36, 128], [123, 128], [123, 128], [213, 128], [213, 128], [299, 128], [299, 128]]}
        times={[0, 0.14, 0.56, 0.68, 0.76, 0.88, 1]}
      />
      <Txt x={123} y={150}>WAITS FOR A PERSON</Txt>
    </Canvas>
  );
}
