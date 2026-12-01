// PsychosisLiteracy.jsx
// Images: name your slides cap1.jpg → cap33.jpg and place in src/assets/
// Only key slides are used, not all 33 are shown

import CodeSnippet from "../../components/work/CodeSnippet";
import { ProjectHeader } from "../../components/work/ProjectSummary";
import SlideDeck, { arrange } from "../../components/work/SlideDeck";
import { projectObjects } from "../../data/projectObjects";
import { projectSummaries } from "../../data/projectSummaries";
import CaseStudyGrid, { Ledger, Prose, Stacks } from "../../components/layout/CaseStudyGrid";
import cap2  from "../../assets/cap2.jpg";
import cap9  from "../../assets/cap9.jpg";
import cap14 from "../../assets/cap14.jpg";
import cap15 from "../../assets/cap15.jpg";
import cap16 from "../../assets/cap16.jpg";
import cap18 from "../../assets/cap18.jpg";
import cap19 from "../../assets/cap19.jpg";
import cap20 from "../../assets/cap20.jpg";
import cap21 from "../../assets/cap21.jpg";
import cap22 from "../../assets/cap22.jpg";
import cap23 from "../../assets/cap23.jpg";
import cap24 from "../../assets/cap24.jpg";
import cap25 from "../../assets/cap25.jpg";
import cap27 from "../../assets/cap27.jpg";
import cap31 from "../../assets/cap31.jpg";


const label = {
  fontSize: "var(--type-base)", fontWeight: "var(--weight-regular)", color: "var(--text-secondary)", margin: 0,
};
const body = {
  fontSize: "var(--type-base)", lineHeight: "var(--leading-body)", color: "var(--text-secondary)", margin: 0, maxWidth: 680,
};
const slideImg = {
  width: "100%", display: "block", borderRadius: "var(--radius)",
  background: "var(--surface-2)",
};

function Section({ id, title, children }) {
  return (
    <section id={id} style={{ marginBottom: "var(--padding-big)" }}>
      <div style={{ marginBottom: "var(--padding-small)", maxWidth: 720 }}>
        <h2 style={{ margin: "0 0 var(--padding-small)", fontSize: "var(--type-base)", lineHeight: "var(--leading-heading)", color: "var(--text-primary)", fontWeight: "var(--weight-bold)" }}>
          {title}
        </h2>
      </div>
      {children}
    </section>
  );
}

// Placeholder text only, the real value never reaches the DOM.
function Redact({ children }) {
  return (
    <span aria-label="redacted" style={{ filter: "blur(4px)", userSelect: "none" }}>
      {children}
    </span>
  );
}

function Slide({ src, caption, alt }) {
  return (
    <figure style={{ margin: "0 0 var(--padding-small)" }}>
      <img src={src} alt={alt ?? (typeof caption === "string" ? caption : "")} style={slideImg} />
      {caption && (
        <figcaption style={{ marginTop: "var(--padding-small)", textAlign: "left", fontSize: "var(--type-caption)", fontWeight: "var(--weight-thin)", color: "var(--text-secondary)", lineHeight: "var(--leading-subheading)" }}>
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

function P({ children }) {
  return <p style={{ ...body, marginBottom: "var(--padding-small)" }}>{children}</p>;
}

// Label (bold) and description per item; a null label renders the text alone.
function Bullets({ items }) {
  return <Stacks items={items} />;
}

const CHAPTERS = [
  { id: "context",  label: "Context" },
  { id: "problem",  label: "Problem" },
  { id: "tradeoff", label: "Tradeoff" },
  { id: "solution", label: "Solution" },
  { id: "impact",   label: "Impact" },
  { id: "deck",     label: "Stakeholder deck" },
];

const CREDITS = [
            ["Role", "Capstone Lead ▴ Product Design, Research, Shipped Prototype (Base44), Expert Validation"],
            ["Context", "Timeline: Jan 2026 – May 2026. Purdue MS UX Capstone. Youth psychosis education, ages 15–25."],
            ["Client", "Purdue CGT Faculty Review Board. Clinical reviewers: Purdue Psychological Sciences and Purdue CAPS."],
            ["Team", "Solo capstone. Partner, Brianna (research)."],
            ["Tools", "Figma, Base44 (shipped prototype), medical case-study review protocol, Nielsen's ten heuristics, expert validation sessions"],];

const DECK = [
  { object: true, src: projectObjects["psychosis-literacy"], alt: projectSummaries["psychosis-literacy"].headline, caption: projectSummaries["psychosis-literacy"].headline },
  { content: <><h3 className="deck__title">Credits</h3><Ledger items={CREDITS} /></> },
  { src: cap25, alt: "Percepta, the shipped educational experience. Cover artifact for clinical review at Purdue Psychological Sciences and CAPS." },
  { src: cap2, caption: "The ground problem, 48% of U.S. public schools cannot effectively provide mental health services (Institute of Educational Sciences, May 2024). The gap the capstone was scoped to address." },
  { src: cap9, caption: "Customer journey map, Mr. KP's day from waking through night. Emotional hallucinations peak at work; night is most frightening. This is ethnographic input." },
  { src: cap22, caption: "Hallucination image architecture, ten visual categories validated against medical case studies: neutral, shadows, hands, fireworks, smoke, shaky/blurred, animals, slight distortions, colours, random patterns. The taxonomy underneath the product." },
  { src: cap31, caption: "Trade-offs and challenges, competitor analysis, paper prototypes, wireframes, initial mockups, and secondary research. Access documentation separately." },
  { src: cap14, caption: "Percepta onboarding, \"100,000+ teenagers experience psychosis each year for the first time. This experience simulates mild perceptual changes to build empathy and understanding. You can exit at any time.\" Scope and consent declared in the opening screen; the safety architecture begins here." },
  { src: cap19, caption: "Five visual hallucination types, colours, blur, smoke, bubbles, shadows, faces and hands. Each validated against medical case studies before being surfaced to the student." },
  { src: cap20, caption: "Five auditory hallucination types, whispers, self-talk, two voices, footsteps, commands. The same validation protocol applied to the auditory channel." },
  { src: cap18, caption: "Filter selection, UX heuristic: match between system and real world. Filters work like gallery filters, a mental model youth already carry. \"Did anything feel off?\" reflection prompt after the experience." },
  { src: cap21, caption: "\"3 Ways to Ask for Help\", trusted person, counselor, professional support. 988 Suicide & Crisis Lifeline persistent in the frame. UX heuristic: help users recognize, diagnose, and recover from errors, applied to crisis safety." },
  { src: cap27, caption: "Shipped product on Base44, reviewable, usable, extensible. I delivered a working product. https://app.base44.com/apps/69c1a0c9aa1a1e3081429008/editor/preview" },
  { src: cap23, alt: "Expert validation sessions with Purdue Psychological Sciences and CAPS. Door signs blurred for privacy.", caption: <>Expert validation session, Purdue Psychological Sciences and CAPS. Clinical reviewers validated voice, content, and safety architecture together. Room <Redact>0000</Redact>: <Redact>X.</Redact> Gomez, <Redact>X.</Redact> Rodriguez, <Redact>X.</Redact> Rubi. Room <Redact>0000</Redact>: <Redact>X.</Redact> Haskett. Room <Redact>0000</Redact>: <Redact>X.</Redact> Lim-Kessler.</> },
];

const STORY = [
  { id: "problem", content: <div className="deck__text">
    <h3 className="deck__title">Problem</h3>
    <Prose>
        <P>Three structural issues shaped every design decision:</P>
        </Prose>
    <Bullets items={[
      ["No consumer-grade empathy tool for psychosis education", "existing resources are either clinical (DSM-5, patient brochures) or sensationalized (horror media, misinformation). Nothing sat between."],
      ["Safety-by-design is non-negotiable", "the primary audience includes users at elevated risk. Any interactive experience must assume someone in distress will encounter it and must not harm them."],
    ]} />
  </div> },
  { content: <div className="deck__text">
    <h3 className="deck__title">Problem</h3>
    <Bullets items={[
      ["Educational framing versus simulation fidelity", "too clinical and students disengage; too realistic and the experience can trigger students. The design had to carry authority without triggering."],
    ]} />
  </div> },
  { id: "tradeoff", content: <div className="deck__text">
    <h3 className="deck__title">Tradeoff</h3>
    <Prose>
        <P>Every decision in this project traded educational authenticity against safety and ethical restraint.</P>
        </Prose>
    <Bullets items={[
      ["Simulation fidelity versus trigger risk", "authentic hallucination experiences validated against medical literature were essential for credibility; those same experiences, delivered without framing, risked harm. The resolution: a hallucination taxonomy of 10 categories was validated against clinical case studies, then wrapped in opt-in framing, exit controls, and context on every screen."],
      ["Education versus intervention", "the tool had to teach without ever presenting itself as treatment. Every surface declares its scope: \"Designed for ages 15–25 ▴ Educational purposes only.\""],
    ]} />
    <Prose>
        <P>I made safety and education one architecture from the start.</P>
        </Prose>
  </div> },
  { id: "solution", content: <div className="deck__text">
    <h3 className="deck__title">Solution</h3>
    <Prose>
        <P>Three shipped patterns inside a Base44 prototype:</P>
        </Prose>
    <Bullets items={[
      ["Hallucination taxonomy", "10 visual categories (neutral, shadows, hands, fireworks, smoke, shaky/blurred, animals, slight distortions, colours, random patterns) and 5 auditory categories (whispers, self-talk, two voices, footsteps, commands), each validated against medical case studies, each delivered through a gallery-filter metaphor that leverages existing youth mental models."],
      ["Safety architecture woven into the interaction", "opt-in framing on entry, exit controls visible at all times, reflection prompts after the experience, and a persistent crisis-help pathway. The 988 Lifeline is one tap from every screen, with three progressive support options (trusted person → counselor → professional care)."],
    ]} />
  </div> },
  { content: <div className="deck__text">
    <h3 className="deck__title">Solution</h3>
    <Bullets items={[
      ["Shipped once, consumed everywhere", "the same hallucination taxonomy and safety architecture is applied across all five sections of the Percepta experience: onboarding, visual simulation, auditory simulation, reflection, and help. One pattern, five surfaces, one clinical review packet for Purdue Psychological Sciences and CAPS."],
    ]} />
  </div> },
  { content: <div className="deck__text">
    <h3 className="deck__title">Solution</h3>
    <CodeSnippet
          label="Percepta safety layer written as data"
          code={`
// Percepta: one safety layer wraps every screen
const safety = {
  entry: "opt-in",                  // scope and consent on screen one
  exit: "always-visible",           // leave at any moment
  after: "Did anything feel off?",  // reflection prompt
  help: ["trusted person", "counselor", "professional care"],
  crisisLine: "988",                // one tap from every screen
};

const sections = ["onboarding", "visual", "auditory", "reflection", "help"];
sections.forEach((s) => wrap(s, safety));  // one pattern, five surfaces
`}
          caption="The safety architecture written as data: the same layer wraps all five sections. I wrote this as a summary of the design for this page."
        />
  </div> },
  { id: "impact", content: <div className="deck__text">
    <h3 className="deck__title">Impact</h3>
    <Bullets items={[
      [null, <><strong>100% approval</strong> from clinical reviewers at Purdue Psychological Sciences and Purdue CAPS on first validation session</>],
      [null, <><strong>Shipped as a working prototype</strong> on Base44, reviewable, usable, and extensible without further engineering investment</>],
    ]} />
  </div> },
  { content: <div className="deck__text">
    <h3 className="deck__title">Impact</h3>
    <Bullets items={[
      [null, "Hallucination taxonomy is reusable across adjacent mental-health education contexts, the same architecture could carry anxiety, depression, or neurodivergence education with the same safety wrapper"],
      [null, "Framework for safety-by-design in sensitive-topic consumer design is documented for Purdue CGT program use"],
    ]} />
    <Prose>
        <P>
          In healthcare-adjacent design, I treated the design system as the architecture that governs who the product can and cannot harm. The brief was educational empathy, measured in clinical review acceptance and the number of surfaces a vulnerable user could safely interact with without a designer in the room.
        </P>
        </Prose>
  </div> },
];

export default function PsychosisLiteracy() {
  return (
    <CaseStudyGrid chapters={CHAPTERS}>

      {/* DISCLAIMER */}
      {/* HERO */}
      <header style={{ marginBottom: "var(--padding-big)" }}>
        <ProjectHeader id="psychosis-literacy" live="https://app.base44.com/apps/69c1a0c9aa1a1e3081429008/editor/preview">
          Shipped an educational hallucination-simulation tool for ages 15–25, validated by Purdue Psychological Sciences and Purdue CAPS
        </ProjectHeader>
      </header>

      <div style={{ background: "var(--text)", color: "var(--surface-2)", borderRadius: "var(--radius)", padding: "var(--padding-small) var(--padding-small)", marginBottom: "var(--padding-big)", fontSize: "var(--type-base)", lineHeight: "var(--leading-body)" }}>
        <strong>Disclaimer:</strong> This project contains psychoeducation content and simulated visual imagery of hallucinations. Designed for educational purposes only.
      </div>

      {/* CONTEXT */}
      <Section id="context" title="Context">
        <Prose>
        <P>
          48% of U.S. public schools report they cannot effectively provide mental health services to students who need them (Institute of Educational Sciences, 2024). Over 100,000 teenagers in the U.S. experience psychosis for the first time each year; most do so without the language, context, or peer understanding to make sense of what is happening to them.
        </P>
        <P>
          I didn't try to treat psychosis. That belongs to clinicians. What I set out to do was design an empathy tool that teaches 15- to 25-year-olds what psychosis actually feels like, without medicalizing the experience, triggering vulnerable users, or overstepping into clinical territory a designer has no business entering.
        </P>
        </Prose>
      </Section>





      <Section id="deck" title="Stakeholder deck">
        <SlideDeck label="Percepta stakeholder deck" slides={arrange(DECK, STORY, [["context", [cap2]], ["problem", [cap9]], ["tradeoff", [cap22, cap31]], ["solution", [cap14, cap19, cap20, cap18, cap21, cap27]], ["impact", [cap23]]])} />
      </Section>

      <style>{`
        @media (max-width: 680px) {
          .cap-grid-2 { grid-template-columns: 1fr !important; }
          .cap-grid-3 { grid-template-columns: 1fr !important; }
        }
      `}</style>

    </CaseStudyGrid>
  );
}
