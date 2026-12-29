// The Jack of Hearts from the About section (First-gen grad), tilting towards
// the pointer. It stands a little taller than the canvas, so the photo reads.
import { useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useStill } from "./primitives";
import { CARDS, InstaxFace } from "../ui/InstaxStack";

const JACK = CARDS.find((c) => c.rank === "J");
const SPRING = { stiffness: 420, damping: 32, mass: 0.8 };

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
    <div ref={ref} className="flex h-full items-center justify-center pl-16" style={{ perspective: 700 }} role="img" aria-label="Jack of Hearts card with a graduation photo: first-gen grad, Design Engineer">
      <motion.div style={{ rotateX, rotateY }} className="shrink-0">
        <div className="instax instax--preview">
          <div className="instax__card">
            <InstaxFace card={JACK} />
            <span className="absolute inset-0 overflow-hidden">
              <motion.span
                className="absolute inset-y-0 -left-full w-full"
                style={{ background: "linear-gradient(105deg, transparent 30%, rgba(125,176,255,0.12) 44%, rgba(255,255,255,0.2) 50%, rgba(229,72,77,0.12) 56%, transparent 70%)" }}
                animate={still ? undefined : { x: ["0%", "200%"] }}
                transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 2.4, ease: "easeInOut" }}
              />
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
