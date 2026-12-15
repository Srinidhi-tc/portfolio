import React from "react";
import Sgx3Toggle from "../../components/work/Sgx3Toggle";
import { ProjectHeader } from "../../components/work/ProjectSummary";
import SlideDeck, { arrange } from "../../components/work/SlideDeck";
import { projectObjects } from "../../data/projectObjects";
import { projectSummaries } from "../../data/projectSummaries";
import CaseStudyGrid, { Ledger, Prose, Stacks } from "../../components/layout/CaseStudyGrid";
import { SriMark } from "../../components/layout/PageShell";
import { Space150Flow, SECTIONS, PILLARS } from "./Space150CaseStudy";

import tacc3 from "../../assets/tacc3.jpg";
import tacc6 from "../../assets/tacc6.jpg";
import tacc8 from "../../assets/tacc8.jpg";
import tacc9 from "../../assets/tacc9.jpg";
import tacc10 from "../../assets/tacc10.jpg";
import tacc11 from "../../assets/tacc11.jpg";
import tacc12 from "../../assets/tacc12.jpg";
import tacc13 from "../../assets/tacc13.jpg";
import tacc14 from "../../assets/tacc14.jpg";
import tacc15 from "../../assets/tacc15.jpg";
import tacc16 from "../../assets/tacc16.jpg";
import tacc17 from "../../assets/tacc17.jpg";
import tacc18 from "../../assets/tacc18.jpg";
import tacc19 from "../../assets/tacc19.jpg";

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

const CHAPTERS = [
  { id: "problem",  label: "Problem" },
  { id: "tradeoff", label: "Tradeoff" },
  { id: "deck",     label: "Client deck" },
];


function Hero() {
  return (
    <header style={{ marginBottom: "var(--padding-big)" }}>
      <ProjectHeader id="ai-coding">
        Shipped conversation design patterns, trust-and-safety architecture, and progress-tracking inside a chat-based AI tutor for the Texas Advanced Computing Center
      </ProjectHeader>
    </header>
  );
}

const CREDITS = [
    ["Role", "UX Consultant (Conversation Design), SGX3 Science Gateways"],
    ["Context", "Timeline: Aug 2025 – Dec 2025. TACC chat-based analytics and coding tutor assistant."],
    ["Client", "Bobby Hodgkinson, Texas Advanced Computing Center. Faculty advisor: Paul Parsons, Purdue."],
    ["Team", "Linh Pham, Strim Claire"],
    ["Tools", "Figma, prompt-design frameworks, heuristic evaluation protocols, trust-and-safety review checklists"],
];

const DECK = [
  { object: true, src: projectObjects["ai-coding"], alt: projectSummaries["ai-coding"].headline, caption: projectSummaries["ai-coding"].headline },
  { content: <><h3 className="deck__title">Credits</h3><Ledger items={CREDITS} /></> },
  { src: tacc8, alt: "TACC client deck slide 8", caption: "Current onboarding, a cold start into the tutor without context, prompts, or expectations. The model's institutional voice was undefined." },
  { src: tacc11, alt: "TACC client deck slide 11", caption: "Current conversation experience, turn-by-turn exchange with no structure, no scaffold, and no visible refusal path. The model's authority was implicit, which is where institutional risk lives." },
  { src: tacc14, alt: "TACC client deck slide 14", caption: "Current grading and feedback, binary correctness, no learning artifact left behind. The chat transcript was the only trace of the session." },
  { src: tacc16, alt: "TACC client deck slide 16", caption: "Current branding, undifferentiated, inherited from the engineering stack. The tutor had no voice to carry institutional trust." },
  { src: tacc18, alt: "TACC client deck slide 18", caption: "Current progress visibility, the student cannot see where they are in a session or across sessions. The tutor had no memory of its own prior turns." },
  { src: tacc3, alt: "TACC client deck slide 3", caption: "Scope and sequence, audit, interviews, pattern recommendations. The sequence that let legal, institutional, and engineering reviewers land in a single packet." },
  { src: tacc6, alt: "TACC client deck slide 6", caption: "Findings grouped by severity, the prioritization lives in the artifact. Legal and institutional reviewers scored directly from the same ranking." },
  { src: tacc9, alt: "TACC client deck slide 9", caption: "Proposed first interaction, the model announces its scope, authority, and refusal boundaries before the student asks the first question. Trust is set in the opening turn." },
  { src: tacc10, alt: "TACC client deck slide 10", caption: "Suggested prompts, guidance, and expectations, scaffolding that teaches the student how to use the tutor as well as the subject. Pedagogy as interface." },
  { src: tacc12, alt: "TACC client deck slide 12", caption: "Guided questions, the model prompts the student toward the next move. Model authority deferred to student decision-making at every scaffold." },
  { src: tacc13, alt: "TACC client deck slide 13", caption: "Clearer structure and next steps, every turn ends with a visible path forward, reducing session drop-off and formalizing where the tutor's authority ends." },
  { src: tacc15, alt: "TACC client deck slide 15", caption: "Proposed feedback model, concepts, attempts, and actionable next steps as the durable artifact. The artifact of the session is the learning." },
  { src: tacc17, alt: "TACC client deck slide 17", caption: "Recommended product personality, a voice that signals institutional authority, matched to the pedagogical ask. Conversation design as institutional voice." },
  { src: tacc19, alt: "TACC client deck slide 19", caption: "Recommended progress model, a thin header bar legible without expanding the chat, carried across sessions. The tutor remembers so the student doesn't have to." },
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

function Slide({ src, number, caption }) {
  return (
    <figure style={{ margin: 0 }}>
      <img src={src} alt={`TACC client deck slide ${number}`} style={slideBase} />
      <figcaption style={{ display: "flex", justifyContent: "space-between", gap: "var(--padding-small)", paddingTop: "var(--padding-small)", color: "var(--text-secondary)", fontSize: "var(--type-base)", lineHeight: "var(--leading-subheading)" }}>
        {caption ? <span style={{ textAlign: "left", maxWidth: 520, fontSize: "var(--type-caption)", fontWeight: "var(--weight-thin)" }}>{caption}</span> : null}
      </figcaption>
    </figure>
  );
}

// Stack of slides with the page's usual spacing between them.
function Slides({ children }) {
  return <div style={{ display: "grid", gap: "var(--padding-small)", marginTop: "var(--padding-small)" }}>{children}</div>;
}

const STORY = [
  { id: "problem", content: <div className="deck__text">
    <h3 className="deck__title">Problem</h3>
    <Prose>
          <P>Three structural issues made the existing experience brittle:</P>
          </Prose>
    <Bullets items={[
      ["No trust-and-safety architecture", "the model could give direct answers when it should scaffold, scaffold when it should refuse, and refuse when it should disclose. There was no governance for which behavior belonged to which prompt class."],
      ["No pedagogical scaffold", "long tutor sessions left students with a chat transcript but no learning artifact. Session value depended on the student's ability to extract their own takeaways."],
    ]} />
  </div> },
  { content: <div className="deck__text">
    <h3 className="deck__title">Problem</h3>
    <Bullets items={[
      ["No institutional continuity", "the tutor had no awareness of where a student had been across sessions, no visible progress model, and no sense of its own authority within the institution's teaching mission."],
    ]} />
  </div> },
  { id: "tradeoff", content: <div className="deck__text">
    <h3 className="deck__title">Tradeoff</h3>
    <Prose>
          <P>Every decision in this project traded conversational freedom against institutional responsibility.</P>
          </Prose>
    <Bullets items={[
      ["Teach versus do", "sharper teaching slowed task completion; faster task completion collapsed the learning. I made sure the tutor moved the student one step forward without taking the step for them."],
      ["Guardrail versus flow", "a legal check at every turn killed the conversation; none exposed the institution. I built trust-and-safety into the structure: it routes between answer, scaffold, and refuse based on the kind of prompt as well as its content."],
    ]} />
    <Prose>
          <P>
            The resulting interaction model treats trust-and-safety as an architecture, pedagogy as an interaction pattern, and institutional voice as a conversation design decision. I built all three in from the start.
          </P>
          </Prose>
  </div> },
];

// Column 1 of the merged page: the project text, sticky beside the image flow.
function Rail() {
  const jump = (id) => (e) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return (
    <aside className="stacks-col stacks-col--1 ai150__rail">
      <div className="ai150__sri"><SriMark /></div>
      <ProjectHeader id="ai-coding">
        Shipped conversation design patterns, trust-and-safety architecture, and progress-tracking inside a chat-based AI tutor for the Texas Advanced Computing Center
      </ProjectHeader>
      <div className="ai150__about">
        <p>
          The original Space 150 course bot opened on an intimidating blank dialogue box, answered “I don’t know” with walls of text, and graded student math and code inaccurately. Even with the textbook, labs and exams wired into its API, students drifted back to generic ChatGPT.
        </p>
        <p>
          The redesign replaces stateless Q&amp;A with a calm, scaffolded learning system grounded strictly in the Space 150 curriculum, with progressive Easy to Hard mastery tracking.
        </p>
      </div>
      <ol className="ai150__pillars">
        {PILLARS.map((p, i) => (
          <li key={p.t}>
            <span className="ai150__num">0{i + 1}</span>
            <div><strong>{p.t}</strong><span>{p.d}</span></div>
          </li>
        ))}
      </ol>
      <nav className="ai150__jump" aria-label="Sections">
        {SECTIONS.map((x) => (
          <a key={x.id} href={`#${x.id}`} onClick={jump(x.id)}>
            <span className="ai150__num">{x.n}</span> {x.t}
          </a>
        ))}
        <a href="#where-it-started" onClick={jump("where-it-started")}>
          <span className="ai150__num">06</span> Where It Started
        </a>
      </nav>
    </aside>
  );
}

export default function TACC() {
  return (
    <>
      <Sgx3Toggle active="ai-coding" />
      <div className="stacks-grid ai150">
        <Rail />
        <div className="ai150__flow">
          <Space150Flow />
        </div>
      </div>

      {/* The earlier story, kept as an appendix: first drafts and the
          stakeholder deck, after card 28. */}
      <section id="where-it-started" className="ai150-appendix" aria-labelledby="where-it-started-title">
        <div className="stacks-grid ai150-appendix__head">
          <h2 id="where-it-started-title" className="stacks-col stacks-col--x ai150-appendix__title">
            Where It Started: Early Iterations and Stakeholder Touchpoints
          </h2>
        </div>
        <CaseStudyGrid chapters={CHAPTERS}>
          <main style={{ display: "flex", flexDirection: "column", gap: "var(--padding-big)" }}>
            <Section id="deck" title="Client deck">
              <SlideDeck label="TACC client deck" slides={arrange(DECK, STORY, [["problem", [tacc8, tacc11, tacc14, tacc16, tacc18]], ["tradeoff", [tacc3, tacc6, tacc9, tacc10, tacc12, tacc13, tacc15, tacc17, tacc19]]])} />
            </Section>
          </main>
        </CaseStudyGrid>
      </section>
    </>
  );
}
