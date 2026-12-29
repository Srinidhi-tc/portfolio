/* StraboSpot boards, cards 05 to 07, 11 and 12, each 1600 x 1000, plus the artwork inside cards 14 and 15.
   Solid = documented on strabospot.org (API reference, StraboField, StraboMicro and StraboSamples guides, privacy page; read Dec 2026).
   Dashed = proposed by this redesign. [Brackets] = placeholder.
   Tile counts are computed for the prototype's map area (Web Mercator tiles covering it at each zoom level).
   Preview at /portfolio/strabo-boards.html; ?only=05 (06, 07, 11, 12, slide, impact, page) shows one at full size for export. */
import React, { useEffect, useState } from "react";
import { MONO, SANS } from "./Space150CaseStudy";
import outcrop from "../../assets/strabo-gallery/outcrop.webp";
import qr from "../../data/straboQr.json";
import SfGeologyMap, { unit, type RockId } from "../../components/maps/SfGeologyMap";
import { FieldNotesPage } from "./StraboSpotLoops";
import { SITES } from "./straboIpadKit";

const W = 1600, H = 1000;
const BG = "#0D0F12", INK = "#F1F3F6", SOFT = "#A9B1BE", SLATE = "#64748B", BLUE = "#3B82F6", SKY = "#8DB8FF";
const HAIR = "1px solid rgba(255,255,255,0.14)";

type P = [number, number];
/** 1px right-angle connector with a 6px node at the start and an arrow at the end. */
function Wire({ p, blue, dash }: { p: P[]; blue?: boolean; dash?: boolean }) {
  const c = blue ? BLUE : "#8390A3";
  const [a, b] = [p[p.length - 2], p[p.length - 1]];
  const dx = Math.sign(b[0] - a[0]), dy = Math.sign(b[1] - a[1]);
  return (
    <g stroke={c} fill="none">
      <polyline points={p.map((q) => q.join()).join(" ")} strokeWidth="1" strokeDasharray={dash ? "5 5" : undefined} shapeRendering="crispEdges" />
      <circle cx={p[0][0]} cy={p[0][1]} r="3" fill={c} stroke="none" />
      <path d={`M${b[0] - 8 * dx - 4.5 * dy},${b[1] - 8 * dy - 4.5 * dx} L${b[0]},${b[1]} L${b[0] - 8 * dx + 4.5 * dy},${b[1] - 8 * dy + 4.5 * dx}Z`} fill={c} stroke="none" />
    </g>
  );
}

type BoxProps = { x: number; y: number; w: number; h: number; t?: string; d?: React.ReactNode; plan?: boolean; children?: React.ReactNode; style?: React.CSSProperties };
function Box({ x, y, w, h, t, d, plan, children, style }: BoxProps) {
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, boxSizing: "border-box", padding: "16px 20px", borderRadius: 8, background: "#14171C", border: plan ? "1px dashed #8390A3" : HAIR, ...style }}>
      {t ? <div style={{ fontSize: 19, fontWeight: 600, lineHeight: 1.3 }}>{t}</div> : null}
      {d ? <div style={{ fontSize: 16, lineHeight: 1.4, color: SOFT, marginTop: 4 }}>{d}</div> : null}
      {children}
    </div>
  );
}

const Label = ({ x, y, w, children, align = "center" }: { x: number; y: number; w: number; children: React.ReactNode; align?: "center" | "left" }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, textAlign: align, fontSize: 16, lineHeight: 1.3, color: SOFT }}>{children}</div>
);

function Board({ t, s, wires, children }: { t: string; s: string; wires: React.ReactNode; children: React.ReactNode }) {
  return (
    <section style={{ position: "relative", width: W, height: H, overflow: "hidden", color: INK, fontFamily: SANS, fontVariantNumeric: "tabular-nums", backgroundColor: BG, backgroundImage: "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)", backgroundSize: "24px 24px" }}>
      <h2 style={{ position: "absolute", left: 48, top: 32, margin: 0, fontSize: 32, fontWeight: 600, letterSpacing: "-0.01em", lineHeight: 1.2, color: INK }}>{t}</h2>
      <p style={{ position: "absolute", left: 48, top: 76, margin: 0, fontSize: 18, color: SOFT }}>{s}</p>
      <div style={{ position: "absolute", right: 48, top: 46, display: "flex", gap: 28, fontSize: 16, color: SOFT }}>
        {[["Works today", ""], ["Proposed", "5 5"]].map(([k, dash]) => (
          <span key={k} style={{ display: "flex", alignItems: "center", gap: 10 }}><svg width="36" height="2" aria-hidden><path d="M0,1H36" stroke="#A9B1BE" strokeWidth="1.5" strokeDasharray={dash} /></svg>{k}</span>
        ))}
      </div>
      {children}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }} aria-hidden>{wires}</svg>
    </section>
  );
}

/* ═════════ 05 · offline sync and the Spot record ═════════ */

const TILES: [number, number][] = [[10, 4], [11, 6], [12, 12], [13, 30], [14, 80], [15, 266], [16, 999], [17, 3888]];
const TOTAL = TILES.reduce((a, [, n]) => a + n, 0);
const FIELDS: [string, string][] = [
  ["id", "Number"], ["name", "Text"], ["date", "Date and time"], ["modified_timestamp", "Decides which copy is kept"],
  ["geometry", "Point, line or polygon"], ["orientation_data[ ]", "Strike, dip, facing"], ["images[ ]", "Size, title, caption"], ["samples[ ]", "Sample ID, description"],
];

function Board05() {
  const top = 384, rh = 70.8, key = top + 3.5 * rh;
  return (
    <Board t="Offline sync" s="How a Spot gets from an outcrop with no signal to the server" wires={
      <>
        <Wire blue p={[[280, 182], [332, 182]]} /><Wire blue p={[[564, 182], [616, 182]]} /><Wire blue p={[[848, 182], [900, 182]]} /><Wire blue p={[[1132, 182], [1184, 182]]} />
        <Wire p={[[448, 238], [448, 300]]} /><Wire p={[[732, 238], [732, 300]]} />
        <Wire blue p={[[1132, key], [1158, key], [1158, 216], [1184, 216]]} />
        <Wire blue p={[[1272, 238], [1272, 300]]} /><Wire p={[[1464, 238], [1464, 300]]} />
        <Wire dash p={[[1464, 396], [1464, 440]]} />
      </>
    }>
      <Box x={48} y={128} w={232} h={110} t="Pick the area" d="Choose a map and its zoom levels" />
      <Box x={332} y={128} w={232} h={110} t="Download tiles" d="Kept on the phone or tablet" />
      <Box x={616} y={128} w={232} h={110} t="Record Spots" d="Every edit is stamped with a time" />
      <Box x={900} y={128} w={232} h={110} t="Save, then upload" d="Once the signal is back" />
      <Box x={1184} y={128} w={368} h={110} t="Is the server’s copy newer?" d="Checked Spot by Spot" />
      <Label x={1282} y={258} w={60} align="left">No</Label><Label x={1474} y={258} w={60} align="left">Yes</Label>
      <Box x={1184} y={300} w={176} h={96} t="Saved" d="Replaces the old copy" />
      <Box x={1376} y={300} w={176} h={96} t="Refused" d="Listed as older" />
      <Box x={1184} y={440} w={368} h={104} plan t="Show both copies" d="The geologist picks which one to keep" />

      <Box x={48} y={300} w={440} h={652} t="Tiles to download" d="For the San Francisco map in this project">
        <div style={{ marginTop: 18 }}>
          {TILES.map(([z, n]) => (
            <div key={z} style={{ display: "grid", gridTemplateColumns: "76px 1fr 60px", alignItems: "center", gap: 12, height: 57, borderTop: "1px solid rgba(255,255,255,0.08)", fontSize: 17 }}>
              <span style={{ color: SOFT }}>Zoom {z}</span>
              <span style={{ height: 8, width: `${Math.max(0.6, (n / 3888) * 100)}%`, background: z === 17 ? BLUE : SLATE }} />
              <span style={{ textAlign: "right" }}>{n.toLocaleString("en-US")}</span>
            </div>
          ))}
          <div style={{ display: "flex", justifyContent: "space-between", borderTop: HAIR, paddingTop: 14, fontSize: 19, fontWeight: 600 }}><span>All levels</span><span>{TOTAL.toLocaleString("en-US")}</span></div>
          <div style={{ marginTop: 10, fontSize: 16, lineHeight: 1.4, color: SKY }}>Stopping at zoom 16 means {Math.round((3888 / TOTAL) * 100)}% fewer tiles.</div>
        </div>
      </Box>

      <Box x={540} y={300} w={592} h={652} style={{ padding: 0 }}>
        <div style={{ padding: "16px 24px" }}>
          <div style={{ fontSize: 19, fontWeight: 600 }}>What a Spot holds</div>
          <div style={{ fontSize: 16, color: SOFT, marginTop: 4 }}>A GeoJSON feature, stored as Project › Dataset › Spot</div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: top - 301 }}>
          {FIELDS.map(([f, d], i) => (
            <div key={f} style={{ display: "grid", gridTemplateColumns: "262px 1fr", alignItems: "center", boxSizing: "border-box", height: rh, padding: "0 24px", borderTop: "1px solid rgba(255,255,255,0.08)", fontSize: 17, background: i === 3 ? "rgba(59,130,246,0.14)" : "none" }}>
              <span style={{ fontFamily: MONO, color: i === 3 ? SKY : INK }}>{f}</span><span style={{ color: i === 3 ? INK : SOFT }}>{d}</span>
            </div>
          ))}
        </div>
      </Box>

      <Box x={1184} y={588} w={368} h={364} t="Limits to design for">
        {[["1,000", "Spots per request, at most"], ["About 1 week", "Uploads kept for repairs"], ["409", "Reply when a project has changed since you last loaded it"], ["[n] sec", "Typical upload, not measured"]].map(([a, b]) => (
          <div key={a} style={{ borderTop: "1px solid rgba(255,255,255,0.08)", marginTop: 11, paddingTop: 9 }}><div style={{ fontSize: 19, fontWeight: 600 }}>{a}</div><div style={{ fontSize: 16, lineHeight: 1.3, color: SOFT }}>{b}</div></div>
        ))}
      </Box>
    </Board>
  );
}

/* ═════════ 06 · how the apps connect, and licensing ═════════ */

function Lines({ items }: { items: string[] }) {
  return <div style={{ marginTop: 14 }}>{items.map((x) => <div key={x} style={{ borderTop: "1px solid rgba(255,255,255,0.08)", padding: "11px 0", fontSize: 16, lineHeight: 1.35, color: SOFT }}>{x}</div>)}</div>;
}

function Board06() {
  return (
    <Board t="One sample, three tools" s="How field and microscope work meet on the StraboSpot server" wires={
      <>
        <Wire blue p={[[368, 230], [560, 230]]} /><Wire p={[[560, 376], [368, 376]]} />
        <Wire blue p={[[1232, 230], [1040, 230]]} /><Wire p={[[1040, 376], [1232, 376]]} />
        <Wire blue p={[[800, 294], [800, 326]]} />
        <Wire p={[[208, 456], [208, 524]]} /><Wire p={[[674, 456], [674, 524]]} /><Wire p={[[926, 456], [926, 524]]} />
        <Wire dash p={[[1392, 456], [1392, 524]]} />
      </>
    }>
      <Box x={48} y={128} w={320} h={328} t="StraboField" d="Phone and tablet app">
        <Lines items={["Spots, photos, readings, samples", "Works with no signal", "Sets where a sample was found", "Saves a ZIP copy on the device"]} />
      </Box>
      <Label x={376} y={200} w={176}>Upload project</Label><Label x={376} y={384} w={176}>Sample edits come back</Label>
      <Box x={560} y={128} w={480} h={328} t="StraboSpot server">
        <Box x={24} y={64} w={430} h={102} t="Projects, datasets, Spots" d="Private until you share them" style={{ background: "#1B1F26" }} />
        <Box x={24} y={198} w={430} h={106} t="StraboSamples" d="One record for each rock, linked everywhere it is used" style={{ background: "#1B1F26", borderColor: BLUE }} />
      </Box>
      <Label x={1048} y={200} w={176}>Upload project</Label><Label x={1048} y={384} w={176}>Pick a field sample</Label>
      <Box x={1232} y={128} w={320} h={328} t="StraboMicro" d="Desktop app">
        <Lines items={["Thin sections and micrographs", "Field details are locked here", "Exports PDF and JSON", "Shares a copy with a code"]} />
      </Box>

      <Box x={48} y={524} w={320} h={112} t="StraboSpot Offline" d="The server on a laptop, for camps with no internet" />
      <Box x={560} y={524} w={228} h={112} t="REST API" d="GeoJSON in and out, with a free account" />
      <Box x={812} y={524} w={228} h={112} t="DOI" d="A fixed copy to cite, issued by Zenodo" />
      <Box x={1232} y={524} w={320} h={112} plan t="Suggest the link" d="Today, a matching sample ID does not link two samples" />

      <div style={{ position: "absolute", left: 48, top: 704, width: 312 }}>
        <div style={{ fontSize: 24, fontWeight: 600 }}>Licensing</div>
        <div style={{ marginTop: 10, fontSize: 17, lineHeight: 1.5, color: SOFT }}>StraboField and the server are open source under the MIT licence. Companies would pay for private hosting and support. Schools and students never pay.</div>
      </div>
      {([
        ["Open", "Free", ["All apps and the API", "Private and public projects", "Funded by the US National Science Foundation"], false],
        ["University", "Free", ["[Class lists and campus sign-in]", "[Hosted server for field camps]", "[Training for teaching staff]"], true],
        ["Company", "[$50k–$250k] a year", ["[Private hosting]", "[Support agreement]", "[Funds the free plan]"], true],
      ] as [string, string, string[], boolean][]).map(([t, price, items, plan], i) => (
        <Box key={t} x={400 + i * 392} y={704} w={368} h={248} plan={plan}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 21, fontWeight: 600 }}><span>{t}</span><span style={{ color: plan ? SOFT : SKY }}>{price}</span></div>
          <Lines items={items} />
        </Box>
      ))}
    </Board>
  );
}

/* ═════════ 07 · attribution and classroom sharing ═════════ */

function Step({ x, y, t, d, n, l, plan }: { x: number; y: number; t: string; d: string; n: string; l: string; plan?: boolean }) {
  return (
    <Box x={x} y={y} w={320} h={164} t={t} d={d} plan={plan}>
      <div style={{ position: "absolute", left: 20, right: 20, bottom: 14, display: "flex", justifyContent: "space-between", alignItems: "baseline", borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: 10 }}><span style={{ fontSize: 16, color: SOFT }}>{l}</span><span style={{ fontSize: 20, fontWeight: 600 }}>{n}</span></div>
    </Box>
  );
}

function Board07() {
  const px = 480, py = 128, pw = 640, ph = 352;
  return (
    <Board t="Names travel with the photos" s="How one shared field trip brings in the next class" wires={
      <>
        <Wire dash blue p={[[368, 210], [480, 210]]} /><Wire dash blue p={[[1120, 210], [1232, 210]]} />
        <Wire dash blue p={[[1392, 292], [1392, 510]]} />
        <Wire blue p={[[1232, 634], [368, 634]]} /><Wire blue p={[[208, 510], [208, 292]]} />
      </>
    }>
      <Step x={48} y={128} t="A geologist shares a trip" d="Private until this moment" l="Trips shared" n="[318]" />
      <div style={{ position: "absolute", left: px, top: py, width: pw, height: ph, borderRadius: 8, overflow: "hidden", outline: "1px dashed #8390A3" }}>
        <img src={outcrop} alt="Sample rock photo with a name, university and place printed along the bottom" style={{ width: "100%", height: "100%", maxWidth: "none", objectFit: "cover", objectPosition: "50% 38%", borderRadius: 0, display: "block" }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "64px 22px 16px", background: "linear-gradient(transparent, rgba(0,0,0,0.82))", display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div><div style={{ fontSize: 20, fontWeight: 600 }}>[Geologist name], [University]</div><div style={{ fontSize: 16, color: "#E3E6EB", marginTop: 2 }}>[Rock type], [Place]</div></div>
          <div style={{ fontSize: 18, fontWeight: 600 }}>StraboSpot</div>
        </div>
      </div>
      <Label x={480} y={496} w={640}>Added on export. The geologist can turn off any part.</Label>
      <Step x={1232} y={128} plan t="A class opens the link" d="No account needed to look" l="Students per trip" n="[24]" />
      <Step x={1232} y={510} t="A student signs up" d="Accounts are free" l="Sign-ups per trip" n="[10%]" />
      <Step x={48} y={510} t="They record their own trip" d="In StraboField, with their name on it" l="Trips shared each" n="[0.5]" />
      <Label x={560} y={604} w={480}>The next class starts here</Label>

      <Box x={48} y={744} w={732} h={208} t="Does the loop grow?" d="Above 1, every shared trip leads to more than one new trip.">
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginTop: 26 }}>
          {[["[24]", "students"], ["×"], ["[10%]", "sign up"], ["×"], ["[0.5]", "trips each"], ["="], ["[1.2]", "new trips"]].map(([a, b], i) => (
            <div key={i} style={{ textAlign: "center" }}><div style={{ fontSize: b ? 34 : 28, lineHeight: "42px", fontWeight: b ? 600 : 400, color: i === 6 ? SKY : b ? INK : SOFT }}>{a}</div>{b ? <div style={{ fontSize: 16, color: SOFT, marginTop: 4 }}>{b}</div> : null}</div>
          ))}
        </div>
      </Box>
      <Box x={804} y={744} w={360} h={208} t="Protected today">
        <Lines items={["Projects start private", "Sharing can be turned off again", "A DOI keeps a fixed copy to cite"]} />
      </Box>
      <Box x={1188} y={744} w={364} h={208} plan t="Still to add">
        <Lines items={["Hide the exact place on shared photos", "Preview what others will see before sharing"]} />
      </Box>
    </Board>
  );
}

/* ═════════ 11 · who pays ═════════ */

type Cell = { t: string; d: string; n: string; l: string; plan?: boolean };
const LANES: { t: string; d: string; cells: Cell[] }[] = [
  { t: "Free for everyone in science", d: "Students, teachers and geologists never pay", cells: [
    { t: "Class field trips", d: "Spots, photos and readings", n: "[1,200]", l: "projects a year" },
    { t: "Public projects", d: "The owner chooses to share", n: "[35%]", l: "made public" },
    { t: "Published datasets", d: "Fixed copies with a DOI", n: "[8%]", l: "get a DOI" },
  ] },
  { t: "What the public data makes possible", d: "Built only from projects people made public", cells: [
    { t: "Open API", d: "Public Spots as GeoJSON", n: "[40k]", l: "requests a month" },
    { t: "Regional summaries", d: "Rock and structure by area, no names", n: "[60]", l: "regions covered", plan: true },
    { t: "Sponsor totals", d: "Views and saved offers, never people", n: "[6%]", l: "offers saved", plan: true },
  ] },
  { t: "Paid by companies", d: "Three ways in, none of them a student fee", cells: [
    { t: "Private workspaces", d: "Engineering, mining and environmental firms", n: "[$50k–$250k]", l: "a year", plan: true },
    { t: "Hiring seats", d: "Search students who opted in", n: "[$]", l: "a seat", plan: true },
    { t: "Sponsor offers", d: "Lab and field equipment makers", n: "[$]", l: "a placement", plan: true },
  ] },
];

function Board11() {
  const lx = [336, 732, 1128], lw = 356, ly = [128, 408, 688], lh = 264, mid = (i: number) => lx[i] + lw / 2;
  return (
    <Board t="Who pays for free" s="How open field data could bring in company money" wires={
      <>
        {ly.map((y, r) => r === 2 ? null : [0, 1].map((c) => <Wire key={`${r}${c}`} blue dash={r === 1} p={[[lx[c] + lw, y + 132], [lx[c + 1], y + 132]]} />))}
        <Wire blue p={[[mid(1), 368], [mid(1), 400], [mid(0), 400], [mid(0), 432]]} />
        <Wire dash p={[[mid(0), 648], [mid(0), 712]]} /><Wire dash p={[[mid(1), 648], [mid(1), 712]]} /><Wire dash p={[[mid(2), 648], [mid(2), 712]]} />
        <Wire blue dash p={[[1484, 820], [1530, 820], [1530, 260], [1484, 260]]} />
      </>
    }>
      {LANES.map((l, r) => (
        <React.Fragment key={l.t}>
          <div style={{ position: "absolute", left: 48, top: ly[r], width: 1504, height: lh, boxSizing: "border-box", borderRadius: 8, background: r === 2 ? "rgba(59,130,246,0.09)" : "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.08)" }} />
          <div style={{ position: "absolute", left: 72, top: ly[r] + 40, width: 232 }}><div style={{ fontSize: 22, fontWeight: 600, lineHeight: 1.25 }}>{l.t}</div><div style={{ fontSize: 16, lineHeight: 1.45, color: SOFT, marginTop: 10 }}>{l.d}</div></div>
          {l.cells.map((c, i) => (
            <Box key={c.t} x={lx[i]} y={ly[r] + 24} w={lw} h={216} t={c.t} d={c.d} plan={c.plan}>
              <div style={{ position: "absolute", left: 20, right: 20, bottom: 18, borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: 14 }}><div style={{ fontSize: 30, fontWeight: 600, lineHeight: 1.2, color: r === 2 ? SKY : INK }}>{c.n}</div><div style={{ fontSize: 16, color: SOFT, marginTop: 2 }}>{c.l}</div></div>
            </Box>
          ))}
        </React.Fragment>
      ))}
      <div style={{ position: "absolute", left: 1407, top: 529, width: 200, transform: "rotate(-90deg)", textAlign: "center", fontSize: 16, lineHeight: "22px", color: SOFT, whiteSpace: "nowrap" }}>Pays for free accounts</div>
    </Board>
  );
}

/* ═════════ 12 · field portfolios for hiring ═════════ */

const PEOPLE: [string, RockId[], string, string][] = [["[Student A]", ["sp", "ch", "ss"], "Fault mapping", "[42]"], ["[Student B]", ["ss", "col"], "Soils and slopes", "[31]"], ["[Student C]", ["gs", "ch"], "Volcanic rocks", "[27]"], ["[Student D]", ["ss", "gs"], "Rock strength", "[19]"], ["[Student E]", ["sp", "gs"], "Fault mapping", "[16]"], ["[Student F]", ["ch", "ss"], "Folded chert", "[12]"]];
const SPEC: [string, string, boolean][] = [["outcrops_mapped", "Counted from their Spots", true], ["rock_types", "Units they tagged", true], ["readings", "Strikes and dips recorded", true], ["field_photos", "Only ones they picked", true], ["exact_places", "Never shown", false], ["name, contact", "After they accept a request", false]];

function Board12() {
  return (
    <Board t="Field work as a portfolio" s="Companies pay to find students by what they have really mapped" wires={<><Wire blue dash p={[[1000, 262], [1064, 262]]} /></>}>
      <div style={{ position: "absolute", left: 48, top: 128, width: 952, height: 824, borderRadius: 10, overflow: "hidden", background: "#F6F5F2", color: "#1B1A17", display: "grid", gridTemplateRows: "auto 1fr" }}>
        <div style={{ padding: "22px 28px 18px", borderBottom: "1px solid #DEDAD1" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}><span style={{ fontSize: 24, fontWeight: 700 }}>Find field geologists</span><span style={{ fontSize: 16, color: "#625D53" }}>[Company name], [5] seats</span></div>
          <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
            {["Franciscan rocks", "San Francisco", "10 or more outcrops"].map((f) => <span key={f} style={{ padding: "9px 14px", borderRadius: 8, background: "#1B2B44", color: "#fff", fontSize: 16 }}>{f}</span>)}
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "392px 1fr", minHeight: 0 }}>
          <div style={{ borderRight: "1px solid #DEDAD1", padding: 14 }}>
            {PEOPLE.map(([n, rocks, skill, c], i) => (
              <div key={n} style={{ padding: "16px 16px", borderRadius: 10, background: i ? "none" : "#fff", boxShadow: i ? "none" : "0 1px 0 #DEDAD1, 0 6px 18px rgba(0,0,0,0.06)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, fontWeight: 600 }}><span>{n}</span><span>{c}</span></div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 16, color: "#625D53", marginTop: 2 }}><span>{skill}</span><span>outcrops</span></div>
                <div style={{ display: "flex", gap: 5, marginTop: 10 }}>{rocks.map((u) => <span key={u} style={{ width: 28, height: 12, borderRadius: 3, background: unit(u).color, border: `1px solid ${unit(u).ink}` }} />)}</div>
              </div>
            ))}
          </div>
          <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 14 }}>
            <div><div style={{ fontSize: 24, fontWeight: 700 }}>[Student A]</div><div style={{ fontSize: 16, color: "#625D53" }}>[University], graduating [year]</div></div>
            <div style={{ position: "relative", height: 240, borderRadius: 8, overflow: "hidden" }}><SfGeologyMap viewBox="330 60 420 209" labels={false} structure={0.4} line={0.6} credit={false} /></div>
            <div style={{ fontSize: 16, color: "#625D53", marginTop: -6 }}>Areas mapped. Exact places stay hidden.</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
              {[["[42]", "outcrops mapped"], ["[118]", "strikes and dips"], ["[9]", "field days"]].map(([a, b]) => <div key={b}><div style={{ fontSize: 28, fontWeight: 700 }}>{a}</div><div style={{ fontSize: 16, color: "#625D53" }}>{b}</div></div>)}
            </div>
            <div style={{ position: "relative", height: 168, borderRadius: 8, overflow: "hidden" }}><img src={outcrop} alt="" style={{ width: "100%", height: "100%", maxWidth: "none", objectFit: "cover", borderRadius: 0 }} /><div style={{ position: "absolute", inset: "auto 0 0", padding: "24px 12px 8px", color: "#fff", fontSize: 16, fontWeight: 600, background: "linear-gradient(transparent, rgba(0,0,0,0.75))" }}>Name hidden until they accept</div></div>
            <div style={{ marginTop: "auto", height: 50, borderRadius: 10, background: "#2563EB", color: "#fff", fontSize: 17, fontWeight: 600, display: "grid", placeItems: "center" }}>Ask to connect</div>
          </div>
        </div>
      </div>
      <Box x={1064} y={128} w={488} h={536} plan t="What a company can see" d="Taken from Spots, not typed into a CV">
        <div style={{ marginTop: 14 }}>
          {SPEC.map(([f, d, on]) => (
            <div key={f} style={{ display: "grid", gridTemplateColumns: "176px 1fr", alignItems: "center", height: 68, borderTop: "1px solid rgba(255,255,255,0.08)", fontSize: 16 }}><span style={{ fontFamily: MONO, color: on ? SKY : INK }}>{f}</span><span style={{ color: on ? SOFT : INK }}>{d}</span></div>
          ))}
        </div>
      </Box>
      <Box x={1064} y={688} w={488} h={264} plan t="The student stays in control">
        <Lines items={["Off until they turn it on", "Free, always", "Every company request needs their yes", "Turning it off removes the profile at once"]} />
      </Box>
    </Board>
  );
}

/* ═════════ artwork shown inside cards 14 and 15 ═════════ */

function Slide() {
  const stops = ["SF-08", "SF-05", "SF-14"].map((id) => SITES.find((s) => s.id === id)!);
  return (
    <div style={{ position: "relative", width: 1920, height: 1080, overflow: "hidden", background: "#F6F5F2", color: "#1B1A17", fontFamily: SANS }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1300, height: 1080 }}>
        <SfGeologyMap viewBox="200 40 690 573" />
        <svg viewBox="200 40 690 573" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
          <polyline points={stops.map((s) => `${s.x},${s.y}`).join(" ")} fill="none" stroke="#1B1A17" strokeWidth="3" strokeDasharray="7 5" />
          {stops.map((s, i) => <g key={s.id} transform={`translate(${s.x} ${s.y})`}><circle r="13" fill="#1B2B44" stroke="#fff" strokeWidth="2.5" /><text y="5.500" textAnchor="middle" fontSize="15" fontWeight="700" fill="#fff">{i + 1}</text></g>)}
        </svg>
      </div>
      <div style={{ position: "absolute", left: 1300, top: 0, width: 620, height: 1080, boxSizing: "border-box", padding: "72px 60px" }}>
        <div style={{ fontSize: 66, fontWeight: 700, lineHeight: 1.08, letterSpacing: "-0.02em" }}>Saturday’s field trip</div>
        {["San Bruno Mountain", "Bayview Hill", "Hunters Point"].map((t, i) => <div key={t} style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 36, marginTop: i ? 20 : 44 }}><span style={{ width: 50, height: 50, borderRadius: "50%", background: "#1B2B44", color: "#fff", display: "grid", placeItems: "center", fontSize: 26, fontWeight: 700 }}>{i + 1}</span>{t}</div>)}
        <svg viewBox="-2 -2 29 29" width="400" height="400" shapeRendering="crispEdges" style={{ position: "absolute", left: 60, bottom: 128, background: "#fff" }} role="img" aria-label={`QR code for ${qr.text}`}>
          {qr.rows.map((r, y) => r.split("").map((v, x) => (v === "1" ? <rect key={`${x},${y}`} x={x} y={y} width="1" height="1" fill="#111" /> : null)))}
        </svg>
        <div style={{ position: "absolute", left: 60, bottom: 62, fontSize: 34, fontWeight: 600 }}>strabospot.org</div>
      </div>
    </div>
  );
}

function Impact() {
  return (
    <div style={{ position: "relative", width: 1366, height: 1024, overflow: "hidden", background: BG, color: INK, fontFamily: SANS, fontVariantNumeric: "tabular-nums" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 330 }}><SfGeologyMap viewBox="180 90 760 183.6" labels={false} structure={0.4} credit={false} /></div>
      <div style={{ position: "absolute", left: 64, right: 64, top: 330 }}>
        {[["12 → 1", "steps to see a place’s photos"], ["[3.4×]", "more field reports shared, with names on every photo"], ["3", "ways companies could pay, and none for students"]].map(([a, b], i) => (
          <div key={a} style={{ display: "grid", gridTemplateColumns: "430px 1fr", alignItems: "center", height: 212, borderTop: i ? "1px solid rgba(255,255,255,0.16)" : 0 }}><span style={{ fontSize: 112, fontWeight: 600, letterSpacing: "-0.04em", color: i ? INK : SKY }}>{a}</span><span style={{ fontSize: 38, lineHeight: 1.25, color: "#D5DAE2" }}>{b}</span></div>
        ))}
      </div>
    </div>
  );
}
const ART: Record<string, () => React.JSX.Element> = { slide: Slide, impact: Impact, page: () => <div style={{ width: 760, fontFamily: SANS, fontVariantNumeric: "tabular-nums" }}><FieldNotesPage /></div> };

const BOARDS: [string, () => React.JSX.Element][] = [["05", Board05], ["06", Board06], ["07", Board07], ["11", Board11], ["12", Board12]];

export default function StraboSpotBoards() {
  const only = new URLSearchParams(window.location.search).get("only");
  const [k, setK] = useState(1);
  useEffect(() => {
    const fit = () => setK(only ? 1 : Math.min(1, (document.documentElement.clientWidth - 48) / W));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [only]);
  const Art = only ? ART[only] : undefined;
  if (Art) return <Art />;
  return (
    <main style={{ minHeight: "100vh", background: "#000", display: "grid", justifyContent: "center", gap: only ? 0 : 32, padding: only ? 0 : "24px 0" }}>
      {BOARDS.filter(([n]) => !only || n === only).map(([n, B]) => (
        <div key={n} id={`card-${n}`} style={{ width: W * k, height: H * k }}><div style={{ width: W, height: H, transform: `scale(${k})`, transformOrigin: "0 0" }}><B /></div></div>
      ))}
    </main>
  );
}
