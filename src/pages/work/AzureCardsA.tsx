/* Azure cards 00 to 03: see the cause, then set the model up.
   All names, counts and times inside the screens are sample data. */
import React from "react";
import { At, Badge, Btn, C, Dots, LIFT, M, Mark, MONO, Node, OUT, PANEL, Slider, Stage, Svg, Tabs, Win, Wire, clamp, ease, hash, mix, on, press, seg, spring, steps, tint, wire, type State, Fill, G, spec } from "./azureKit";

const pad = (n: number, l = 2) => String(Math.floor(n)).padStart(l, "0");

/* ---------- 00: 412 alerts, one cause ---------- */
const D0 = 7.5, HIT = 2.85, RAW = 6.35;
// resource, message, state, edge it folds into
const KIND: [string, string, State, number][] = [
  ["redis-03", "evictions 89%", "bad", 2], ["pay-7f", "p99 at 2.4 s", "warn", 1], ["checkout-2", "503 at 4%", "bad", 0], ["redis-01", "memory 97%", "bad", 2],
  ["pay-1c", "retries 1,204", "warn", 1], ["redis-02", "hits at 41%", "warn", 2], ["fraud-ai", "slow replies", "warn", 3], ["redis-03", "slow log 90 ms", "bad", 2], ["gateway-1", "queue rising", "warn", 0],
];
const kind = (id: number, col: number) => KIND[Math.floor(hash(id * 7 + col * 31) * KIND.length)];
const Row = React.memo(({ id, col }: { id: number; col: number }) => { const k = kind(id, col); return <><Mark s={k[2]} size={12} /><span style={{ color: C.text, fontWeight: 500 }}>{k[0]}</span><span style={{ color: C.dim }}>{k[1]}</span></>; });
const EDGE = [wire(640, 396, 684, 396), wire(854, 396, 900, 236), wire(854, 396, 900, 396), wire(854, 396, 900, 616)];
const MID = [[662, 396], [877, 316], [877, 396], [877, 506]];
const SPEED = [4.4, 6];

function Storm({ t }: { t: number }) {
  const made = on(t, HIT, RAW, 2.4, 0.8), m = clamp(made), told = on(t, HIT + 0.6, RAW, 2.2, 0.85), cause = on(t, HIT + 0.95, RAW - 0.05, 1.9, 0.72);
  const rows: React.ReactNode[] = [];
  if (t < HIT + 1.05 || t > RAW) for (let col = 0; col < 2; col++) {
    const v = SPEED[col], p = t < HIT ? v * t : t < RAW ? v * (HIT + (1 - Math.exp(-(t - HIT) * 7)) / 7) : v * (t - D0), base = Math.floor(p), fr = p - base;
    for (let j = -1; j < 23; j++) {
      const id = j - base, h = hash(id * 3 + col * 17), X = 76 + col * 184, Y = 162 + (j + fr) * 25;
      const g = t < RAW ? ease(t, HIT + 0.05 + h * 0.4, HIT + 0.6 + h * 0.42) : 1 - ease(t, RAW + 0.05 + h * 0.3, RAW + 0.6 + h * 0.4, OUT);
      if (g >= 1) continue;
      const [mx, my] = MID[kind(id, col)[3]], hot = 0.5 + 0.5 * Math.sin((t / D0) * Math.PI * 2 * 11 + h * 9), bad = kind(id, col)[2] === "bad";
      rows.push(
        <div key={`${col}:${id}`} style={{ position: "absolute", left: 0, top: 0, zIndex: 5, width: 180, height: 22, padding: "0 6px", display: "flex", gap: 6, alignItems: "center", borderRadius: 5, font: `400 11.5px ${MONO}`, letterSpacing: "-0.05em", whiteSpace: "nowrap", overflow: "hidden",
          background: bad ? tint("#FFF7F8", "#F9D3DB", hot) : tint("#FFFBF2", "#FBE3B8", hot), opacity: clamp((Y - 146) / 16) * clamp((728 - Y) / 24) * clamp((1 - g) * 3),
          transform: `translate(${mix(X, mx - 90, g)}px, ${mix(Y, my - 11, g) + Math.sin(g * Math.PI) * (h - 0.5) * 120}px) scale(${mix(1, 0.16, g)})` }}><Row id={id} col={col} /></div>
      );
    }
  }
  const dimG = mix(0.42, 1, m), flow = -(t / D0) * 12 * 18, hot = t > HIT + 0.9 && t < RAW;
  const count = Math.round(mix(371, 412, seg(t, 0, 2.6)));
  const cs = 50 * 60 * 100 + 1408 + Math.floor(t * 100), back = seg(t, 5.7, 6.1) * (1 - seg(t, RAW, RAW + 0.15));
  return (
    <>
      <Win title="Service map" note="checkout, production" right={<M size={16} w={600} color={C.text}>22:{pad((cs / 6000) % 60)}:{pad((cs / 100) % 60)}.{pad(cs % 100)} UTC</M>} />
      <At x={60} y={108} w={392} h={636} style={{ background: C.bg, borderRight: `1px solid ${C.line}`, borderRadius: "0 0 0 12px" }} />
      <Dots x={452} y={108} w={688} h={636} />
      <At x={80} y={122} w={350} style={{ fontSize: 15.5, fontWeight: 600, color: tint(C.redText, C.dim, told) }}>{told > 0.5 ? "412 alerts suppressed" : `${count} alerts firing`}</At>
      <At x={96} y={330} w={320} style={{ opacity: back, transform: `translateY(${12 * (1 - back)}px)` }}>
        <div style={{ font: `600 120px/110px ${MONO}`, color: C.blue }}>1</div><div style={{ fontSize: 24, fontWeight: 600, marginTop: 14 }}>cause to fix</div><div style={{ fontSize: 16, color: C.dim, marginTop: 4 }}>instead of 412 alerts to read</div>
      </At>
      <Btn x={470} y={126} w={238} h={46} s={press(t, [HIT, RAW])} bg={tint(C.blue, C.deep, m)}>{m > 0.5 ? "Show raw alerts" : "Synthesize health model"}</Btn>
      <Svg>
        {EDGE.map((d, i) => <Wire key={i} d={d} color={i === 2 && hot ? C.red : i === 0 && hot ? C.amber : C.sky} phase={i === 2 ? -flow : flow} o={dimG} width={i === 2 ? 1.5 + cause : 1.5} />)}
      </Svg>
      <Node x={470} y={360} w={170} name="Global-Gateway" s="ok" sub="Healthy" o={dimG} />
      <Node x={684} y={360} w={170} name="Checkout-API" s={hot ? "warn" : "ok"} sub={hot ? "Slow, waiting" : "Healthy"} o={dimG} />
      <Node x={900} y={200} w={222} name="Payment-Service" s="ok" sub="Healthy" o={dimG} />
      <Node x={900} y={360 - 12 * cause} w={222} h={72 + 92 * cause} name="Redis-Cluster" s={hot ? "bad" : "ok"} sub={hot ? "Unhealthy" : "Healthy"} o={dimG} fill={hot ? clamp(cause) : 0} glow={hot ? clamp(cause) * (0.65 + 0.35 * Math.sin(t * 7)) : 0}>
        <div style={{ position: "absolute", left: 9, right: 9, top: 68, height: 84, padding: "10px 5px", borderTop: "1px solid rgba(255,255,255,0.4)", opacity: clamp(cause * 1.6 - 0.4), transform: `translateX(${-24 * (1 - cause)}px)` }}>
          <div style={{ fontSize: 13, fontWeight: 600 }}>Root cause</div><div style={{ fontSize: 14.5, fontWeight: 600, marginTop: 3 }}>Eviction rate 89% · East US</div><div style={{ fontSize: 13, marginTop: 3 }}>412 alerts suppressed</div>
        </div>
      </Node>
      <Node x={900} y={580} w={222} name="Foundry-Fraud-Agent" s="ok" sub="Healthy" o={dimG} />
      {rows}
    </>
  );
}
export const Card00 = () => (
  <Stage id="az0" n="00" title="412 alerts, one cause" dur={D0} poster={5}
    label="Animated screen: 412 alerts scroll past; the pointer clicks Synthesize health model and they fold into the links of a five-service map, where Redis-Cluster shows the root cause, an eviction rate of 89% in East US"
    shots={[[0, 0, 600, 400, 1], [1.8, 3, 735, 400, 1.38], [5.5, 6.6, 600, 400, 1]]}
    shotsM={[[0, 0, 330, 400, 1.85], [1.9, 2.75, 590, 380, 2], [3.4, 4.1, 890, 440, 2], [5.4, 6.15, 330, 400, 1.85]]}
    pointer={{ from: [760, 660], moves: [[1.75, 2.75, 640, 152, 0.18], [3.7, 4.5, 1060, 470, -0.16], [5.4, 6.25, 640, 152, 0.12], [6.6, 7.45, 760, 660, -0.14]], clicks: [HIT, RAW] }}>
    {(t) => <Storm t={t} />}
  </Stage>
);

/* ---------- 01: found without an agent ---------- */
const D1 = 6, GO = 0.8, END1 = 5.3;
const GROUPS = [{ name: "AKS-Checkout", what: "pods", n: 10, x: 430 }, { name: "Postgres-Primary", what: "VMs", n: 8, x: 662 }, { name: "AI-Containers", what: "containers", n: 6, x: 894 }];
function Discover({ t }: { t: number }) {
  const born = (k: number) => spring(t - GO - 0.15 - k * 0.04, 2.5, 0.55) * (1 - ease(t, END1 + (27 - k) * 0.008, END1 + 0.3 + (27 - k) * 0.008));
  const live = clamp(on(t, GO, END1, 2.6, 0.85)), secs = 78 * seg(t, GO + 0.05, 3.25) * (1 - seg(t, END1, END1 + 0.25)), done = on(t, 3.3, END1, 2.2, 0.6);
  const flow = -(t / D1) * 12 * 12, seen = Array.from({ length: 28 }, (_, k) => born(k)).filter((p) => p > 0.5).length;
  const field = (y: number, l: string, v: string) => <At x={84} y={y} w={292}><div style={{ fontSize: 14.5, color: C.dim }}>{l}</div><div style={{ ...PANEL, marginTop: 7, height: 46, padding: "0 14px", lineHeight: "44px", fontSize: 16, fontWeight: 500, display: "flex", justifyContent: "space-between" }}>{v}<svg width="12" height="44" viewBox="0 0 12 44"><path d="M2 20l4 4 4-4" stroke={C.dim} strokeWidth="1.6" fill="none" /></svg></div></At>;
  return (
    <>
      <Win title="Data collection rule" note="new" right={<>Time to first signal <M size={22} w={600} color={tint(C.text, C.okText, done)}>{pad(secs / 60)}:{pad(secs % 60)}.{Math.floor((secs * 10) % 10)}</M></>} />
      <At x={60} y={108} w={340} h={636} style={{ borderRight: `1px solid ${C.line}` }} />
      <Dots x={400} y={108} w={740} h={636} />
      {field(136, "Subscription", "Prod-Core")}
      {field(232, "Region", "East US")}
      <At x={84} y={328} style={{ fontSize: 14.5, color: C.dim }}>Protocol</At>
      <Tabs x={84} y={356} w={142} items={["OTLP", "eBPF"]} pos={0} />
      <Btn x={84} y={446} w={292} h={50} s={press(t, [GO])} bg={tint(C.blue, C.deep, live)}>{live > 0.5 ? (done > 0.5 ? "Discovery on" : "Listening for signals") : "Enable OTLP auto-discovery"}</Btn>
      <At x={84} y={512} w={292} style={{ fontSize: 15, color: C.dim, lineHeight: "22px" }}>Nothing to install on the machines. Services report themselves.</At>
      <At x={84} y={640} w={292} style={{ fontSize: 15, color: C.dim }}><M size={44} w={600} color={C.text}>{seen}</M><div>entities found</div></At>
      <At x={600} y={390} w={340} style={{ textAlign: "center", fontSize: 17, color: C.dim, opacity: 1 - live }}>No entities yet</At>
      <Svg>
        {GROUPS.map((g, i) => <Wire key={g.name} d={wire(g.x + 108, 340, 770, 224, true)} color={C.blue} phase={-flow} draw={born(1 + i)} o={born(1 + i)} />)}
        {[0, 1].map((i) => <Wire key={i} d={`M${GROUPS[i].x + 216} 376H${GROUPS[i + 1].x}`} color={C.blue} phase={flow} draw={born(6 + i)} o={born(6 + i)} width={2} />)}
        {GROUPS.map((g, i) => <Wire key={g.what} d={`M${g.x + 108} 412V448`} color={C.sky} draw={born(4 + i * 8)} o={born(4 + i * 8)} />)}
      </Svg>
      <Node x={670} y={152} w={200} name="OTel-Collector" s="ok" sub="Receiving" o={born(0) * 1.5} scale={mix(0.6, 1, born(0))} />
      {GROUPS.map((g, i) => {
        const p = born(1 + i), first = 4 + GROUPS.slice(0, i).reduce((a, q) => a + q.n, 0);
        return (
          <React.Fragment key={g.name}>
            <Node x={g.x} y={340} w={216} name={g.name} s="ok" sub="Healthy" o={p * 1.5} scale={mix(0.6, 1, p)} />
            <At x={g.x} y={448} w={216} h={154} style={{ ...PANEL, opacity: clamp(p) }}><div style={{ padding: "12px 15px", fontSize: 14.5, color: C.dim }}><M size={15} w={600} color={C.text}>{g.n}</M> {g.what}</div></At>
            {Array.from({ length: g.n }, (_, c) => { const q = born(first + c); return <At key={c} x={g.x + 15 + (c % 5) * 38} y={492 + Math.floor(c / 5) * 44} w={32} h={32} style={{ borderRadius: i === 1 ? 5 : i === 2 ? 16 : 9, background: `linear-gradient(135deg, ${spec((i * 5 + (c % 5)) / 15)}, ${spec((i * 5 + (c % 5) + 3.5) / 15)})`, opacity: clamp(q * 2), transform: `scale(${q})` }} />; })}
          </React.Fragment>
        );
      })}
      <Badge x={572} y={650} p={done} bg={G.grow}>28 entities mapped · zero legacy agents</Badge>
    </>
  );
}
export const Card01 = () => (
  <Stage id="az1" n="01" title="Found without an agent" dur={D1} rate={0.86} poster={4.4}
    label="Animated screen: one click on Enable OTLP auto-discovery and 28 entities appear on an empty map in 1 minute 18 seconds, with no agents installed"
    shots={[[0, 0, 600, 400, 1], [1, 2.2, 680, 408, 1.12], [4.9, 5.9, 600, 400, 1]]}
    shotsM={[[0, 0, 270, 380, 2.2], [0.95, 1.8, 770, 410, 1.68], [4.95, 5.8, 270, 380, 2.2]]}
    pointer={{ from: [330, 650], moves: [[0.05, 0.7, 250, 474, 0.14], [1.4, 2.3, 990, 660, -0.12], [4.9, 5.9, 330, 650, 0.12]], clicks: [GO] }}>
    {(t) => <Discover t={t} />}
  </Stage>
);

/* ---------- 02: the same pods, three ways to read them ---------- */
const D2 = 7, TA = 0.75, TE = 3.55, TS = 6.05;
type R = [number, number, number, number];
const S2: R[] = [[130, 380, 260, 92], [470, 380, 260, 92], [810, 380, 260, 92]];
const A2: R = [340, 262, 520, 330];
const E2: R[] = [0, 1, 2].map((i) => [84 + i * 352, 262, 328, 330]);
const JOURNEY = [["Storefront", 41], ["Checkout", 33], ["Fulfillment", 44]] as const;
const CHIP = [["Setup", "2 steps, 4 min"], ["Setup", "1 rule, 2 min"], ["Setup", "0 queries, 3 min"]];
function Tiers({ t }: { t: number }) {
  const merge = TA + 1.0, pA = spring(t - merge, 1.7, 0.78), pE = spring(t - TE, 1.6, 0.78), pS = spring(t - TS, 1.8, 0.9);
  const pos = on(t, TA, TS, 2.2, 0.8) + on(t, TE, TS, 2.2, 0.8);
  const inS = clamp(1 - seg(t, TA, TA + 0.2) + seg(t, TS + 0.25, TS + 0.5)), inA = seg(t, merge + 0.3, merge + 0.6) * (1 - seg(t, TE, TE + 0.2)), inE = seg(t, TE + 0.35, TE + 0.65) * (1 - seg(t, TS, TS + 0.2));
  const hide = 1 - seg(t, TA, TA + 0.2) * (1 - seg(t, merge, merge + 0.2));
  const box = S2.map((s, i) => s.map((v, j) => mix(mix(mix(v, A2[j], pA), E2[i][j], pE), v, pS)) as R);
  const tab = Math.round(clamp(pos, 0, 2)), kql = on(t, TE + 0.8, TS, 2.2, 0.6);
  return (
    <>
      <Win title="Health model" note="pick your workload" right={<>{CHIP[tab][0]} <M size={16} w={600} color={C.blue}>{CHIP[tab][1]}</M></>} />
      <Dots x={60} y={196} w={1080} h={548} r={0} />
      <Tabs x={84} y={128} w={196} items={["Startup SaaS", "AKS Microservices", "Enterprise SLA"]} pos={pos} s={press(t, [TA, TE, TS], 0.015)} />
      <Svg o={inS}>{[0, 1].map((i) => <Wire key={i} d={`M${box[i][0] + box[i][2]} 426H${box[i + 1][0]}`} color={C.blue} phase={-(t / D2) * 12 * 14} />)}</Svg>
      {box.map(([x, y, w, h], i) => (
        <At key={i} x={x} y={y} w={w} h={h} style={{ ...PANEL, borderColor: C.line2, boxShadow: LIFT, opacity: hide }}>
          <div style={{ position: "absolute", left: 18, top: 18, opacity: inS, whiteSpace: "nowrap" }}><div style={{ fontSize: 18, fontWeight: 600 }}>{["Web app", "API", "Postgres"][i]}</div><div style={{ display: "flex", gap: 6, marginTop: 6, fontSize: 15, alignItems: "center", color: C.okText }}><Mark s="ok" size={14} />Healthy</div></div>
          {i === 2 ? <div style={{ position: "absolute", left: 28, top: 26, opacity: inA, whiteSpace: "nowrap" }}><div style={{ fontSize: 22, fontWeight: 600 }}>Checkout pods</div><div style={{ marginTop: 9, display: "inline-block", padding: "6px 11px", borderRadius: 7, background: C.sunk }}><M size={15} color={C.deep}>cluster=prod-aks AND tier=checkout</M></div><div style={{ marginTop: 14, fontSize: 16, color: C.dim }}><M size={17} w={600} color={C.text}>142</M> pods, one entity</div></div> : null}
          <div style={{ position: "absolute", left: 24, right: 20, top: 24, opacity: inE, whiteSpace: "nowrap" }}><div style={{ fontSize: 22, fontWeight: 600 }}>{JOURNEY[i][0]}</div><div style={{ marginTop: 10, fontSize: 15.5, color: C.dim }}><M size={34} w={600} color={C.text}>99.95%</M> target</div><div style={{ position: "absolute", top: 134, fontSize: 15, color: C.dim }}>Error budget left <M size={16} w={600} color={C.text}>{Math.round((JOURNEY[i][1] / 47) * 100)}%</M></div></div>
        </At>
      ))}
      {/* 142 pods: a crowd, then one entity, then three error budgets */}
      {Array.from({ length: 142 }, (_, k) => {
        const b = spring(t - TA - 0.05 - hash(k) * 0.4, 2.8, 0.6), out = seg(t, TS, TS + 0.25);
        if (b <= 0 || out >= 1) return null;
        const d = (k % 24) * 0.006 + Math.floor(k / 24) * 0.02, a = ease(t, merge + d, merge + 0.6 + d), e = ease(t, TE + 0.02 + d, TE + 0.65 + d);
        const c = k % 24, r = Math.floor(k / 24), g = k % 3, j = Math.floor(k / 3), left = j < JOURNEY[g][1];
        const x = mix(mix(98 + c * 43.6 + (hash(k + 9) - 0.5) * 14, 372 + c * 19.4, a), E2[g][0] + 24 + j * 5.9, e), y = mix(mix(226 + r * 82 + (hash(k + 5) - 0.5) * 26, 440 + r * 21, a), 458, e);
        const w = mix(mix(26, 13, a), 4, e), h = mix(mix(26, 13, a), 54, e);
        return <i key={k} style={{ position: "absolute", left: 0, top: 0, zIndex: 3, width: w, height: h, borderRadius: mix(mix(7, 4, a), 1.5, e), background: tint(spec(c / 23), left ? spec((g * 47 + j) / 141) : "#C4D8EE", e), opacity: clamp(b * 2) * (1 - out), transform: `translate(${x}px, ${y}px) scale(${b})` }} />;
      })}
      <Badge x={84} y={654} p={kql}>Zero KQL written</Badge>
    </>
  );
}
export const Card02 = () => (
  <Stage id="az2" n="02" title="Same pods, three ways to read them" dur={D2} rate={0.92} poster={5.2}
    label="Animated screen: under AKS Microservices, 142 loose pods merge into one entity defined by a tag rule; under Enterprise SLA the same pods become three customer journeys with error budgets"
    shots={[[0, 0, 600, 400, 1], [1.75, 2.7, 600, 420, 1.1], [3.4, 4.2, 600, 400, 1]]}
    shotsM={[[0, 0, 330, 340, 1.9], [1.5, 2.4, 600, 410, 1.85], [2.95, 3.45, 440, 330, 1.75], [3.7, 4.6, 430, 420, 1.62], [5.4, 5.95, 330, 340, 1.9]]}
    pointer={{ from: [240, 180], moves: [[0.05, 0.65, 400, 158, 0.14], [2.75, 3.45, 600, 158, -0.12], [4.2, 5, 690, 520, 0.12], [5.25, 5.95, 200, 158, -0.12], [6.3, 6.95, 240, 180, 0.1]], clicks: [TA, TE, TS] }}>
    {(t) => <Tiers t={t} />}
  </Stage>
);

/* ---------- 03: one rule for 64 services ---------- */
const D3 = 6.5;
const BLIP: Record<number, number> = { 13: 8, 27: 11, 38: 14, 52: 18 };
function Quorum({ t }: { t: number }) {
  const list: [number, number, number][] = [[1.3, 3.5, 20], [5.35, 6.1, 5]], v = steps(t, 5, list), grab = on(t, 1.2, 3.6, 3, 0.7) + on(t, 5.25, 6.15, 3, 0.7);
  // each blip clears at the moment the threshold passes it
  const cross = (n: number) => { for (let q = 1.3; q < 3.5; q += 0.01) if (steps(q, 5, list) >= n) return q; return 3.5; };
  const under = (n: number) => { for (let q = 5.35; q < 6.1; q += 0.01) if (steps(q, 5, list) < n) return q; return 6.1; };
  const failing = Object.values(BLIP).filter((n) => n > v).length, calm = on(t, 3.6, 5.3, 2.2, 0.62);
  const head = (x: number, n: string, l: string) => <At x={x} y={130} style={{ display: "flex", gap: 9, alignItems: "center", fontSize: 17, fontWeight: 600, whiteSpace: "nowrap" }}><span style={{ width: 24, height: 24, borderRadius: 12, background: C.pale, color: C.deep, display: "grid", placeItems: "center", font: `600 13px ${MONO}` }}>{n}</span>{l}</At>;
  return (
    <>
      <Win title="Entity rule" note="checkout-platform" right="Applies to new services too" />
      <At x={384} y={108} w={358} h={636} style={{ background: C.panel, borderLeft: `1px solid ${C.line}`, borderRight: `1px solid ${C.line}` }} />
      {head(84, "1", "Match by tag")}{head(408, "2", "Decide what counts")}{head(766, "3", "See who it covers")}
      {[["tier", "checkout"], ["env", "prod"], ["team", "any"]].map(([k, val], i) => (
        <At key={k} x={84} y={180 + i * 62} w={276} h={50} style={{ ...PANEL, display: "flex", alignItems: "center", gap: 10, padding: "0 14px" }}><M size={15} color={C.dim}>{k}</M><M size={15} color={C.faint}>=</M><span style={{ padding: "4px 10px", borderRadius: 6, background: C.pale }}><M size={15} color={C.deep}>{val}</M></span></At>
      ))}
      <At x={84} y={392} w={276} style={{ fontSize: 15.5, color: C.dim, lineHeight: "23px" }}><M size={44} w={600} color={C.text}>64</M><div style={{ marginTop: 6 }}>services match. They all follow this one rule.</div></At>

      <At x={408} y={180} w={312} style={{ fontSize: 19, lineHeight: "30px", fontWeight: 500 }}>Mark a service degraded if more than</At>
      <At x={408} y={252} w={312}><M size={58} w={600} color={C.blue}>{Math.round(v)}%</M><div style={{ fontSize: 19, fontWeight: 500, marginTop: 2 }}>of its pods fail</div></At>
      <Slider x={420} y={400} w={286} p={v / 30} grab={grab} />
      <At x={408} y={426} w={310} style={{ display: "flex", justifyContent: "space-between" }}><M size={14} w={400} color={C.faint}>0%</M><M size={14} w={400} color={C.faint}>30%</M></At>
      <At x={408} y={492} w={310} h={100} style={{ ...PANEL, border: 0, isolation: "isolate", color: "#fff", padding: "16px 18px", display: "flex", gap: 16, alignItems: "center" }}><Fill g={G.cool} /><Fill p={failing ? 1 : 1 - seg(t, 3.0, 3.3)} /><M size={46} w={600}>{failing}</M><div style={{ fontSize: 15.5, lineHeight: "21px" }}>{failing === 1 ? "service" : "services"} would<br />page someone</div></At>
      <Badge x={408} y={620} p={calm}>4 false alarms silenced</Badge>

      <Node x={766} y={176} w={350} name="checkout-platform" s="ok" sub="Healthy the whole time" />
      <Svg><Wire d="M941 248V276" color={C.sky} /></Svg>
      <At x={766} y={276} w={350} h={392} style={{ ...PANEL, borderColor: C.line2 }} />
      {Array.from({ length: 64 }, (_, k) => {
        const n = BLIP[k], bad = n !== undefined && n > v, t0 = n ? cross(n) : 0, tick = n ? 1 + 0.28 * Math.sin(Math.PI * seg(t, t0, t0 + 0.35)) + 0.2 * Math.sin(Math.PI * seg(t, under(n), under(n) + 0.3)) : 1;
        return <At key={k} x={783 + (k % 8) * 40} y={294 + Math.floor(k / 8) * 45} w={35} h={35} style={{ borderRadius: 8, zIndex: n ? 2 : 1, display: "grid", placeItems: "center", background: bad ? G.heat : n ? C.okBg : C.sunk, border: bad ? 0 : `1.5px solid ${bad ? C.amber : n ? C.ok : C.line2}`, transform: `scale(${tick})`, boxShadow: bad ? `0 0 0 ${3 + 2 * Math.sin((t / D3) * Math.PI * 2 * 8 + k)}px rgba(196,24,60,0.16)` : "none" }}>{n ? <M size={12} w={600} color={bad ? "#fff" : C.okText}>{n}%</M> : <Mark s="ok" size={13} />}</At>;
      })}
      <At x={766} y={684} w={350} style={{ fontSize: 14.5, color: C.dim }}>Numbers show the share of pods failing</At>
    </>
  );
}
export const Card03 = () => (
  <Stage id="az3" n="03" title="One rule for 64 services" dur={D3} rate={0.9} poster={4.4}
    label="Animated screen: dragging a threshold from 5% to 20% of failing pods turns four amber services back to healthy one at a time, while the parent service stays healthy throughout"
    shots={[[0, 0, 600, 400, 1], [1, 2.1, 740, 410, 1.28], [4.6, 5.7, 600, 400, 1]]}
    shotsM={[[0, 0, 400, 400, 1.75], [0.85, 1.6, 780, 400, 1.68], [4.7, 5.3, 560, 400, 1.75], [5.9, 6.4, 400, 400, 1.75]]}
    pointer={{ from: [560, 610], moves: [[0.3, 1.1, 420 + (5 / 30) * 286 + 2, 402, 0.14], [1.3, 3.5, 420 + (20 / 30) * 286 + 2, 402, 0], [3.8, 4.4, 660, 560, 0.1], [4.7, 5.25, 420 + (20 / 30) * 286 + 2, 402, -0.1], [5.35, 6.1, 420 + (5 / 30) * 286 + 2, 402, 0], [6.15, 6.48, 560, 610, 0.05]], hold: [[1.2, 3.6], [5.27, 6.12]] }}>
    {(t) => <Quorum t={t} />}
  </Stage>
);
