// IconLinks: GitHub, LinkedIn and Email as small matrices, the same blocks
// as the sun / moon: 12 x 12 cells, 3px squares on a 4px pitch (48px box).
// Each glyph is rasterised to 12 x 12 and every cell it covers is drawn in
// the link colour.
import { useEffect, useRef } from "react";
import { GITHUB_URL } from "./GithubStack";
import { LINKEDIN_URL, EMAIL_URL } from "../../data/links";

const CELLS = 12;
const PITCH = 4;
const BLOCK = 3;

// Filled glyphs on a 24-unit box.
const GLYPHS = {
  GitHub: '<path fill="#000" fill-rule="evenodd" d="M12 1C5.92 1 1 5.92 1 12c0 4.86 3.15 8.98 7.52 10.44.55.1.75-.24.75-.53v-1.86c-3.06.66-3.71-1.48-3.71-1.48-.5-1.27-1.22-1.61-1.22-1.61-1-.68.08-.67.08-.67 1.1.08 1.68 1.13 1.68 1.13.98 1.69 2.58 1.2 3.21.92.1-.71.38-1.2.7-1.47-2.44-.28-5.01-1.22-5.01-5.44 0-1.2.43-2.18 1.13-2.95-.11-.28-.49-1.4.11-2.91 0 0 .92-.3 3.02 1.13a10.5 10.5 0 0 1 5.5 0c2.1-1.42 3.02-1.13 3.02-1.13.6 1.51.22 2.63.11 2.91.7.77 1.13 1.75 1.13 2.95 0 4.23-2.58 5.16-5.03 5.43.39.34.75 1.01.75 2.04v3.03c0 .29.2.64.76.53A11 11 0 0 0 23 12C23 5.92 18.08 1 12 1Z"/>',
  LinkedIn: '<path fill="#000" fill-rule="evenodd" d="M0 0H24V24H0Z M4 10H8V20H4Z M4 4H8V8H4Z M10 10H14V20H10Z M14 10H20V14H14Z M16 14H20V20H16Z"/>',
  Email: '<path fill="none" stroke="#000" stroke-width="4" d="M2 4H22V20H2Z M2 5L12 13L22 5"/>',
};

function cellsOf(glyph) {
  return new Promise((ok) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${CELLS}" height="${CELLS}">${glyph}</svg>`;
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = CELLS; c.height = CELLS;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, CELLS, CELLS);
      const d = ctx.getImageData(0, 0, CELLS, CELLS).data;
      ok(Array.from({ length: CELLS * CELLS }, (_, i) => d[i * 4 + 3] / 255));
    };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  });
}

function MatrixIcon({ name }) {
  const ref = useRef(null);
  useEffect(() => {
    let alive = true;
    const cv = ref.current;
    let cells = null;
    const draw = () => {
      if (!cells || !cv) return;
      const size = CELLS * PITCH;
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      cv.width = size * dpr; cv.height = size * dpr;
      const ctx = cv.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);
      ctx.fillStyle = getComputedStyle(cv).color;
      cells.forEach((a, i) => {
        if (a < 0.35) return;
        ctx.globalAlpha = Math.min(1, 0.35 + a);
        ctx.fillRect((i % CELLS) * PITCH, Math.floor(i / CELLS) * PITCH, BLOCK, BLOCK);
      });
    };
    cellsOf(GLYPHS[name]).then((c) => { if (alive) { cells = c; draw(); } });
    // Redraw when the theme changes the link colour.
    const mo = new MutationObserver(draw);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => { alive = false; mo.disconnect(); };
  }, [name]);
  return <canvas ref={ref} className="icon-links__matrix" width={CELLS * PITCH} height={CELLS * PITCH} aria-hidden="true" />;
}

const LINKS = [
  { label: "GitHub", href: GITHUB_URL, external: true },
  { label: "LinkedIn", href: LINKEDIN_URL, external: true },
  { label: "Email", href: EMAIL_URL, external: false },
];

export default function IconLinks() {
  return (
    <ul className="icon-links" aria-label="GitHub, LinkedIn and email">
      {LINKS.map(({ label, href, external }) => (
        <li key={label}>
          <a
            href={href}
            className="icon-links__link"
            aria-label={label}
            target={external ? "_blank" : undefined}
            rel={external ? "noopener noreferrer" : undefined}
          >
            <MatrixIcon name={label} />
          </a>
        </li>
      ))}
    </ul>
  );
}
