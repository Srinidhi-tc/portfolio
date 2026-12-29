// InteractiveBioPreview: hover, focus or tap a trigger and its card shows on
// one shared stage. The stage always holds its space, so nothing shifts.
//
//   <InteractiveBioPreview>
//     <PreviewTrigger id="code">code</PreviewTrigger>
//     <PreviewStage />
//   </InteractiveBioPreview>
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CARDS, type CardId } from "./registry";
import { StillContext } from "./primitives";

const SPRING = { type: "spring", stiffness: 420, damping: 32, mass: 0.8 } as const;
const LEAVE_MS = 140; // long enough to cross the gap between two triggers

type Ctx = { active: CardId | null; show: (id: CardId) => void; hide: () => void };
const PreviewContext = createContext<Ctx>({ active: null, show: () => {}, hide: () => {} });

export default function InteractiveBioPreview({ children }: { children: ReactNode }) {
  const [active, setActive] = useState<CardId | null>(null);
  const timer = useRef(0);
  const show = useCallback((id: CardId) => { window.clearTimeout(timer.current); setActive(id); }, []);
  const hide = useCallback(() => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setActive(null), LEAVE_MS);
  }, []);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const value = useMemo(() => ({ active, show, hide }), [active, show, hide]);
  return <PreviewContext.Provider value={value}>{children}</PreviewContext.Provider>;
}

type TriggerProps = { id: CardId; children: ReactNode; className?: string; decorative?: boolean };

/** `decorative` marks the marquee's repeated row: hover works, keyboard skips it. */
export function PreviewTrigger({ id, children, className = "", decorative }: TriggerProps) {
  const { active, show, hide } = useContext(PreviewContext);
  return (
    <button
      type="button"
      tabIndex={decorative ? -1 : undefined}
      data-active={active === id || undefined}
      className={`preview-trigger ${className}`}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") show(id); }}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") hide(); }}
      onFocus={() => show(id)}
      onBlur={hide}
      onClick={() => show(id)}
    >
      {children}
    </button>
  );
}

function Marks() {
  return (
    <>
      {["-left-1 -top-1", "-right-1 -top-1", "-bottom-1 -left-1", "-bottom-1 -right-1"].map((p) => (
        <svg key={p} viewBox="0 0 8 8" className={`absolute h-2 w-2 ${p}`} aria-hidden="true">
          <path d="M4 0V8M0 4H8" stroke="rgba(255,255,255,0.55)" />
        </svg>
      ))}
    </>
  );
}

export function PreviewStage({ className = "" }: { className?: string }) {
  const { active } = useContext(PreviewContext);
  const still = !!useReducedMotion();
  const def = active ? CARDS[active] : null;
  return (
    <StillContext.Provider value={still}>
      <aside
        aria-label="Preview"
        className={`flex h-[240px] w-[360px] max-w-full flex-col rounded-xl border border-white/15 bg-[#0B0C0E]/90 px-2.5 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-md ${className}`}
      >
        <div className="flex h-7 shrink-0 items-center justify-between font-mono text-[10px] leading-none tabular-nums text-white/65">
          <span>{def ? `FIG ${def.fig} // TELEMETRY` : "[ Preview ]"}</span>
          <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
            {def && !still && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#5BD98A] opacity-75" />}
            <span className={`relative h-1.5 w-1.5 rounded-full ${def ? "bg-[#5BD98A]" : "bg-white/30"}`} />
          </span>
        </div>

        <div
          className="relative min-h-0 flex-1 border border-white/[0.08]"
          style={{
            backgroundImage: "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)",
            backgroundSize: "12px 12px",
          }}
        >
          <Marks />
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active ?? "idle"}
              className="absolute inset-0"
              initial={still ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1, transition: SPRING }}
              exit={{ opacity: 0, transition: { duration: 0.08 } }}
            >
              {def ? <def.Card /> : (
                <p className="m-0 flex h-full items-center justify-center text-balance px-8 text-center font-mono text-[11px] leading-[18px] text-white/60">
                  <span>
                    [ <span className="[@media(hover:none)]:hidden">Hover</span>
                    <span className="hidden [@media(hover:none)]:inline">Tap</span> a keyword or company to inspect telemetry ]
                  </span>
                </p>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex h-9 shrink-0 items-center gap-1.5">
          {def?.tags.map((t) => (
            <span key={t} className="whitespace-nowrap rounded-full border border-white/15 bg-white/[0.06] px-2 py-1 font-mono text-[10px] uppercase leading-none tabular-nums text-white/85">{t}</span>
          ))}
        </div>
      </aside>
    </StillContext.Provider>
  );
}
