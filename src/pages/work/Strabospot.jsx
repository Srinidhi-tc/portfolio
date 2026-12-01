import React from "react";
import PrimaryLink from "../../components/ui/PrimaryLink";
import Sgx3Toggle from "../../components/work/Sgx3Toggle";
import { ProjectHeader } from "../../components/work/ProjectSummary";
import CaseStudyGrid, { Ledger, Prose, Stacks } from "../../components/layout/CaseStudyGrid";
import SlideDeck, { arrange } from "../../components/work/SlideDeck";

import str5 from "../../assets/str5.jpg";
import str6 from "../../assets/str6.jpg";
import str7 from "../../assets/str7.jpg";
import str8 from "../../assets/str8.jpg";
import str11 from "../../assets/str11.jpg";
import str13 from "../../assets/str13.jpg";
import str14 from "../../assets/str14.jpg";
import str15 from "../../assets/str15.jpg";
import str16 from "../../assets/str16.jpg";
import str17 from "../../assets/str17.jpg";
import str18 from "../../assets/str18.jpg";
import str19 from "../../assets/str19.jpg";
import str20 from "../../assets/str20.jpg";
import straboCover from "../../assets/work-strabospot.webp";

const label = {
  fontSize: "var(--type-base)",
  fontWeight: "var(--weight-regular)",
  color: "var(--text-secondary)",
  margin: 0,
};

const body = {
  fontSize: "var(--type-base)",
  lineHeight: "var(--leading-body)",
  color: "var(--text-secondary)",
  margin: 0,
  maxWidth: 690,
};

const slideBase = {
  width: "100%",
  display: "block",
  borderRadius: "var(--radius)",
  background: "var(--surface-2)",
};


function Hero() {
  return (
    <header style={{ marginBottom: "var(--padding-big)" }}>
      <ProjectHeader id="strabospot" live="https://strabospot.org">
        Shipped a visual-first redesign of the search, map, and sharing surfaces across the geoscience data platform used by 12,000+ geologists in the field
      </ProjectHeader>
    </header>
  );
}

function RoleAtTop() {
  const items = CREDITS;
  return (
    <section style={{ marginBottom: "var(--padding-big)" }}>
      <Ledger items={items} />
    </section>
  );
}

const CREDITS = [
    ["Role", "Discovery Lead (UX Consulting), SGX3 Science Gateways"],
    ["Context", "Timeline: Aug 2025 – Dec 2025. StraboSpot geospatial data platform."],
    ["Client", "Doug, StraboSpot leadership. Faculty advisor: Paul Parsons, Purdue."],
    ["Team", "Martin Claire (StraboSpot engineering), Linh Pham, Strim Claire"],
    ["Tools", "Figma, heuristic evaluation (Nielsen's ten), contextual inquiry protocols, Google Workspace for stakeholder deliverables"],
];

const CHAPTERS = [
  { id: "context",  label: "Context" },
  { id: "problem",  label: "Problem" },
  { id: "tradeoff", label: "Tradeoff" },
  { id: "solution", label: "Solution" },
  { id: "impact",   label: "Impact" },
  { id: "deck",     label: "Client deck" },
];

function Section({ id, title, children }) {
  return (
    <section id={id}>
      <h2 style={{ margin: "0 0 var(--padding-small)", fontSize: "var(--type-base)", lineHeight: "var(--leading-heading)", fontWeight: "var(--weight-bold)" }}>
        {title}
      </h2>
      {children}
    </section>
  );
}

function P({ children }) {
  return <p style={{ ...body, marginBottom: "var(--padding-small)" }}>{children}</p>;
}

// Label (bold) and description per item; a null label renders the text alone.
function Bullets({ items }) {
  return <Stacks items={items} />;
}

// Stack of slides with the page's usual spacing between them.
function Slides({ children }) {
  return <div style={{ display: "grid", gap: "var(--padding-small)", marginTop: "var(--padding-small)" }}>{children}</div>;
}

function Slide({ src, number, caption }) {
  return (
    <figure style={{ margin: 0 }}>
      <img src={src} alt={`StraboSpot client deck slide ${number}`} style={slideBase} />
      <figcaption
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: "var(--padding-small)",
          paddingTop: "var(--padding-small)",
          color: "var(--text-secondary)",
          fontSize: "var(--type-base)",
          lineHeight: "var(--leading-subheading)"
        }}
      >
        {caption ? <span style={{ textAlign: "left", maxWidth: 520, fontSize: "var(--type-caption)", fontWeight: "var(--weight-thin)" }}>{caption}</span> : null}
      </figcaption>
    </figure>
  );
}

function EvidenceLinks() {
  const links = [
    ["View Figma design file", "https://www.figma.com/design/8UaP0xVxXyXx0FzdMHae9e/Strabospot?node-id=0-1&p=f"],
  ];

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "var(--padding-small)",
        marginTop: "var(--padding-small)",
        marginBottom: 0
      }}
    >
      {links.map(([text, href]) => (
        <PrimaryLink key={text} href={href}>{text}</PrimaryLink>
      ))}
    </div>
  );
}

const DECK = [
  { object: true, src: straboCover, alt: "StraboSpot laptop mockup" },
  { content: <><h3 className="deck__title">Credits</h3><Ledger items={CREDITS} /></> },
    { src: str5, alt: "StraboSpot client deck slide 5", caption: "Audit method: I scoped the heuristic review to find the single lever that would move adoption." },
    { src: str6, alt: "StraboSpot client deck slide 6", caption: "Map view audit, visual clutter and technical naming on a surface geologists actually use for visual orientation. The misalignment the project turned on." },
    { src: str7, alt: "StraboSpot client deck slide 7", caption: "Search filter audit, dense results, restart friction, unexpected navigation. Search was the scaling bottleneck disguised as a UX problem." },
    { src: str8, alt: "StraboSpot client deck slide 8", caption: "All Strabo Data audit, the same query returning different results across contexts. Scaling the data model required unifying the search layer first." },
    { src: str11, alt: "StraboSpot client deck slide 11", caption: "Interview key findings, geologists are visual professionals. They orient to rock color, image previews, and shareable artifacts. The product led with text." },
    { src: str13, alt: "StraboSpot client deck slide 13", caption: "Proposed search surface, map-first, with image previews, filters, bookmarks, help. The hook that drives retention sits above the fold." },
    { src: str14, alt: "StraboSpot client deck slide 14", caption: "Unified navigation between maps, one mental model across contexts, so switching surfaces preserves state. The groundwork for a scalable search layer." },
    { src: str15, alt: "StraboSpot client deck slide 15", caption: "Gallery and document pipeline, image gallery, ownership, and credits adjacent to the generator. Sharing becomes a built-in action." },
    { src: str16, alt: "StraboSpot client deck slide 16", caption: "Unified search tool ▴ map view, the shared surface, lighter in code, extensible to new data types without reinventing the layer." },
    { src: str17, alt: "StraboSpot client deck slide 17", caption: "Map detail, visibility, zoom behaviour, base-map controls. Expert tolerances for density, respected on a surface tuned for new-user conversion." },
    { src: str18, alt: "StraboSpot client deck slide 18", caption: "Search bar, image filters, map/list toggle, color-aware sorting. One component, three contexts, no re-invention per surface." },
    { src: str19, alt: "StraboSpot client deck slide 19", caption: "List view, sortable results with image preview. Users scan images to find what they need." },
    { src: str20, alt: "StraboSpot client deck slide 20", caption: "List detail, image preview before opening on the map. The one-tap return pattern that lets geologists scan a trip before committing." },
];

const STORY = [
  { id: "problem", content: <div className="deck__text">
    <h3 className="deck__title">Problem</h3>
    <Prose>
          <P>Five expert interviews and a heuristic pass surfaced one pattern underneath the surface issues:</P>
          </Prose>
    <Bullets items={[
      ["Buried visual value", "geologists mainly use StraboSpot to see images of rocks and field sites, generate shareable documents, and share work with peers. These behaviors were buried behind text-heavy maps and dense data tables."],
      ["Scaling cap in the search layer", "the search engine was built for one product and couldn't be reused; extending search to more data types required reinventing the layer for each one."],
    ]} />
  </div> },
  { content: <div className="deck__text">
    <h3 className="deck__title">Problem</h3>
    <Bullets items={[
      ["No viral loop", "the artifacts geologists produced (field trip documents, image galleries) could not be shared cleanly outside the tool."],
      ["Text-first interface for a color-first user", "geologists are visual professionals; they orient to rock color, field color, map color. The product led with text labels."],
    ]} />
  </div> },
  { id: "tradeoff", content: <div className="deck__text">
    <h3 className="deck__title">Tradeoff</h3>
    <Prose>
          <P>I didn't stop at cleaning the interface. I asked where visual priority should outweigh expert density, and where it shouldn't.</P>
          </Prose>
    <Bullets items={[
      ["Image-first versus text-first", "new users convert on visual recognition; experts fall back on text labels. Map and image previews lead; text-dense tables remain available but recede."],
      ["Virality versus restriction", "field trip documents are inherently shareable, but field data has restricted scientific value. I made sharing permissioned by default."],
    ]} />
  </div> },
  { id: "solution", content: <div className="deck__text">
    <h3 className="deck__title">Solution</h3>
    <Prose>
          <P>Three shipped shifts carried the strategy:</P>
          </Prose>
    <Bullets items={[
      ["Map-first landing", "the search surface opens on the map, with image previews, so the first impression is the visual payload geologists come back for."],
      ["Image-based filters and unified search", "one search layer, lighter in code, with filters that match how geologists actually look for things (image type, rock color, field site, date range)."],
    ]} />
  </div> },
  { content: <div className="deck__text">
    <h3 className="deck__title">Solution</h3>
    <Bullets items={[
      ["Gallery-to-document pipeline", "the image gallery sits adjacent to the field-trip document generator; a user can scroll a trip, select images, and produce the shareable artifact in the same flow. The artifact routes to classes, peers, and LinkedIn directly."],
      ["Shipped once, consumed everywhere", "one unified search engine, extensible to any new data type without reinventing the layer per feature. The gallery-to-document pipeline uses the same pattern for classroom sharing, peer review, and LinkedIn posts."],
    ]} />
  </div> },
  { id: "impact", content: <div className="deck__text">
    <h3 className="deck__title">Impact</h3>
    <Bullets items={[
      [null, <>All <strong>eight recommendations adopted</strong> by the StraboSpot stakeholder and engineering clients</>],
      [null, "Prioritized by the StraboSpot team into their roadmap for the following quarter"],
      [null, <><strong>Unified search layer</strong> reduces per-feature search engineering to one shared pipeline, the groundwork for scaling to new data types without rebuilding</>],
    ]} />
  </div> },
  { content: <div className="deck__text">
    <h3 className="deck__title">Impact</h3>
    <Bullets items={[
      [null, <><strong>Shareable document pipeline</strong> opens a viral loop, geologists sharing field trips to classes, peers, and LinkedIn, pulling new users in through the documents they share</>],
      [null, <>Framework <strong>reusable across adjacent science-gateway tools</strong> in the SGX3 portfolio</>],
    ]} />
    <Prose>
          <P>
            I didn't add new features to drive growth. What I did was surface what users already loved doing and make it easy to share. The brief was adoption, measured in new users retained and documents shared outward.
          </P>
          </Prose>
  </div> },
];

export default function StraboSpot() {
  return (
    <CaseStudyGrid chapters={CHAPTERS}>
      <Sgx3Toggle active="strabospot" />
      <Hero />
      <EvidenceLinks />

      <main style={{ display: "flex", flexDirection: "column", gap: "var(--padding-big)" }}>
        <Section id="context" title="Context">
          <Prose>
          <P>
            StraboSpot is a geospatial data platform used by over 12,000 geologists to document and interpret field observations. Over a decade of expert use, it had accumulated analytical depth that most new users never discovered. The platform served its loyal base; its growth curve was flat.
          </P>
          <P>
            The engagement was discovery and validation research. The ask: find the lever that would scale adoption and retention beyond the existing expert cohort.
          </P>
          </Prose>
        </Section>





        <Section id="deck" title="Client deck">
          <SlideDeck label="StraboSpot client deck" slides={arrange(DECK, STORY, [["problem", [str5, str6, str7, str8]], ["tradeoff", [str11]], ["solution", [str13, str14, str15, str16, str17, str18, str19, str20]]])} />
        </Section>
      </main>

      <style>{`
        @media (max-width: 760px) {
          .str-role-grid {
            grid-template-columns: 1fr !important;
          }
        }

        @media (max-width: 640px) {
          body {
            overflow-x: hidden;
          }
        }
      `}</style>
    </CaseStudyGrid>
  );
}
