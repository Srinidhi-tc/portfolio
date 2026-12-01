// SlideDeck: a project's images and captions as one deck at the bottom of
// the case study. It spans columns 2, 3 and 4 on desktop (column 4 is
// borrowed on purpose here), the full width on mobile. Each image fills the
// deck's width. Slides scroll sideways (swipe, trackpad, arrow keys or the
// two small triangles) and snap into place. While the deck moves, the
// triangle on the side it is moving towards turns blue.
// Any slide can be text, e.g. the credits on slide two.
import { useEffect, useLayoutEffect, useRef, useState } from "react";

export default function SlideDeck({ label, slides }) {
  const root = useRef(null);
  const track = useRef(null);
  const anim = useRef(null);
  const last = useRef(0);
  const idle = useRef(0);
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(0);          // -1 left, 1 right, 0 still
  const n = slides.length;

  // Stretch across column 4: from the deck's left edge to column 4's right edge.
  useLayoutEffect(() => {
    const el = root.current;
    const fit = () => {
      el.style.width = "";
      const c4 = el.closest(".cs-grid")?.querySelector(".stacks-col--4");
      const r4 = c4?.getBoundingClientRect();
      if (!r4 || r4.width < 1) return;           // mobile: column 4 collapses
      el.style.width = `${Math.round(r4.right - el.getBoundingClientRect().left)}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(document.documentElement);
    return () => ro.disconnect();
  }, []);

  // Tell the chapter toggle which chapter the slide on screen belongs to
  // (the last slide id at or before it; plain image slides count as the deck).
  const chapterOf = (k) => {
    let id = null;
    for (let m = k; m >= 0; m--) if (slides[m].id) { id = slides[m].id; break; }
    return slides[k].id || (slides[k].content && id) || root.current?.closest("section")?.id;
  };
  const iRef = useRef(0);
  iRef.current = i;
  // Scrolling the page onto the deck also reports the chapter on screen.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        const ch = chapterOf(iRef.current);
        if (ch) window.dispatchEvent(new CustomEvent("deck:chapter", { detail: ch }));
      }
    }, { rootMargin: "-35% 0px -55% 0px" });
    io.observe(root.current);
    return () => io.disconnect();
  }, [slides]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let id = null;
    for (let k = i; k >= 0; k--) if (slides[k].id) { id = slides[k].id; break; }
    const ch = slides[i].id || (slides[i].content && id) || root.current.closest("section")?.id;
    if (ch) window.dispatchEvent(new CustomEvent("deck:chapter", { detail: ch }));
  }, [i, slides]);

  const moving = (d) => {
    setDir(d);
    clearTimeout(idle.current);
    idle.current = window.setTimeout(() => setDir(0), 420);
  };

  useEffect(() => {
    const el = track.current;
    last.current = el.scrollLeft;
    const on = () => {
      const x = el.scrollLeft;
      if (Math.abs(x - last.current) > 0.5) moving(x > last.current ? 1 : -1);
      last.current = x;
      if (!anim.current) setI(Math.round(x / el.clientWidth));
    };
    el.addEventListener("scroll", on, { passive: true });
    return () => { el.removeEventListener("scroll", on); clearTimeout(idle.current); };
  }, []);

  // Slide to an absolute index with our own ease (snapping paused meanwhile).
  const goTo = (to) => {
    const el = track.current;
    const from = anim.current ? anim.current.to : Math.round(el.scrollLeft / el.clientWidth);
    to = Math.max(0, Math.min(n - 1, to));
    if (to === from) return;
    setI(to);
    moving(to > from ? 1 : -1);
    cancelAnimationFrame(anim.current?.raf);
    const target = to * el.clientWidth;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { el.scrollLeft = target; anim.current = null; return; }
    const start = el.scrollLeft, t0 = performance.now(), dur = Math.min(900, 380 + 60 * Math.abs(to - from));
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
  // Step from the slide we are heading to, so quick clicks queue up.
  const go = (d) => {
    const el = track.current;
    const from = anim.current ? anim.current.to : Math.round(el.scrollLeft / el.clientWidth);
    goTo(from + d);
  };

  // The chapter toggle asks for a chapter: bring the deck into view, then slide to it.
  const goToRef = useRef(goTo);
  goToRef.current = goTo;
  useEffect(() => {
    const on = (e) => {
      const k = slides.findIndex((s) => s.id === e.detail);
      if (k < 0) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      root.current.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      goToRef.current(k);
    };
    window.addEventListener("deck:goto", on);
    return () => window.removeEventListener("deck:goto", on);
  }, [slides]);

  return (
    <div className="deck" ref={root} role="region" aria-roledescription="carousel" aria-label={label}>
      <button type="button" className={"deck__arrow deck__arrow--prev" + (dir < 0 ? " deck__arrow--on" : "")} onClick={() => go(-1)} disabled={i === 0} aria-label="Previous slide">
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
          <figure key={k} id={s.id} className="deck__slide" aria-roledescription="slide" aria-label={`${k + 1} of ${n}`}>
            {s.src
              ? <img className={"deck__img" + (s.object ? " deck__img--object" : "")} src={s.src} alt={s.alt || (typeof s.caption === "string" ? s.caption : "")} loading="lazy" />
              : <div className="deck__body">{s.content}</div>}
            {s.caption && <figcaption className="deck__caption">{s.caption}</figcaption>}
          </figure>
        ))}
      </div>
      <button type="button" className={"deck__arrow deck__arrow--next" + (dir > 0 ? " deck__arrow--on" : "")} onClick={() => go(1)} disabled={i === n - 1} aria-label="Next slide">
        <span aria-hidden="true">▸</span>
      </button>
      <p className="deck__count" aria-live="polite">{i + 1} / {n}</p>
    </div>
  );
}

// Order a case study's deck: the first two slides (cover, credits), any
// images not tied to a chapter, the Context images, then each chapter's
// text slides followed by that chapter's own images.
// groups: [[chapterId, [imageSrc, ...]], ...]
export function arrange(deck, story, groups) {
  const head = deck.slice(0, 2);
  const imgs = deck.slice(2);
  const bySrc = new Map(imgs.map((s) => [s.src, s]));
  const used = new Set();
  const take = (id) => (groups.find(([g]) => g === id)?.[1] || [])
    .map((src) => bySrc.get(src)).filter((s) => s && !used.has(s) && used.add(s));
  const mapped = new Set(groups.flatMap(([, srcs]) => srcs));
  const loose = imgs.filter((s) => !mapped.has(s.src));
  loose.forEach((s) => used.add(s));
  const out = [...head, ...loose, ...take("context")];
  let chapter = null;
  story.forEach((s, k) => {
    if (s.id) chapter = s.id;
    out.push(s);
    const next = story[k + 1];
    if (!next || next.id) out.push(...take(chapter));
  });
  return [...out, ...imgs.filter((s) => !used.has(s))];
}
