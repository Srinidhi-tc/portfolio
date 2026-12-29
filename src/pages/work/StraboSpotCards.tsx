/* StraboSpot: the page's 15 cards (01, 03 map, 03 before and after, 04 to 15).
   Loops are the real iPad screens: they load near the viewport, play only while in view,
   and hand over to the visitor on the first tap or key. Everything else is an export from strabo-exports/.
   Numbers in [brackets] are placeholders. Sample photos need their rights cleared before publishing. */
import React, { Suspense, lazy, useEffect, useRef, useState } from "react";
import { SANS } from "./Space150CaseStudy";
import { useReducedMotion } from "./straboIpadKit";
import type { View } from "./StraboSpotIpad";
import c01 from "../../assets/strabo-cards/01.webp";
import c05 from "../../assets/strabo-cards/05.webp";
import c06 from "../../assets/strabo-cards/06.webp";
import c07 from "../../assets/strabo-cards/07.webp";
import c11 from "../../assets/strabo-cards/11.webp";
import c12 from "../../assets/strabo-cards/12.webp";
import c14 from "../../assets/strabo-cards/14.webp";
import c15 from "../../assets/strabo-cards/15.webp";
import pMap from "../../assets/strabo-flow/map.webp";
import pCompare from "../../assets/strabo-flow/compare.webp";
import pGallery from "../../assets/strabo-flow/gallery.webp";
import pCompass from "../../assets/strabo-flow/compass.webp";
import pSync from "../../assets/strabo-flow/sync.webp";
import pPartners from "../../assets/strabo-flow/partners.webp";
import pNotes from "../../assets/strabo-flow/notes.webp";

const IpadScreen = lazy(() => import("./StraboSpotIpad").then((m) => ({ default: m.IpadScreen })));
const loadFlow = () => import("./StraboSpotFlowView");
const FlowView = lazy(loadFlow);
const W = 1366, H = 1024;

/** On phones a wide card keeps a readable size and scrolls sideways inside itself. */
const Wide = ({ label, children }: { label: string; children: React.ReactNode }) => <div className="strabo-wide" tabIndex={0} role="group" aria-label={label}><div>{children}</div></div>;

const Still = ({ src, alt, w, h, wide }: { src: string; alt: string; w: number; h: number; wide?: boolean }) => {
  const img = <img src={src} alt={alt} width={w} height={h} loading="lazy" decoding="async" style={{ display: "block", width: "100%", height: "auto", maxWidth: "none", borderRadius: 0 }} />;
  return wide ? <Wide label={alt}>{img}</Wide> : img;
};

function Ipad({ start, poster, label }: { start: View; poster: string; label: string }) {
  const box = useRef<HTMLDivElement>(null);
  const calm = useReducedMotion();
  const [k, setK] = useState(0);
  const [near, setNear] = useState(false);
  const [seen, setSeen] = useState(false);
  const [on, setOn] = useState(!calm);
  const [view, setView] = useState(start);
  useEffect(() => {
    const el = box.current!;
    const size = new ResizeObserver(([e]) => setK(e.contentRect.width / W));
    const load = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "500px 0px" });
    const run = new IntersectionObserver(([e]) => setSeen(e.intersectionRatio >= 0.35), { threshold: [0, 0.35, 0.6] });
    size.observe(el); load.observe(el); run.observe(el);
    return () => { size.disconnect(); load.disconnect(); run.disconnect(); };
  }, []);
  const still = <img src={poster} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", maxWidth: "none", borderRadius: 0 }} />;
  return (
    <div style={{ position: "relative", background: "#0D0F12" }}>
      <Wide label={label}>
        <div style={{ padding: "3.2% 3.2% 16px" }}>
          <div style={{ padding: "1.5%", borderRadius: "3.4% / 4.4%", background: "#050506", boxShadow: "0 0 0 1px #5A5F6A, 0 0 0 3px #26282D, 0 24px 60px rgba(0,0,0,0.6)" }}>
            <div ref={box} style={{ position: "relative", aspectRatio: `${W} / ${H}`, overflow: "hidden", borderRadius: "2% / 2.7%", fontFamily: SANS, fontVariantNumeric: "tabular-nums" }}>
              {near && k ? <Suspense fallback={still}><IpadScreen embed view={view} show={setView} play={on && seen} k={k} onTake={() => setOn(false)} /></Suspense> : still}
            </div>
          </div>
        </div>
      </Wide>
      <button type="button" className="strabo-play" onClick={() => { if (!on) setView(start); setOn(!on); }} aria-label={`${on ? "Pause" : "Play"}: ${label}`}>{on ? "Pause" : "Play"}</button>
    </div>
  );
}

/** Card 01. Double-click, or the button, opens the flat full-screen flow. */
function Flow() {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  return (
    <div onPointerEnter={loadFlow} onFocus={loadFlow} style={{ background: "#0D0F12" }}>
      <div onDoubleClick={() => setOpen(true)} title="Double-click for full view" style={{ cursor: "zoom-in", userSelect: "none", WebkitUserSelect: "none", touchAction: "manipulation" }}>
        <Still src={c01} w={2880} h={1620} wide alt="Every screen on one circuit board: capture a spot, switch the map, see the photos, share field notes" />
      </div>
      <button ref={btn} type="button" className="strabo-play" style={{ marginTop: 16 }} onClick={() => setOpen(true)}>Full view</button>
      {open ? <Suspense fallback={null}><FlowView onClose={() => { setOpen(false); setTimeout(() => btn.current?.focus({ preventScroll: true }), 50); }} /></Suspense> : null}
    </div>
  );
}

export default function StraboSpotCards() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 8 }}>
      <style>{`
        .strabo-set { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; scroll-margin-top: 40px }
        .strabo-wide:focus-visible { outline: 3px solid #3B82F6; outline-offset: -3px }
        .strabo-play { display: block; margin: 0 3.2% 16px auto; min-width: 84px; height: 44px; padding: 0 16px; border: 0; border-radius: 22px; background: #1C1E23; color: #fff; font: 600 14px/1 ${SANS}; box-shadow: 0 0 0 1px rgba(255,255,255,0.18) }
        .strabo-play:hover { background: #2A2C32 } .strabo-play:focus-visible { outline: 3px solid #3B82F6; outline-offset: 2px }
        @media (max-width: 720px) { .strabo-wide { overflow-x: auto; overscroll-behavior-x: contain; background: #0D0F12 } .strabo-wide > div { width: 780px } }
      `}</style>
      <section id="ss06" className="strabo-set" aria-label="The iPad App">
        <Flow />
        <Ipad start="map" poster={pMap} label="Switching between topographic, fault and rock type maps of San Francisco" />
        <Ipad start="compare" poster={pCompare} label="The old search map beside the new grouped map" />
        <Ipad start="gallery" poster={pGallery} label="Photo gallery for Hunters Point" />
      </section>
      <section id="ss07" className="strabo-set" aria-label="Built for the Field">
        <Still src={c05} w={2400} h={1500} wide alt="Offline sync: how a spot gets from an outcrop with no signal to the server" />
        <Still src={c06} w={2400} h={1500} wide alt="One sample, three tools: how field and microscope work meet on the StraboSpot server, free for schools" />
        <Still src={c07} w={2400} h={1500} wide alt="Names travel with the photos: how one shared field trip could bring in the next class" />
        <Ipad start="reach" poster={pCompass} label="Outcrops within 15, 30 or 45 minutes of San Bruno Station, with a compass" />
        <Ipad start="sync" poster={pSync} label="Photos saved offline, then uploaded when the signal returns" />
        <Ipad start="partners" poster={pPartners} label="Sponsor offers under the photo gallery" />
      </section>
      <section id="ss08" className="strabo-set" aria-label="Who Pays and Who Shares">
        <Still src={c11} w={2400} h={1500} wide alt="Who pays for free: science stays free, and companies would pay for private workspaces, hiring seats and sponsor offers" />
        <Still src={c12} w={2400} h={1500} wide alt="Field work as a portfolio: how a company would find students by what they have mapped" />
        <Ipad start="notes" poster={pNotes} label="Field notes opening over the map, then the share menu" />
        <Still src={c14} w={2400} h={1500} alt="Lecture hall screen showing Saturday’s field trip map and a QR code for strabospot.org" />
        <Still src={c15} w={2400} h={1500} alt="Printed field notes beside an iPad reading 12 steps to 1, [3.4×] more reports shared, and 3 ways companies could pay" />
      </section>
    </div>
  );
}
