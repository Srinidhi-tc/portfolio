/* Azure cards 04 to 07: read it, edit it, trace it, price it.
   All names, prices, counts and times inside the screens are sample data. */
import React from "react";
import { At, Badge, Btn, C, Dots, GLIDE, LIFT, M, Mark, MONO, Node, Odometer, OUT, PANEL, Ring, Slider, Stage, Svg, Switch, Win, Wire, clamp, ease, hash, mix, on, press, seg, steps, tint, wire, Fill, G, spec } from "./azureKit";

/* ---------- 04: anatomy at 250% ----------
   Everything on the card is drawn at exactly 2.5x: a 300 px card is 750 units wide. */
const Z = 2.5, X4 = 225, W4 = 300 * Z;
const LAY = [[0.6, 2.2], [2.2, 3.9], [3.9, 5.5]] as const;
const SPANS = Array.from({ length: 50 }, (_, i) => ({ x: (i % 10) * 68, y: Math.floor(i / 10) * 17, w: 18 + hash(i + 3) * 44, bad: i === 27 }));
const Note = ({ x, y, o, right, title, children }: { x: number; y: number; o: number; right?: boolean; title: string; children: React.ReactNode }) => (
  <At x={x} y={y} w={176} style={{ opacity: o, textAlign: right ? "right" : "left", transform: `translateX(${(1 - o) * (right ? 10 : -10)}px)` }}>
    <M size={18} w={600} color={C.redText}>{title}</M><div style={{ fontSize: 15.5, lineHeight: "21px", color: C.dim, marginTop: 3 }}>{children}</div>
  </At>
);
/** One-pixel dimension line with end ticks. */
const Dim = ({ x, y, len, v, o }: { x: number; y: number; len: number; v?: boolean; o: number }) => {
  const b = `1px solid ${C.red}`;
  return <At x={x} y={y} w={v ? 9 : len} h={v ? len : 9} style={{ opacity: clamp(o * 2), transform: v ? `scaleY(${o})` : `scaleX(${o})`, borderLeft: v ? 0 : b, borderRight: v ? 0 : b, borderTop: v ? b : 0, borderBottom: v ? b : 0 }}><div style={{ position: "absolute", background: C.red, ...(v ? { left: 4, top: 0, bottom: 0, width: 1 } : { top: 4, left: 0, right: 0, height: 1 }) }} /></At>;
};
function Anatomy({ t, small }: { t: number; small: boolean }) {
  const lit = LAY.map(([a, b]) => seg(t, a, a + 0.3) * (1 - seg(t, b - 0.05, b + 0.25))), any = seg(t, 0.6, 0.9) * (1 - seg(t, 5.45, 5.75));
  const dim = (i: number) => mix(1, mix(0.3, 1, lit[i]), any), gap = 32 * on(t, 0.3, 5.45, 1.8, 0.7), g = clamp(gap / 32) * 14, r = 30;
  const hY = 165 - gap, dY = 345, fY = 495 + gap;
  const sla = t > 0.7 && t < 2 ? (99.82 - 0.04 * (1 - OUT(seg(t, 0.7, 1.9)))).toFixed(2) : "99.82";
  const zip = ease(t, 2.5, 3.15) * (t < 5.6 ? 1 : 0), told = t > 5.5 ? 1 : 1 - seg(t, 2.05, 2.3) + ease(t, 3, 3.4, OUT), spansOn = seg(t, 2.2, 2.4) * (1 - seg(t, 3.05, 3.25)), hot = on(t, 4.5, 5.4, 3, 0.7);
  const shell: React.CSSProperties = { background: C.bg, border: `1.5px solid ${C.line2}`, overflow: "hidden" };
  const notes: [string, string][] = [["Equal-width digits", "The number ticks and nothing around it moves."], ["50 spans become 1 line", "The cause sits on the card. No pop-up, no new tab."], ["28 px button, 44 px target", "Easy to hit at 3 a.m."]];
  return (
    <>
      <At x={-600} y={-600} w={2400} h={2000} style={{ backgroundColor: "#F3F8FE", backgroundImage: `linear-gradient(${C.rule} 1px, transparent 1px), linear-gradient(90deg, ${C.rule} 1px, transparent 1px)`, backgroundSize: "25px 25px", backgroundPosition: "0 -10px" }} />
      <At x={X4} y={165} w={W4} h={470} style={{ borderRadius: r, background: C.bg, boxShadow: "0 24px 48px -12px rgba(12,79,141,0.32)", opacity: 1 - clamp(gap / 16) }} />
      {[[hY, 180], [dY, 150], [fY, 140]].map(([y, h]) => <At key={h} x={X4} y={y} w={W4} h={h} style={{ background: "#EDF3FA", borderRadius: 14, opacity: clamp(gap / 16) }} />)}
      <At x={X4} y={hY} w={W4} h={180} style={{ ...shell, borderRadius: `${r}px ${r}px ${g}px ${g}px`, opacity: dim(0) }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: Z * 2, background: C.blue }} />
        <div style={{ position: "absolute", left: 35, top: 30, display: "flex", gap: 14, alignItems: "center", fontSize: 32, fontWeight: 600 }}>
          <svg width="36" height="36" viewBox="0 0 36 36"><path d="M18 2l14 8v16l-14 8L4 26V10z" fill={C.blue} /><path d="M4 10l14 8 14-8M18 18v16" stroke="#fff" strokeWidth="2.4" fill="none" /></svg>Payment-API
        </div>
        <div style={{ position: "absolute", left: 35, top: 84, font: `600 60px/72px ${MONO}`, letterSpacing: 0, display: "flex" }}>{`${sla}%`.split("").map((ch, i) => <span key={i} style={{ width: 36, textAlign: "center", boxShadow: `inset 0 0 0 1px rgba(196,24,60,${0.75 * lit[0]})` }}>{ch}</span>)}</div>
        <div style={{ position: "absolute", right: 35, top: 35 }}><Ring n={3} size={110} /></div>
      </At>
      <At x={X4} y={dY} w={W4} h={150} style={{ ...shell, borderRadius: g, opacity: dim(1), isolation: "isolate" }}>
        <Fill p={told} />
        {spansOn > 0 ? SPANS.map((s, i) => <i key={i} style={{ position: "absolute", left: 35 + s.x * (1 - zip), top: 34 + mix(s.y, 40, zip), width: mix(s.w, 680, zip), height: mix(9, 2, zip), borderRadius: 3, opacity: spansOn, background: s.bad ? C.red : "#9DB9D8", zIndex: s.bad ? 2 : 1 }} />) : null}
        <div style={{ position: "absolute", left: 35, top: 28, color: "#fff", opacity: told, transform: `translateY(${10 * (1 - told)}px)`, whiteSpace: "nowrap" }}><div style={{ fontSize: 25, fontWeight: 600 }}>Root cause · East US</div><div style={{ fontSize: 28, fontWeight: 600, marginTop: 12, letterSpacing: "-0.03em" }}>502 Bad Gateway · Upstream Auth-Service timeout</div></div>
      </At>
      <At x={X4} y={fY} w={W4} h={140} style={{ ...shell, borderRadius: `${g}px ${g}px ${r}px ${r}px`, opacity: dim(2) }}>
        {([["Trace Waterfall", 35, 258, 0], ["Copilot Triage", 323, 246, hot]] as [string, number, number, number][]).map(([label, x, w, h], i) => (
          <React.Fragment key={label}>
            <div style={{ position: "absolute", left: x, top: 35, width: w, height: 28 * Z, borderRadius: 25, display: "grid", placeItems: "center", fontSize: 30, fontWeight: 600, whiteSpace: "nowrap", background: i ? tint(C.blue, C.deep, h) : C.sunk, color: i ? "#fff" : C.deep, transform: `scale(${1 + 0.03 * h})` }}>{label}
              {[0, 1].map((e) => <span key={e} style={{ position: "absolute", top: 0, bottom: 0, width: 8 * Z, [e ? "right" : "left"]: 0, borderRadius: e ? "0 25px 25px 0" : "25px 0 0 25px", background: `rgba(196,24,60,${0.4 * lit[2]})` }} />)}
            </div>
            <div style={{ position: "absolute", left: x, top: 15, width: w, height: 44 * Z, border: `2px dashed rgba(196,24,60,${lit[2]})`, borderRadius: 12, transform: `scaleY(${mix(0.64, 1, lit[2])})` }} />
          </React.Fragment>
        ))}
      </At>
      {small ? notes.map(([a, b], i) => <At key={a} x={X4} y={715} w={W4} style={{ opacity: lit[i] }}><M size={34} w={600} color={C.redText}>{a}</M><div style={{ fontSize: 34, lineHeight: "44px", color: C.dim, marginTop: 8 }}>{b}</div></At>) : (
        <>
          <Dim x={X4} y={hY - 24} len={W4} o={GLIDE(any)} />
          <At x={X4} y={hY - 52} w={W4} style={{ textAlign: "center", opacity: any }}><M size={15} color={C.redText}>300 px, drawn at 250%</M></At>
          <Note x={26} y={hY + 6} o={lit[0]} right title="3 of 4">signals healthy, counted on the ring</Note>
          <Note x={998} y={hY + 70} o={lit[0]} title="Equal widths">every digit takes the same space, so the number ticks and nothing moves</Note>
          <Note x={26} y={dY + 30} o={lit[1]} right title={`${Math.round(mix(50, 1, zip))} ${zip > 0.98 ? "line" : "spans"}`}>of trace data fold into one readable cause</Note>
          <Note x={998} y={dY + 30} o={lit[1]} title="0 pop-ups">the cause stays on the card, in the same tab</Note>
          <Dim x={X4 - 22} y={fY + 15} len={110} v o={GLIDE(lit[2])} />
          <Note x={14} y={fY + 34} o={lit[2]} right title="44 px">target around a 28 px button</Note>
          <Note x={998} y={fY + 34} o={lit[2]} title="8 px">padding on each side of the label</Note>
        </>
      )}
    </>
  );
}
export const Card04 = () => (
  <Stage id="az4" n="04" title="One card, taken apart" dur={6.2} rate={0.9} poster={1.7}
    label="An entity card at 250 percent, lit one layer at a time: a header reading 99.82%, 50 trace spans folding into one root cause line, and two buttons with 44 pixel targets"
    shots={[[0, 0, 600, 400, 1]]} shotsM={[[0, 0, 600, 500, 1.5]]}
    pointer={{ from: [1060, 700], moves: [[0.25, 0.95, 440, 292, 0.1], [1.9, 2.5, 800, 455, -0.1], [3.8, 4.5, 700, 640, 0.14], [5.45, 6.15, 1060, 700, -0.1]] }}>
    {(t, small) => <Anatomy t={t} small={small} />}
  </Stage>
);

/* ---------- 05: one threshold, both sides of the wire ---------- */
const HX = (v: number) => 100 + v * 0.7, PUT = 4;
type Tok = [string, string?];
const K = "#0C4F8D", STR = "#0A6B4B", NUM = "#A8163F", PUN = "#52677F";
const kv = (ind: number, k: string, val: string, c = STR, end = ","): Tok[] => [[" ".repeat(ind)], [`"${k}"`, K], [": ", PUN], [val, c], [end, PUN]];
const op = (ind: number, k: string): Tok[] => [[" ".repeat(ind)], [`"${k}"`, K], [": {", PUN]];
const cl = (ind: number, s: string): Tok[] => [[" ".repeat(ind) + s, PUN]];
const json = (v: number): Tok[][] => [
  cl(0, "{"), kv(2, "type", '"Microsoft.CloudHealth/', STR, ""), [['    healthModels/entities"', STR], [",", PUN]], kv(2, "apiVersion", '"2025-05-01-preview"'), kv(2, "name", '"payment-api"'),
  op(2, "properties"), kv(4, "displayName", '"Payment-API"'), kv(4, "impact", '"Standard"'), op(4, "tags"), kv(6, "tier", '"checkout"', STR, ""), cl(4, "},"),
  op(4, "signals"), op(6, "latency"), kv(8, "signalKind", '"AzureResourceMetric"'), kv(8, "metricName", '"requests/duration"'), kv(8, "aggregation", '"P99"'), kv(8, "timeGrain", '"PT1M"'),
  op(8, "evaluationRules"), op(10, "degradedRule"), kv(12, "operator", '"GreaterThan"'), kv(12, "threshold", String(v), NUM, ""), cl(10, "},"), op(10, "unhealthyRule"), kv(12, "operator", '"GreaterThan"'), kv(12, "threshold", "560", NUM, ""), cl(10, "}"),
  cl(8, "}"), cl(6, "}"), cl(4, "}"), cl(2, "}"), cl(0, "}"),
];
const LH = 17, JY = 118, BIND = 20;
function Inspector({ t }: { t: number }) {
  const exact = steps(t, 250, [[1.1, 3.05, 420], [5.55, 6.2, 250]]), v = Math.round(exact), hx = HX(exact);
  const live = seg(t, 1, 1.25) * (1 - seg(t, 3.4, 3.9)), grab = on(t, 1, 3.15, 3, 0.6) + on(t, 5.45, 6.25, 3, 0.6), ok = on(t, PUT + 0.26, 5.5, 2.4, 0.6), wave = seg(t, PUT + 0.28, PUT + 1.3), sending = t > PUT && t < PUT + 0.26, by = JY + BIND * LH + LH / 2;
  return (
    <>
      <Win title="Payment-API" note="edit thresholds" right="ARM template" />
      <At x={560} y={108} w={580} h={636} style={{ borderLeft: `1px solid ${C.line}`, background: C.panel, borderRadius: "0 0 12px 0" }} />
      <Node x={100} y={132} w={420} h={84} name="Payment-API" s="ok" sub={wave > 0 && wave < 1 ? "Testing 3 dependencies" : "p99 now 236 ms"} right={<div style={{ position: "absolute", right: 16, top: 14 }}><Ring n={4} size={52} /></div>} />
      {wave > 0 && wave < 1 ? <At x={100} y={132} w={420} h={84} style={{ borderRadius: 11, border: `2px solid ${C.blue}`, boxShadow: `0 0 0 ${16 * wave}px rgba(15,108,189,${0.3 * (1 - wave)})`, opacity: 1 - wave * 0.6 }} /> : null}
      <At x={100} y={254} style={{ fontSize: 17, fontWeight: 600 }}>Degraded latency</At>
      <At x={hx - 52} y={294} w={104} h={42} style={{ borderRadius: 9, background: C.sunk, color: tint(C.text, "#FFFFFF", live), display: "grid", placeItems: "center", transform: `translateY(${-3 * grab}px)` }}><Fill g={G.heat} p={live} /><M size={18} w={600}>{v} ms</M></At>
      <Slider x={100} y={370} w={420} p={(exact * 0.7) / 420} grab={grab} active={live} />
      <At x={100} y={396} w={420} style={{ display: "flex", justifyContent: "space-between", opacity: 1 - live }}><M size={14} w={400} color={C.faint}>0</M><M size={14} w={400} color={C.faint}>600 ms</M></At>
      <At x={100} y={448} w={420} style={{ fontSize: 17, fontWeight: 600, display: "flex", justifyContent: "space-between" }}>Degraded error rate<M size={17} w={600}>2.0%</M></At>
      <Slider x={100} y={500} w={420} p={0.2} />
      <Btn x={318} y={556} w={202} h={48} bg={sending ? C.deep : G.cool} s={press(t, [PUT])}><M size={15.5} w={600} color="#fff">PUT /arm/entities</M></Btn>
      <At x={100} y={569} style={{ fontSize: 15, color: C.dim, opacity: seg(t, 1.4, 1.8) * (1 - seg(t, PUT + 0.2, PUT + 0.4)) }}>1 change not saved</At>

      <At x={561} y={JY + 17 * LH} w={578} h={9 * LH} style={{ background: "rgba(196,24,60,0.07)", opacity: live }} />
      <At x={561} y={JY + BIND * LH} w={578} h={LH} style={{ background: G.heat, opacity: live }} />
      <At x={560} y={JY} w={560} style={{ font: `400 13.5px/${LH}px ${MONO}`, letterSpacing: 0, whiteSpace: "pre" }}>
        {json(v).map((line, i) => <div key={i} style={{ height: LH, display: "flex" }}><span style={{ width: 46, paddingRight: 15, textAlign: "right", color: i === BIND ? tint(PUN, "#FFFFFF", live) : PUN }}>{i + 1}</span>{line.map(([s, c], j) => <span key={j} style={{ color: i === BIND ? tint(c ?? C.text, "#FFFFFF", live) : c, fontWeight: c === NUM ? 600 : 400 }}>{s}</span>)}</div>)}
      </At>
      <At x={561} y={658} w={578} h={86} style={{ borderTop: `1px solid ${C.line}`, padding: "15px 24px", background: C.bg, borderRadius: "0 0 12px 0" }}><div style={{ fontSize: 14.5, color: C.dim }}>Same change in Bicep</div><div style={{ marginTop: 6, whiteSpace: "pre" }}><M size={14.5} color={K}>param </M><M size={14.5}>degradedMs = </M><span style={{ background: `rgba(196,24,60,${0.14 * live})` }}><M size={14.5} w={600} color={NUM}>{v}</M></span></div></At>
      <Badge x={918} y={677} p={ok} bg={G.grow}><M size={16} w={600} color="#fff">200 OK · 34 ms</M></Badge>
      <Svg o={live}>{(() => { const d = wire(hx + 16, 370, 572, by); return <><path d={d} stroke="#C4183C" strokeWidth="2.5" fill="none" /><path d={d} stroke="#F3A9B8" strokeWidth="4" strokeLinecap="round" strokeDasharray="1 23" strokeDashoffset={-t * 84} fill="none" /><circle cx="572" cy={by} r="4.5" fill="#C4183C" /></>; })()}</Svg>
    </>
  );
}
export const Card05 = () => (
  <Stage id="az5" n="05" title="Drag the threshold, watch the code" dur={6.5} rate={0.9} poster={2.7}
    label="Animated screen: dragging degraded latency from 250 to 420 milliseconds rewrites the threshold in the ARM JSON on every frame, then PUT /arm/entities returns 200 OK in 34 milliseconds"
    shots={[[0, 0, 600, 400, 1], [1.05, 2.1, 590, 420, 1.55], [4.3, 5.3, 600, 400, 1]]}
    shotsM={[[0, 0, 310, 360, 2.3], [1.1, 2, 566, 420, 2.05], [4.25, 4.9, 850, 520, 1.95], [5.1, 5.6, 310, 360, 2.3]]}
    pointer={{ from: [470, 660], moves: [[0.15, 0.9, HX(250) + 2, 372, 0.14], [1.1, 3.05, HX(420) + 2, 372, 0], [3.25, 3.9, 440, 582, 0.12], [4.8, 5.42, HX(420) + 2, 372, -0.14], [5.55, 6.2, HX(250) + 2, 372, 0], [6.22, 6.5, 470, 660, 0.05]], clicks: [PUT], hold: [[1, 3.15], [5.45, 6.22]] }}>
    {(t) => <Inspector t={t} />}
  </Stage>
);

/* ---------- 06: which slice is failing ---------- */
const D6 = 6.5, PIN = 4;
const TREE: { name: string; y: number; leaves: [string, number][] }[] = [
  { name: "Region", y: 128, leaves: [["East US", 38.1], ["West Europe", 33.4], ["Southeast Asia", 28.5]] },
  { name: "Build", y: 332, leaves: [["v2.14.8", 94.2], ["v2.14.7", 0.4], ["Older builds", 5.4]] },
  { name: "Dependency", y: 536, leaves: [["Redis-Cluster", 41], ["Postgres", 35.6], ["Auth-Service", 23.4]] },
];
function Slices({ t }: { t: number }) {
  const gone = 1 - ease(t, 5.85, 6.3), found = seg(t, 2.6, 3) * gone, pin = on(t, PIN + 0.55, 5.85, 2.1, 0.65), go = ease(t, PIN + 0.05, PIN + 0.65), flow = -(t / D6) * 12 * 14;
  return (
    <>
      <Win title="Failure breakdown" note="last 15 minutes" right="No query needed" />
      <Dots x={60} y={108} w={1080} h={636} r={0} />
      <Svg>
        {TREE.map((g, i) => {
          const p = ease(t, 0.35 + i * 0.12, 0.9 + i * 0.12, OUT) * gone, cy = g.y + 90, hot = i === 1 ? found : 0, d = wire(304, 422, 352, cy);
          return (
            <React.Fragment key={g.name}>
              <Wire d={d} draw={p} color={tint(C.sky, i === 1 ? C.red : "#C4D0DE", i === 1 ? hot : found)} width={1.5 + hot * 1.5} />
              {g.leaves.map((_, j) => <Wire key={j} d={wire(476, cy, 520, g.y + 30 + j * 60)} draw={ease(t, 0.7 + i * 0.12, 1.2 + i * 0.12, OUT) * gone} color={tint(C.sky, i === 1 && j === 0 ? C.red : "#C4D0DE", found)} width={1.5 + (i === 1 && j === 0 ? hot * 1.5 : 0)} />)}
              {i === 1 && t > PIN && t < PIN + 0.7 ? <>{[wire(520, g.y + 30, 476, cy), wire(352, cy, 304, 422)].map((q, n) => <path key={n} d={q} pathLength={1} fill="none" stroke={C.red} strokeWidth="7" strokeLinecap="round" strokeDasharray="0.25 2" strokeDashoffset={0.25 - 1.25 * seg(go, n * 0.5, n * 0.5 + 0.5)} />)}</> : null}
            </React.Fragment>
          );
        })}
      </Svg>
      <Node x={84} y={386 - 38 * pin} w={220} h={72 + 78 * pin} name="Payment-API" s="bad" sub="Unhealthy" fill={clamp(pin)} glow={0.5 + 0.5 * Math.sin((t / D6) * Math.PI * 2 * 6)}>
        <div style={{ position: "absolute", left: 9, right: 9, top: 68, height: 68, padding: "11px 5px", borderTop: "1px solid rgba(255,255,255,0.4)", opacity: clamp(pin * 1.6 - 0.4) }}><div style={{ fontSize: 13.5, fontWeight: 600 }}>Root cause</div><div style={{ marginTop: 3 }}><M size={17} w={600}>Build v2.14.8</M></div></div>
      </Node>
      {TREE.map((g, i) => {
        const p = ease(t, 0.5 + i * 0.12, 0.9 + i * 0.12, OUT) * gone, mute = i === 1 ? 0 : found;
        return (
          <React.Fragment key={g.name}>
            <At x={352} y={g.y + 68} w={124} h={44} style={{ ...PANEL, borderColor: tint(C.line2, C.red, i === 1 ? found : 0), boxShadow: LIFT, display: "grid", placeItems: "center", fontSize: 16, fontWeight: 600, opacity: p * mix(1, 0.55, mute) }}>{g.name}</At>
            {g.leaves.map(([l, n], j) => {
              const q = ease(t, 1.1 + i * 0.15 + j * 0.06, 2.3 + i * 0.15 + j * 0.06, OUT) * gone, hot = i === 1 && j === 0 ? found : 0;
              return (
                <At key={l} x={520} y={g.y + 8 + j * 60} w={596} h={46} style={{ ...PANEL, borderColor: tint(C.line, "#B0153A", hot), color: tint(C.text, "#FFFFFF", hot), opacity: ease(t, 0.8 + i * 0.12, 1.2 + i * 0.12) * gone * mix(1, 0.55, hot ? 0 : found), transform: `scale(${1 + 0.015 * hot})`, whiteSpace: "nowrap" }}>
                  {hot ? <Fill p={hot} /> : null}
                  <span style={{ position: "absolute", left: 16, lineHeight: "44px" }}><M size={15} w={hot ? 600 : 500}>{l}</M></span>
                  <i style={{ position: "absolute", left: 160, top: 17, width: 180, height: 10, borderRadius: 5, background: hot ? "rgba(255,255,255,0.28)" : C.sunk }} /><i style={{ position: "absolute", left: 160, top: 17, width: Math.max(2, 1.8 * n * q), height: 10, borderRadius: 5, background: tint(C.sky, hot ? "#FFFFFF" : "#A9B8C9", hot || found) }} />
                  <span style={{ position: "absolute", left: 340, width: 74, textAlign: "right", lineHeight: "44px" }}><M size={16} w={600} color={tint(C.text, "#FFFFFF", hot)}>{(n * q).toFixed(1)}%</M></span>
                </At>
              );
            })}
          </React.Fragment>
        );
      })}
      <Btn x={948} y={343} w={162} h={40} s={press(t, [PIN]) * mix(0.9, 1, found)} o={found} bg="#fff" color={pin > 0.5 ? C.okText : "#A8163F"}>{pin > 0.5 ? "Pinned" : "Pin as root cause"}</Btn>
    </>
  );
}
export const Card06 = () => (
  <Stage id="az6" n="06" title="Which slice is failing" dur={D6} rate={0.9} poster={5.2}
    label="Animated screen: failures of Payment-API split by region, build and dependency; build v2.14.8 holds 94.2% of them, and pinning it writes that build onto the entity as the root cause"
    shots={[[0, 0, 600, 400, 1], [1, 2.2, 735, 420, 1.4], [4.1, 5.1, 600, 400, 1]]}
    shotsM={[[0, 0, 330, 422, 1.9], [0.8, 1.7, 800, 410, 1.68], [4.15, 4.8, 330, 422, 1.9]]}
    pointer={{ from: [640, 690], moves: [[2.7, 3.85, 1040, 365, 0.16], [4.6, 5.4, 250, 470, -0.1], [5.7, 6.45, 640, 690, 0.12]], clicks: [PIN] }}>
    {(t) => <Slices t={t} />}
  </Stage>
);

/* ---------- 07: the bill, before it arrives ---------- */
const D7 = 6.5, T_ON = 0.85, T_FIX = 3.2, T_OFF = 5.65;
const CHURN = Array.from({ length: 58 }, (_, i) => 0.35 + 0.65 * Math.abs(Math.sin(i * 0.55)) * hash(i + 40) + (i > 30 && i < 42 ? 0.35 : 0));
function Bill({ t }: { t: number }) {
  const cost = steps(t, 22, [[T_ON + 0.05, T_ON + 1.25, 486], [T_FIX + 0.1, T_FIX + 1.2, 28.5], [T_OFF, T_OFF + 0.6, 22]], OUT);
  const pods = on(t, T_ON, T_OFF, 3, 0.8), warn = clamp(on(t, T_ON + 0.05, T_FIX + 0.1, 1.8, 0.8)), banner = on(t, T_ON + 0.35, T_FIX + 0.15, 1.9, 0.72), saved = on(t, T_FIX + 0.7, T_OFF - 0.05, 2.1, 0.58);
  const extra = Math.round(18400 * clamp(ease(t, T_ON + 0.1, T_ON + 1.2, OUT) - ease(t, T_FIX + 0.1, T_FIX + 1.1, OUT))), head = (t / D7 + 0.35) % 1;
  return (
    <>
      <Win title="prod-aks" note="signals" right="142 pods running" />
      {["Pod restarts", "Node CPU", "Request errors", "Queue depth", "Image pulls"].map((r, i) => <At key={r} x={76} y={128 + i * 60} w={328} h={52} style={{ borderRadius: 9, padding: "0 16px", display: "flex", alignItems: "center", gap: 12, fontSize: 16.5, fontWeight: i ? 400 : 600, color: i ? C.dim : C.deep, background: i ? "none" : C.sunk }}><Mark s={i || warn < 0.5 ? "ok" : "warn"} size={16} />{r}</At>)}
      <At x={420} y={108} w={720} h={636} style={{ background: tint(C.panel, "#FFFAF1", warn), borderLeft: `1px solid ${C.line}`, borderRadius: "0 0 12px 0" }} />
      <At x={448} y={130} style={{ fontSize: 21, fontWeight: 600 }}>Pod restarts</At>
      <At x={448} y={176} w={330} h={76} style={{ ...PANEL, display: "flex", gap: 14, alignItems: "center", padding: "0 16px", transform: `scale(${press(t, [T_ON, T_OFF], 0.03)})` }}><Switch p={clamp(pods)} /><div style={{ fontSize: 16, fontWeight: 600, lineHeight: "21px" }}>Index ephemeral<br />pod-ID dimension</div></At>
      <At x={448} y={270} w={330} style={{ display: "flex", gap: 8 }}>
        {["service", "region", "pod_id"].map((l, i) => { const p = i < 2 ? 1 : on(t, T_ON + 0.1, T_FIX + 0.1, 2.6, 0.55); return p > 0.01 ? <span key={l} style={{ padding: "5px 10px", borderRadius: 7, background: i < 2 ? C.pale : "#F9D79B", transform: `scale(${p})`, opacity: clamp(p * 1.5) }}><M size={14} color={i < 2 ? C.deep : C.amberText}>{l}</M></span> : null; })}
      </At>
      <At x={800} y={132} w={312} h={174} style={{ ...PANEL, borderColor: tint(C.line2, C.amber, warn), padding: "17px 20px", boxShadow: LIFT }}>
        <div style={{ fontSize: 15, color: C.dim }}>Forecast this month</div><div style={{ marginTop: 9 }}><Odometer value={cost} size={48} color={tint(C.blue, C.amberText, warn)} /></div><div style={{ position: "absolute", right: 20, top: 82, fontSize: 16, color: C.dim }}>/mo</div>
        <div style={{ marginTop: 13, height: 6, borderRadius: 3, background: C.sunk }}><div style={{ height: 6, borderRadius: 3, width: `${clamp(cost / 510) * 100}%`, background: warn > 0.5 ? G.warm : G.cool }} /></div>
        <div style={{ marginTop: 11 }}><M size={14} color={C.dim}>{(1600 + extra).toLocaleString("en-US")} time series</M></div>
      </At>
      <At x={448} y={326} w={664} h={166} style={{ borderRadius: 12, background: "#fff", border: `1.5px solid ${C.amber}`, opacity: clamp(banner * 1.5 - 0.2), clipPath: `inset(0 0 ${100 * (1 - clamp(banner))}% 0 round 12px)`, transform: `translateY(${-14 * (1 - banner)}px)` }}>
        <div style={{ position: "absolute", left: 20, top: 20, display: "flex", gap: 12 }}><Mark s="warn" size={23} /><div><div style={{ fontSize: 18.5, fontWeight: 600 }}><M size={17.5} w={600}>+{extra.toLocaleString("en-US")}</M> ephemeral time series detected</div><div style={{ fontSize: 15.5, color: C.dim, marginTop: 4 }}>Pods restart often, and each restart is billed as new.</div></div></div>
      </At>
      {banner > 0.02 ? <Btn x={468} y={424} w={430} h={48} s={press(t, [T_FIX], 0.035) * mix(0.94, 1, banner)} o={banner * 2 - 0.6}>Route to Basic Logs ($0.50/GB) + aggregate</Btn> : null}
      <At x={448} y={362} w={664} h={92} style={{ borderRadius: 12, background: G.cool, color: "#fff", boxShadow: "0 16px 32px -12px rgba(15,108,189,0.6)", display: "flex", alignItems: "center", gap: 16, padding: "0 26px", opacity: clamp(saved * 1.6), transform: `scale(${mix(0.86, 1, saved)})`, whiteSpace: "nowrap" }}>
        <svg width="34" height="34" viewBox="0 0 34 34"><circle cx="17" cy="17" r="15.5" stroke="#fff" strokeWidth="2.5" fill="none" /><path d="M10 17.6l5 5 9.4-10.4" stroke="#fff" strokeWidth="3" fill="none" strokeDasharray="22" strokeDashoffset={22 * (1 - seg(t, T_FIX + 0.9, T_FIX + 1.2))} /></svg>
        <span style={{ fontSize: 26, fontWeight: 600 }}>94% cost saved</span><span style={{ fontSize: 18 }}>before the first bill</span>
      </At>
      <At x={448} y={518} w={664} style={{ display: "flex", justifyContent: "space-between", fontSize: 15.5, color: C.dim }}><span>New time series per hour</span><M size={14.5} color={C.dim}>{String(Math.floor(head * 24)).padStart(2, "0")}:{String(Math.floor(((head * 24) % 1) * 60)).padStart(2, "0")}</M></At>
      <At x={448} y={556} w={664} h={160} style={{ borderBottom: `1px solid ${C.line2}` }}>
        {CHURN.map((h, i) => { const p = clamp(on(t, T_ON + 0.1 + i * 0.012, T_FIX + 0.1 + i * 0.008, 2, 0.6), 0, 1.15), near = Math.max(0, 1 - Math.abs(i / 58 - head) * 14); return <i key={i} style={{ position: "absolute", bottom: 0, left: i * 11.5, width: 8, height: 18 + 8 * hash(i) + 94 * h * p + 6 * near, borderRadius: "2px 2px 0 0", background: `linear-gradient(to top, ${tint(spec(i / 57), "#E9A44A", p)} 0, ${tint(spec(i / 57), "#C26A00", p)} 126px)` }} />; })}
        <div style={{ position: "absolute", left: head * 664, top: -8, bottom: 0, width: 2, background: C.text, opacity: Math.min(1, head * 20, (1 - head) * 20) }}><i style={{ position: "absolute", left: -5, top: -4, width: 12, height: 12, borderRadius: 6, background: C.text }} /></div>
      </At>
    </>
  );
}
export const Card07 = () => (
  <Stage id="az7" n="07" title="The bill, before it arrives" dur={D7} rate={0.88} poster={2.6}
    label="Animated screen: indexing pod IDs pushes the monthly forecast from $22 to $486 and a guardrail opens; routing to Basic Logs and aggregating brings it down to $28.50, a 94% saving"
    shots={[[0, 0, 600, 400, 1], [1.05, 2.3, 730, 432, 1.25], [4.5, 5.55, 600, 400, 1]]}
    shotsM={[[0, 0, 640, 340, 2.05], [1, 1.6, 850, 340, 2.05], [2.2, 2.9, 720, 380, 1.95], [3.45, 3.95, 800, 340, 1.8], [4.9, 5.5, 640, 340, 2.05]]}
    pointer={{ from: [640, 420], moves: [[0.1, 0.75, 484, 216, 0.16], [2.25, 3.05, 700, 450, -0.14], [3.5, 4.2, 980, 500, 0.12], [4.8, 5.55, 484, 216, -0.12], [5.8, 6.45, 640, 420, 0.14]], clicks: [T_ON, T_FIX, T_OFF] }}>
    {(t) => <Bill t={t} />}
  </Stage>
);
