// RailPage: the side-quest template, same layout as the AI Coding page.
// Column 1: sticky project text (SRI home, title, org, short story).
// Columns 2 to 4: the pictures, each as wide as its pixels allow, no captions.
import { useEffect, useState } from "react";
import { SriMark } from "../layout/PageShell";

// Span out of 6 tracks, from the picture's own width: small pictures stay
// small so they never blow up and pixelate.
function spanFor(w) {
  if (w >= 1200) return 6;
  if (w >= 440) return 3;
  return 2;
}

function Photo({ src, alt }) {
  const [w, setW] = useState(0);
  useEffect(() => {
    const img = new Image();
    img.onload = () => setW(img.naturalWidth);
    img.src = src;
  }, [src]);
  return (
    <figure className="rail-photo" style={{ gridColumn: `span ${w ? spanFor(w) : 3}` }}>
      <img src={src} alt={alt} decoding="async" style={w ? { maxWidth: w } : undefined} />
    </figure>
  );
}

export default function RailPage({ title, org, children, photos }) {
  return (
    <div className="stacks-grid ai150">
      <aside className="stacks-col stacks-col--1 ai150__rail">
        <div className="ai150__sri"><SriMark /></div>
        <div className="project-header">
          <div>
            <h1 className="project-header__headline">{title}</h1>
            <p className="project-header__org">{org}</p>
          </div>
        </div>
        <div className="ai150__about">{children}</div>
      </aside>
      <div className="ai150__flow rail-flow">
        {photos.map((p) => <Photo key={p.src} {...p} />)}
      </div>
    </div>
  );
}
