// PrimaryNav: Sri, Work, Side Quests, About as big bold words in one row.
// Hover: the thermal eye-tracking heatmap blooms under the pointer and cools.
// Current page: one small pill sits behind its word; on click the pill
// slides and stretches to the word clicked, then that page opens.
// Reduced motion: no heat, no slide; the click just navigates.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

export const NAV_LINKS = [
  { to: "/", label: "Sri" },
  { to: "/work", label: "Work" },
  { to: "/side-quests", label: "Side Quests" },
  { to: "/about", label: "About" },
];
const ALIAS = { "/gallery": "/side-quests" };

const SLIDE_MS = 420;
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// 256-step palette: transparent, then green, yellow, orange, red.
function palette() {
  const stops = [
    [0.0, [0, 0, 0, 0]],
    [0.15, [40, 190, 70, 120]],
    [0.45, [240, 220, 40, 175]],
    [0.7, [245, 140, 30, 200]],
    [1.0, [225, 35, 30, 220]],
  ];
  const out = new Uint8ClampedArray(256 * 4);
  for (let i = 0; i < 256; i++) {
    const t = i / 255;
    let k = 0;
    while (k < stops.length - 2 && t > stops[k + 1][0]) k++;
    const [t0, c0] = stops[k];
    const [t1, c1] = stops[k + 1];
    const f = Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
    for (let c = 0; c < 4; c++) out[i * 4 + c] = c0[c] + (c1[c] - c0[c]) * f;
  }
  return out;
}
const PALETTE = typeof window !== "undefined" ? palette() : null;

function Heat({ live }) {
  const ref = useRef(null);
  const state = useRef({ heat: null, w: 0, h: 0, raf: 0 });

  useEffect(() => {
    const cv = ref.current;
    const s = state.current;
    const fit = () => {
      const r = cv.getBoundingClientRect();
      s.w = Math.max(1, Math.round(r.width));
      s.h = Math.max(1, Math.round(r.height));
      cv.width = s.w; cv.height = s.h;
      s.heat = new Float32Array(s.w * s.h);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(cv);

    const draw = () => {
      const ctx = cv.getContext("2d");
      const img = ctx.createImageData(s.w, s.h);
      let any = false;
      for (let i = 0; i < s.heat.length; i++) {
        const v = (s.heat[i] *= 0.985);              // slow cooling
        if (v < 0.004) { s.heat[i] = 0; continue; }
        any = true;
        const p = Math.min(255, (v * 255) | 0) * 4;
        img.data[i * 4] = PALETTE[p];
        img.data[i * 4 + 1] = PALETTE[p + 1];
        img.data[i * 4 + 2] = PALETTE[p + 2];
        img.data[i * 4 + 3] = PALETTE[p + 3];
      }
      ctx.putImageData(img, 0, 0);
      s.raf = any ? requestAnimationFrame(draw) : 0;
    };

    const btn = cv.parentElement;
    const add = (e) => {
      if (reduced() || !live.current) return;
      const r = cv.getBoundingClientRect();
      const cx = e.clientX - r.left, cy = e.clientY - r.top;
      const R = 30;                                   // a soft round blob
      for (let y = Math.max(0, (cy - R) | 0); y < Math.min(s.h, cy + R); y++) {
        for (let x = Math.max(0, (cx - R) | 0); x < Math.min(s.w, cx + R); x++) {
          const d = ((x - cx) / R) ** 2 + ((y - cy) / R) ** 2;
          if (d < 1) {
            const i = y * s.w + x;
            s.heat[i] = Math.min(1, s.heat[i] + 0.09 * (1 - d) ** 2);
          }
        }
      }
      if (!s.raf) s.raf = requestAnimationFrame(draw);
    };
    btn.addEventListener("pointermove", add);
    return () => { ro.disconnect(); btn.removeEventListener("pointermove", add); cancelAnimationFrame(s.raf); };
  }, [live]);

  return <canvas ref={ref} className="primary-nav__heat" aria-hidden="true" />;
}

function NavLink({ to, label, n, current, onGo, setRef }) {
  return (
    <a
      ref={setRef}
      href={`${import.meta.env.BASE_URL.replace(/\/$/, "")}${to}`}
      onClick={(e) => { e.preventDefault(); onGo(to); }}
      aria-current={current ? "page" : undefined}
      className="topnav__link"
    >
      <span className="topnav__label">{label}</span>
      <span className="topnav__num" aria-hidden="true">{n}</span>
    </a>
  );
}

export default function PrimaryNav() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const raw = pathname.replace(/\/+$/, "") || "/";
  const path = ALIAS[raw] || raw;
  const [target, setTarget] = useState(path);
  const [pill, setPill] = useState(null);
  const [moving, setMoving] = useState(false);
  const refs = useRef({});
  const navLive = useRef(true);

  useEffect(() => { setTarget(path); }, [path]);

  // Measure the pill from the target word.
  useLayoutEffect(() => {
    const place = () => {
      const el = refs.current[target];
      if (!el) return setPill(null);
      setPill({ x: el.offsetLeft, w: el.offsetWidth, h: 1, y: el.offsetTop + el.offsetHeight });
    };
    place();
    window.addEventListener("resize", place);
    document.fonts?.ready.then(place);
    return () => window.removeEventListener("resize", place);
  }, [target]);

  const go = (to) => {
    if (to === path) return;
    setTarget(to);
    if (reduced()) return navigate(to);
    setMoving(true);
    window.setTimeout(() => setMoving(false), SLIDE_MS * 1.6);
    window.setTimeout(() => navigate(to), SLIDE_MS);
  };

  // Keys 1 to 4 open the page with that number, same as clicking it.
  const goRef = useRef(go);
  useEffect(() => { goRef.current = go; });
  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (e.target.closest?.("input, textarea, select, [contenteditable]")) return;
      const link = /^[1-9]$/.test(e.key) && NAV_LINKS[Number(e.key) - 1];
      if (link) goRef.current(link.to);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <nav aria-label="Primary" className="topnav">
      <Heat live={navLive} />
      {pill && (
        <span
          className="topnav__pill"
          aria-hidden="true"
          data-moving={moving}
          style={{ transform: `translate(${pill.x}px, ${pill.y}px)`, width: pill.w, height: pill.h, "--slide-ms": `${SLIDE_MS}ms` }}
        />
      )}
      {NAV_LINKS.map(({ to, label }, i) => (
        <NavLink key={to} to={to} label={label} n={i + 1} current={target === to} onGo={go} setRef={(el) => { refs.current[to] = el; }} />
      ))}
    </nav>
  );
}
