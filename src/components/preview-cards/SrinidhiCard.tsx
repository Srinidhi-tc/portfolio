// The portrait: a square glass-framed photo, flat to the screen, with a slow sheen.
import { motion } from "framer-motion";
import { useStill } from "./primitives";
import portrait from "../../assets/portrait.webp";

export default function SrinidhiCard() {
  const still = useStill();
  return (
    <div className="flex h-full items-center justify-center">
      <div className="relative h-[152px] w-[152px] shrink-0 overflow-hidden rounded-lg border border-white/25 bg-white/10 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_10px_24px_rgba(0,0,0,0.5)]">
        <img src={portrait} alt="Srinidhi Chakravarthy" draggable={false} className="no-snap block h-full w-full rounded-[5px] object-cover" />
        <motion.span
          className="absolute inset-y-0 -left-full w-full"
          style={{ background: "linear-gradient(90deg, transparent 30%, rgba(255,255,255,0.18) 50%, transparent 70%)" }}
          animate={still ? undefined : { x: ["0%", "200%"] }}
          transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 2.4, ease: "easeInOut" }}
        />
      </div>
    </div>
  );
}
