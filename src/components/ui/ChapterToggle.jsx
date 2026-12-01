// ChapterToggle — persistent in-page navigation for a case study, arranged
// around the four lenses used across the portfolio: Problem, Decisions,
// Tradeoffs, Impact. It scrolls to existing sections on the same page; it
// does not create new pages or duplicate content. Chapters whose section is
// missing from the page are left out, and with none present it renders nothing.
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

const DEFAULT_CHAPTERS = [
  { id: "problem", label: "Problem" },
  { id: "decisions", label: "Decisions" },
  { id: "tradeoffs", label: "Tradeoffs" },
  { id: "impact", label: "Impact" },
];

export default function ChapterToggle({ chapters = DEFAULT_CHAPTERS, variant = "bar" }) {
  const { pathname } = useLocation();
  const [present, setPresent] = useState([]);
  const [active, setActive] = useState(null);

  // Check the page once per route for the sections that actually exist.
  useEffect(() => {
    const found = chapters.filter((c) => document.getElementById(c.id));
    setPresent(found);
    setActive(found[0]?.id ?? null);
  }, [chapters, pathname]);

  useEffect(() => {
    const sections = present
      .map((c) => document.getElementById(c.id))
      .filter(Boolean);
    if (sections.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        const top = visible.find((v) => !v.target.querySelector?.(".deck") && !v.target.classList.contains("deck__slide"));
        if (top) setActive(top.target.id);
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: [0, 1] },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [present]);

  // The slide deck reports the chapter of the slide on screen.
  useEffect(() => {
    const on = (e) => { if (present.some((c) => c.id === e.detail)) setActive(e.detail); };
    window.addEventListener("deck:chapter", on);
    return () => window.removeEventListener("deck:chapter", on);
  }, [present]);

  const handleClick = (e, id) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    setActive(id);
    // A chapter that lives inside the slide deck: the deck handles the move.
    if (el.classList.contains("deck__slide")) {
      window.dispatchEvent(new CustomEvent("deck:goto", { detail: id }));
      return;
    }
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (present.length === 0) return null;

  // Vertical: a right-aligned list in the case-study grid's first column; the
  // active chapter is bold.
  if (variant === "vertical") {
    return (
      <nav aria-label="Case study chapters" className="chapter-list">
        <ul>
          {present.map((c) => (
            <li key={c.id}>
              <a
                href={`#${c.id}`}
                className={"chapter-list__item" + (active === c.id ? " chapter-list__item--active" : "")}
                aria-current={active === c.id ? "true" : undefined}
                onClick={(e) => handleClick(e, c.id)}
              >
                <span className="chapter-list__label" data-label={c.label}>{c.label}</span>
                <span className="chapter-list__tri" aria-hidden="true">▴</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    );
  }

  const step = Math.max(0, present.findIndex((c) => c.id === active));

  // Same markup and classes as the Work page's Problem → Impact toggle, so the
  // two look identical; this one floats at the bottom of case-study pages.
  return (
    <nav aria-label="Case study chapters" className="chapter-toggle">
      <div className="work-section-process-glass glass-bar">
        <div className="work-section-process-rail" style={{ "--steps": present.length }}>
          <div
            className="work-section-process-indicator"
            style={{ transform: `translateX(calc(${step} * 100%))` }}
            aria-hidden
          />
          <div className="work-section-process-steps">
            {present.map((c) => (
              <a
                key={c.id}
                href={`#${c.id}`}
                className={
                  "work-section-process-step" +
                  (active === c.id ? " work-section-process-step--active" : "")
                }
                aria-current={active === c.id ? "true" : undefined}
                onClick={(e) => handleClick(e, c.id)}
              >
                <span className="work-section-process-step-label">{c.label}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
