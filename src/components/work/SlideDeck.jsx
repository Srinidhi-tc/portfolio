// SlideDeck: a project's images and captions as one square deck at the
// bottom of the case study. Slides scroll sideways (swipe, trackpad or the
// two small triangles); each slide snaps into place. Any slide can be text,
// e.g. the credits on slide two.
import { useEffect, useRef, useState } from "react";

export default function SlideDeck({ label, slides }) {
  const track = useRef(null);
  const [i, setI] = useState(0);
  const anim = useRef(null);
  const n = slides.length;

  useEffect(() => {
    const el = track.current;
    const on = () => { if (!anim.current) setI(Math.round(el.scrollLeft / el.clientWidth)); };
    el.addEventListener("scroll", on, { passive: true });
    return () => el.removeEventListener("scroll", on);
  }, []);

  const go = (d) => {
    const el = track.current;
    // Step from the slide we are heading to, so quick clicks queue up.
    const from = anim.current ? anim.current.to : Math.round(el.scrollLeft / el.clientWidth);
    const to = Math.max(0, Math.min(n - 1, from + d));
    setI(to);
    cancelAnimationFrame(anim.current?.raf);
    const target = to * el.clientWidth;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { el.scrollLeft = target; anim.current = null; return; }
    // Our own ease, with snapping paused so it can't pull the slide back.
    const start = el.scrollLeft, t0 = performance.now(), dur = 380;
    el.style.scrollSnapType = "none";
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      el.scrollLeft = start + (target - start) * e;
      if (p < 1) anim.current.raf = requestAnimationFrame(step);
      else { el.style.scrollSnapType = ""; anim.current = null; }
    };
    anim.current = { to, raf: requestAnimationFrame(step) };
  };

  return (
    <div className="deck" role="region" aria-roledescription="carousel" aria-label={label}>
      <button type="button" className="deck__arrow deck__arrow--prev" onClick={() => go(-1)} disabled={i === 0} aria-label="Previous slide">
        <span aria-hidden="true">◂</span>
      </button>
      <div
        className="deck__track"
        ref={track}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
          if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
        }}
      >
        {slides.map((s, k) => (
          <figure key={k} className="deck__slide" aria-roledescription="slide" aria-label={`${k + 1} of ${n}`}>
            {s.src
              ? <div className="deck__media"><img src={s.src} alt={s.alt || s.caption || ""} loading="lazy" /></div>
              : <div className="deck__body">{s.content}</div>}
            {s.caption && <figcaption className="deck__caption">{s.caption}</figcaption>}
          </figure>
        ))}
      </div>
      <button type="button" className="deck__arrow deck__arrow--next" onClick={() => go(1)} disabled={i === n - 1} aria-label="Next slide">
        <span aria-hidden="true">▸</span>
      </button>
      <p className="deck__count" aria-live="polite">{i + 1} / {n}</p>
    </div>
  );
}
