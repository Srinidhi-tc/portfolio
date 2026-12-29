// Home (interim layout): everything in columns 2 + 3, one stack.
//
// S/R/Iː sits in column 1, right aligned.
// Scroll 1: the fact-first bio (left, columns 2 + 3), icon links, eye links and the GitHub grid
//   (right, column 3).
// Scroll 2: Product + Design blocks, Work / Gallery (right), the projects one per row (right), the
//   theme toggle (right), then SF time, thanks and copyright (left, column 2).
// No header row and no footer on this page. Column 4 stays empty.
//
// Dormant content for this page lives in ./Home.dormant
// To revive a block, import its named export and render it.
import { useRef, useState } from "react";
import useGridSnap from "../components/layout/useGridSnap";
import { Link, useLocation } from "react-router-dom";
import { workSectionProjects } from "../data/workSectionProjects";
import { projectSummaries } from "../data/projectSummaries";
import { projectObjects } from "../data/projectObjects";
import { DESIGN_SYSTEM_URL, RESUME_URL } from "../data/links";
import IconLinks from "../components/ui/IconLinks";
import { SriMark } from "../components/layout/PageShell";
import GithubStack from "../components/ui/GithubStack";
import ThemeToggle from "../components/ui/ThemeToggle";
import SFClock from "../components/ui/SFClock";
import PrimaryLink from "../components/ui/PrimaryLink";
import { GalleryList } from "./Home.dormant";
import PrimaryNav from "../components/layout/PrimaryNav";
import InteractiveBioPreview, { PreviewStage, PreviewTrigger } from "../components/preview-cards";
import InstaxStack from "../components/ui/InstaxStack";
import logoMicrosoft from "../assets/logos/ms.svg";
import logoTacc from "../assets/logos/tacc.svg";
import logoStrabo from "../assets/logos/strabospot.png";
import logoTapd from "../assets/logos/tapd.png";
import logoDefenseark from "../assets/logos/defenseark.png";


// GitHub, LinkedIn and Email are square line icons (IconLinks).
// Resume and Design System stay as eye links, lighter than body text.
const CONTACT = [
  { label: "Resume", href: RESUME_URL },
  { label: "Design System", href: DESIGN_SYSTEM_URL },
];

// Paragraph 2: facts, the label in bold.
const FACTS = [
  { label: "", text: "I believe in data literacy." },
  { label: "", text: "Outside design, I love cheese, hikes and long drives." },
];

// Logo trail on the intro: one height, scrolling sideways, faded at both ends.
const TRAIL = [
  { id: "microsoft", src: logoMicrosoft, alt: "Microsoft Azure" },
  { id: "tacc", src: logoTacc, alt: "SGX3 (TACC)" },
  { id: "strabospot", src: logoStrabo, alt: "StraboSpot" },
  { id: "tapinto", src: logoTapd, alt: "TAPD-into-STEM" },
  { id: "defenseark", src: logoDefenseark, alt: "DefenseARK" },
];

function LogoTrail() {
  const row = (hidden) => (
    <ul className="logo-trail__row" aria-hidden={hidden || undefined}>
      {TRAIL.map((l) => (
        <li key={l.alt}>
          <PreviewTrigger id={l.id} decorative={hidden} className="preview-trigger--logo">
            <img className="home-logo" src={l.src} alt={hidden ? "" : l.alt} />
          </PreviewTrigger>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="logo-trail">
      <div className="logo-trail__track">{row(false)}{row(true)}</div>
    </div>
  );
}

// Work: in this order.
const WORK = [
  { id: "strabospot",         title: "StraboSpot" },
  { id: "microsoft",          title: "Azure" },
  { id: "ai-coding",          title: "Tutor" },
];

// Behind "More": shown once it is clicked.
const MORE = [
  { id: "defenseark",         title: "DefenseARK" },
  { id: "psychosis-literacy", title: "Psychosis" },
];

// Shown only when the ▴ next to the TACC object is opened.
const TUCKED = {};


const byId = (id) => workSectionProjects.find((p) => p.id === id);

// Headlines stack four words to a line.
function Meta({ text }) {
  const w = String(text).split(" ");
  const lines = [];
  for (let i = 0; i < w.length; i += 4) lines.push(w.slice(i, i + 4).join(" "));
  return <span className="home-item__meta">{lines.map((l, i) => <span key={i} style={{ display: "block" }}>{l}</span>)}</span>;
}

// The object replaces the project-name line only.
function ProjectName({ id, title }) {
  const src = projectObjects[id];
  if (!src) return <span className="home-item__title">{title}</span>;
  return <img className="home-item__object" src={src} alt={title} decoding="async" />;
}

// One project: object, then its one-line title, right aligned.
function Item({ id, title, meta, tucked }) {
  const p = byId(id);
  const [open, setOpen] = useState(false);
  if (!tucked) {
    return (
      <div className="stack stack--small stack--right home-v2__right">
        <Link to={p.to} className="home-item__link">
          <ProjectName id={id} title={title} />
          <Meta text={meta} />
        </Link>
      </div>
    );
  }
  // A project with a second client tucked under it (TACC -> StraboSpot, both
  // SGX3). The ▴ next to the object opens it: object + title, same as above.
  const t = byId(tucked.id);
  return (
    <div className="stack stack--small stack--right home-v2__right">
      <div className="home-item__objrow">
        <button
          type="button"
          className={"home-item__tuck" + (open ? " home-item__tuck--open" : "")}
          aria-expanded={open}
          aria-controls={`tucked-${tucked.id}`}
          aria-label={open ? `Hide ${tucked.title}` : `Show ${tucked.title}, the other SGX3 client`}
          onClick={() => setOpen((o) => !o)}
        >
          <span aria-hidden="true">▴</span>
        </button>
        <Link to={p.to} className="home-item__link" tabIndex={-1} aria-hidden="true">
          <ProjectName id={id} title={title} />
        </Link>
      </div>
      <Link to={p.to} className="home-item__link">
        <Meta text={meta} />
      </Link>
      {open && (
        <Link to={t.to} id={`tucked-${tucked.id}`} className="home-item__link home-item__tucked">
          <ProjectName id={tucked.id} title={tucked.title} />
          <Meta text={projectSummaries[tucked.id].headline} />
        </Link>
      )}
    </div>
  );
}

export default function Home() {
  const { pathname } = useLocation();
  const [more, setMore] = useState(false);
  const footRef = useRef(null);
  useGridSnap(footRef, [pathname, more]);
  const path = pathname.replace(/\/+$/, "") || "/";
  const view = path === "/work" ? "work" : (path === "/gallery" || path === "/side-quests") ? "side-quests" : path === "/about" ? "about" : "intro";
  const list = WORK.map((w) => ({ ...w, meta: projectSummaries[w.id].headline, tucked: TUCKED[w.id] }));

  return (
    <div className="stacks-grid home-v2">
      {/* S/R/Iː: column 1, right aligned. */}

      <div className="home-v2__col">
        <PrimaryNav />
        {/* Sri: name, positioning, logo trail. */}
        {view === "intro" && (
        <section className="home-v2__fold home-hero" aria-label="Intro">
          <InteractiveBioPreview>
            <h1 className="home-hero__name"><PreviewTrigger id="srinidhi">Srinidhi Chakravarthy</PreviewTrigger></h1>
            <div className="home-hero__body">
              <p className="home-hero__line">
                A <strong>Product Designer</strong> grounded in{" "}
                <PreviewTrigger id="psychology" className="preview-trigger--word">psychology</PreviewTrigger>,{" "}
                <PreviewTrigger id="statistics" className="preview-trigger--word">statistics</PreviewTrigger>, and{" "}
                <PreviewTrigger id="code" className="preview-trigger--word">code</PreviewTrigger>.
              </p>
              <div className="home-hero__trail">
                <p className="home-v2__label home-hero__label">Shipped Across</p>
                <LogoTrail />
              </div>
              <PreviewStage className="home-hero__stage" />
            </div>
          </InteractiveBioPreview>
        </section>
        )}

        {(view === "intro" || view === "work") && (
        <section className="home-v2__work" aria-label="Work">
          {view === "intro" && <h2 className="home-v2__right home-v2__label">Work</h2>}
          {list.map(({ id, title, meta, tucked }) => (
            <Item key={id} id={id} title={title} meta={meta} tucked={tucked} />
          ))}
          <div className="home-v2__right">
            <button
              type="button"
              className="home-more"
              aria-expanded={more}
              onClick={() => setMore((m) => !m)}
            >
              {more ? "Less" : "More"}
            </button>
          </div>
          {more && MORE.map(({ id, title }) => (
            <Item key={id} id={id} title={title} meta={projectSummaries[id].headline} />
          ))}
        </section>
        )}

        {(view === "intro" || view === "side-quests") && (
        <section className="home-v2__work" aria-label="Side Quests">
          {view === "intro" && <h2 className="home-v2__right home-v2__label">Side Quests</h2>}
          <div className="home-v2__wide home-quests__line">
            <p>I love to build things and watch them go from nothing to self-sustaining systems. Alongside multiple product design projects, I served as president of PGSO, a student-run HCI conference planning group at Purdue University.</p>
            <p>Since 2017, after my undergrad in psychology, I've volunteered with several mental health organizations, working with healthcare professionals and students. It has helped me understand, at a grassroots level, how people perceive and use tech products.</p>
          </div>
          <GalleryList />
        </section>
        )}

        {(view === "intro" || view === "about") && (
        <section className="home-v2__fold home-about-v3" aria-label="About">
          {view === "intro" && <h2 className="home-v2__right home-v2__label">About</h2>}
          <div className="home-v2__wide home-v2__instax">
            <InstaxStack />
          </div>
          <div className="home-bio stack home-v2__wide">
            <p>
              I started in psychology, with a BS, and found my way to design through research. I gained product knowledge at a NY-based startup. Then I did my MS in UX at Purdue, interned in several product design and management roles along the way. I believe life changes when we reach out to more people, and listen with no judgements. Feel free to reach out on LinkedIn or email.
            </p>
            <ul className="home-facts">
              {FACTS.map(({ label, text }) => (
                <li key={text}>{label && <strong>{label}</strong>} {text}</li>
              ))}
            </ul>
          </div>
        </section>
        )}

        <section className="home-v2__foot" aria-label="Footer" ref={footRef}>
          <div className="stack stack--small home-v2__left home-v2__end">
            <ThemeToggle />
            <SFClock />
            <p className="site-footer__title">Thanks for stopping by</p>
            <p className="site-footer__copy">© 2026 Srinidhi Chakravarthy. All rights reserved.</p>
          </div>
          <ul className="stack stack--small stack--right home-v2__right home-v2__links">
            <li><IconLinks /></li>
            {CONTACT.map(({ label, href }) => (
              <li key={label}>
                <PrimaryLink href={href} className="primary-link--light">{label}</PrimaryLink>
              </li>
            ))}
            <li><GithubStack /></li>
          </ul>
        </section>
      </div>
    </div>
  );
}
