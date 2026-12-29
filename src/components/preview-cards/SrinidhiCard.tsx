// King of Hearts: a glass playing card that tilts towards the pointer.
import { useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useStill } from "./primitives";

const HEART = "M12 21C5.5 15.6 2 12.2 2 8.1 2 5 4.4 2.8 7.2 2.8c1.9 0 3.7 1 4.8 2.7 1.1-1.7 2.9-2.7 4.8-2.7C19.6 2.8 22 5 22 8.1c0 4.1-3.5 7.5-10 12.9Z";
const SPRING = { stiffness: 420, damping: 32, mass: 0.8 };

function Index({ flip }: { flip?: boolean }) {
  return (
    <div className={`absolute flex items-start gap-1 ${flip ? "bottom-2 right-2 rotate-180" : "left-2 top-2"}`}>
      <div className="flex flex-col items-center">
        <span className="text-[15px] font-bold leading-none text-white">K</span>
        <svg viewBox="0 0 24 24" className="mt-0.5 h-2.5 w-2.5" aria-hidden="true"><path d={HEART} fill="#E5484D" /></svg>
      </div>
      <span className="pt-px font-mono text-[7px] leading-none text-white/75">DESIGN<br />ENGINEER</span>
    </div>
  );
}

export default function SrinidhiCard() {
  const still = useStill();
  const ref = useRef<HTMLDivElement>(null);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rotateX = useSpring(rx, SPRING);
  const rotateY = useSpring(ry, SPRING);

  // The pointer rests on the name, not the card, so the tilt follows the window.
  useEffect(() => {
    if (still) return undefined;
    const move = (e: PointerEvent) => {
      const r = ref.current?.getBoundingClientRect();
      if (!r) return;
      const clamp = (v: number) => Math.max(-1, Math.min(1, v));
      ry.set(clamp((e.clientX - (r.left + r.width / 2)) / 420) * 18);
      rx.set(clamp((e.clientY - (r.top + r.height / 2)) / 260) * -14);
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [still, rx, ry]);

  return (
    <div ref={ref} className="flex h-full items-center justify-center" style={{ perspective: 700 }} role="img" aria-label="King of Hearts playing card, Design Engineer">
      <motion.div
        style={{ rotateX, rotateY }}
        className="relative h-[156px] w-[116px] overflow-hidden rounded-lg border border-white/25 bg-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_12px_28px_rgba(0,0,0,0.5)] backdrop-blur-md"
      >
        <div
          className="absolute inset-0"
          style={{ backgroundImage: "repeating-conic-gradient(rgba(255,255,255,0.05) 0 25%, transparent 0 50%)", backgroundSize: "12px 12px" }}
        />
        <motion.div
          className="absolute inset-y-0 -left-full w-full"
          style={{ background: "linear-gradient(105deg, transparent 30%, rgba(125,176,255,0.16) 44%, rgba(255,255,255,0.22) 50%, rgba(229,72,77,0.16) 56%, transparent 70%)" }}
          animate={still ? undefined : { x: ["0%", "200%"] }}
          transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 2.4, ease: "easeInOut" }}
        />
        <Index />
        <Index flip />
        <svg viewBox="0 0 24 24" className="absolute left-1/2 top-1/2 h-14 w-14 -translate-x-1/2 -translate-y-1/2" strokeWidth={0.5} aria-hidden="true">
          <path d={HEART} fill="#E5484D" stroke="rgba(255,255,255,0.9)" />
          <path d="M12 5.5V21C5.5 15.6 2 12.2 2 8.1 2 5 4.4 2.8 7.2 2.8c1.9 0 3.7 1 4.8 2.7Z" fill="rgba(255,255,255,0.14)" />
        </svg>
      </motion.div>
    </div>
  );
}
