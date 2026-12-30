// Microsoft.jsx ... Azure Health Models case study (final version)
//
// Images needed in src/assets/:
//   mic6.jpg, mic7.jpg, mic74.jpg, mic75.jpg, mic76.jpg, mic77.jpg, mic78.jpg  (project slides)
//   mic-team.jpg    (team presenting the design recommendation ... hero background)
//   mic-email.png   (Geoffrey Lentner research email ... blur his email address first)
//   mic-sketch.jpg  (interview note-taking sketches)
//   mic-call.jpg    (video call interview photo)
//   mic-wcag.svg    (WCAG trade-off slide)
//
// Before publishing: confirm the spelling of "Priyank Wilkins" and add Alyssa Berger's role.

import { useLayoutEffect, useRef } from "react";
import { ProjectHeader } from "../../components/work/ProjectSummary";
import CaseStudyGrid, { Ledger, Prose } from "../../components/layout/CaseStudyGrid";
import { SriMark } from "../../components/layout/PageShell";
import { AzStyles } from "./azureKit";
import { Card00, Card01, Card02, Card03 } from "./AzureCardsA";
import { Card04, Card05, Card06, Card07 } from "./AzureCardsB";
import { Card08, Card09, Card10, Card11 } from "./AzureCardsC";
import SlideDeck from "../../components/work/SlideDeck";
import mic6      from "../../assets/mic6.jpg";
import mic7      from "../../assets/mic7.jpg";
import mic74     from "../../assets/mic74.jpg";
import mic75     from "../../assets/mic75.jpg";
import mic76     from "../../assets/mic76.jpg";
import mic77     from "../../assets/mic77.jpg";
import mic78     from "../../assets/mic78.jpg";
import micTeam   from "../../assets/mic-team.jpeg";
import micEmail  from "../../assets/mic-email.jpeg";
import micCall   from "../../assets/mic-call.jpeg";
import micWcag   from "../../assets/mic-wcag.svg";

const lbl  = { fontSize:"var(--type-base)", fontWeight:"var(--weight-regular)", color:"var(--text-secondary)", margin:0 };
const bd   = { fontSize:"var(--type-base)", lineHeight:"var(--leading-body)", color:"var(--text-secondary)", margin:0, maxWidth:680 };

function Slide({ src, caption }) {
  return (
    <figure style={{ margin:"0 0 var(--padding-small)" }}>
      <img src={src} alt={caption || ""} loading="lazy"
           style={{ width:"100%", display:"block", borderRadius:"var(--radius)", background:"var(--surface-2)" }} />
      {caption && (
        <figcaption style={{ marginTop:"var(--padding-small)", textAlign:"left", fontSize:"var(--type-caption)", fontWeight:"var(--weight-thin)", color:"var(--text-secondary)", lineHeight:"var(--leading-body)" }}>{caption}</figcaption>
      )}
    </figure>
  );
}

function P({ children }) {
  return <p style={{ ...bd, marginBottom:"var(--padding-small)" }}>{children}</p>;
}

const CHAPTERS = [
  { id: "collaboration", label: "Collaboration" },
  { id: "deck",          label: "Stakeholder deck" },
];

function Section({ id, title, children }) {
  return (
    <section id={id} style={{ marginBottom:"var(--padding-big)" }}>
      <div style={{ marginBottom:"var(--padding-small)", maxWidth:720 }}>
        <h2 style={{ margin:"0 0 var(--padding-small)", fontSize:"var(--type-base)", lineHeight:"var(--leading-heading)", color:"var(--text-primary)", fontWeight: "var(--weight-bold)" }}>
          {title}
        </h2>
      </div>
      {children}
    </section>
  );
}

const CREDITS = [
          ["Industry partners", <>Callum Collin<br />Martin Simecek<br />Microsoft Azure</>],
          ["Project leads", <>Prof. Nancy Rasche<br />Prof. Shobhan Shah<br />Purdue University</>],
          ["Tools", "Figma ▴ Azure Portal ▴ WCAG 2.1 Audit"],
          ["Purdue UX team", <>Sri Chakravarthy ( everything shown in case study here ▴ Entity Visual Design, and AI Ops<br />
            Alyssa Berger ▴ Accessibility <br />
            Natalie Falzone ▴ Competitor Analysis<br />
            Norah Miller ▴ Heuristics and Timestamps Visual<br />
            Priscilla Tam ▴ Icons, and Hover States<br />
            Ashmi Roy ▴ Health Status Graphs<br />
            Ani Berry ▴ Drag and Select motion animation</>],];

const DECK = [
  { src: micTeam, alt: "The Purdue UX team presenting to Microsoft Azure" },
  { content: <><h3 className="deck__title">Credits</h3><Ledger items={CREDITS} /></> },
  { src: mic6, caption: "Azure Health Models: the enterprise surface SRE engineers monitor at scale, and the one where every change ran through a 4–12 week compliance review." },
  { src: mic7, caption: "Azure Monitor baseline: the inherited surface showing error rates, resolution speed, log density, and real-time alerts. I didn't replace it. I made it easier to read." },
  { src: mic74, caption: "Observed workflow: Joel clicks every box, holds signal counts and thresholds in memory, then prioritizes. The pattern across every SRE interviewed." },
  { src: mic75, caption: "Pain point one: the signal panel opens without showing which entity is selected or what has been saved. Context dissolves as the engineer edits multiple boxes." },
  { src: mic76, caption: "Pain point two: plain icons on every box. A healthy box and a failing box look identical. The system was passing information through text labels alone." },
  { src: micEmail, caption: "Research outreach to Geoffrey Lentner, Purdue RCAC: five SRE sessions that grounded the pain-point taxonomy." },
  { src: micCall, caption: "Remote interview with SRE engineers: the research input that identified where the compliance window and the alignment gap compounded." },
  { src: mic77, caption: "Iteration: plain cards and double-click state (left) versus radial status indicators for root-cause entities (right). The right side introduces one visual token the whole surface can share." },
  { src: micWcag, caption: "Accessibility pass. Contrast ratios against white, deuteranopia simulation, and the final proposal: status symbols plus number plus a darker orange (#B35900). I did this before compliance review, as a precondition." },
  { src: mic78, caption: "Shipped solution: radial status rings (3/4, 4/4) on every entity card, with button order aligned across Add New, New Signal, Save. One visual language, legible from executive overview to engineer deep-dive." },
];

// The left column links to four groups of cards, by the first card in each.
const GROUPS = [
  ["az0", "00", "Alert Storms into Entity Models"],
  ["az4", "04", "Signal Cost Guardrails"],
  ["az8", "08", "Edge States: SLA Escalations"],
  ["az11", "11", "Revenue Funnel Impact"],
  ["priority-matrix", "12", "Priority Matrix"],
];

// Column 1: the project text, sticky beside the cards (same layout as AI Coding and StraboSpot).
function Rail() {
  const jump = (id) => (e) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  // The intro can be taller than the screen: let the column scroll until its end shows, then hold it there,
  // so the links stay in reach beside every card. Phones are not sticky and ignore this.
  const rail = useRef(null);
  useLayoutEffect(() => {
    const el = rail.current;
    const place = () => { el.style.top = `${Math.min(48, window.innerHeight - el.offsetHeight - 24)}px`; };
    const size = new ResizeObserver(place);
    size.observe(el);
    window.addEventListener("resize", place);
    return () => { size.disconnect(); window.removeEventListener("resize", place); };
  }, []);
  return (
    <aside ref={rail} className="stacks-col stacks-col--1 ai150__rail" style={{ maxHeight: "none", overflow: "visible" }}>
      <div className="ai150__sri"><SriMark /></div>
      <ProjectHeader id="microsoft" impact={false} />
      <div className="ai150__about">
        <p>
          Modernizing legacy cloud observability into a unified, OpenTelemetry-native health model meant competing directly against Datadog and Dynatrace inside an Azure cloud ecosystem surpassing <a style={{ color: "var(--text-primary)", textDecoration: "underline", textUnderlineOffset: 3 }} href="https://finance.yahoo.com/technology/articles/microsoft-just-shared-azure-actual-215832452.html" target="_blank" rel="noopener noreferrer">$100B in annual revenue and $33.2B in quarterly revenue</a>, where fragmented portal workflows and multi-million-dollar SLA breach risks drive enterprise churn.
        </p>
        <p>
          Because the launch scope was massive, our design and engineering team practiced strict modular ownership across parallel streams while navigating leadership shifts and 4–12 week compliance reviews over five months. I acted as the connective tissue across roadmap alignments and priority-matrix exercises with engineering, so we shipped high-volume iterations on schedule without dropping design quality.
        </p>
        <p>
          Within that shared team launch, I owned the end-to-end entity creation and editing flow, anchoring it in monetization and signal-expansion funnels. To other workflows I contributed reusable tokens, SRE contextual inquiry, radial health indicators, the SLA phone-alert flow, and the Add New Signal interaction. This helped the team inherit Azure Monitor primitives and turn dense telemetry into sub-second incident decisions.
        </p>
        <p>
          (On request, happy to share links to my teammates’ work across the adjacent problems in observability streams.)
        </p>
      </div>
      <nav className="ai150__jump" aria-label="Cards">
        {GROUPS.map(([id, num, label]) => (
          <a key={id} href={`#${id}`} onClick={jump(id)}><span className="ai150__num">{num}</span> {label}</a>
        ))}
      </nav>
      <p style={{ margin: 0, fontSize: "var(--type-caption)", lineHeight: "var(--space-m)", color: "var(--text-secondary)" }}>Figures inside the cards are sample data.</p>
    </aside>
  );
}

export default function Microsoft() {
  return (
    <>
      <AzStyles />
      <div className="stacks-grid ai150">
        <Rail />
        <div className="ai150__flow az-cards">
          <Card00 /><Card01 /><Card02 /><Card03 />
          <Card04 /><Card05 /><Card06 /><Card07 />
          <Card08 /><Card09 /><Card10 /><Card11 />
        </div>
      </div>

      {/* How the work shipped, and the stakeholder deck. */}
      <section id="priority-matrix" className="ai150-appendix" aria-labelledby="priority-matrix-title">
        <div className="stacks-grid ai150-appendix__head">
          <h2 id="priority-matrix-title" className="stacks-col stacks-col--x ai150-appendix__title">
            Priority Matrix
          </h2>
        </div>
    <CaseStudyGrid chapters={CHAPTERS}>

      <Section id="collaboration" title="Shipping High Volume Inside a 12-Week Compliance Gate">
        <Prose>
        <P>
          To keep our GA launch on schedule across five months of shifting leadership, I co-led weekly priority-matrix triage with engineering to sequence entity CRUD and signal-monetization flows ahead of compliance lock.
        </P>
        <P>
          Dividing our massive scope into clear, modular streams kept handoffs friction-free. This helped the team ship individual end-to-end core flows fast while partnering closely with the engineers who owned adjacent observability surfaces.
        </P>
        </Prose>
      </Section>

      <Section id="deck" title="Stakeholder deck">
        <SlideDeck label="Azure stakeholder deck" slides={DECK} />
      </Section>

      <style>{`
        @media (max-width: 720px) {
          .mic-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </CaseStudyGrid>
      </section>
    </>
  );
}
