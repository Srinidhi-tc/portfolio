/* Azure cards 08 to 11: silence, agents, the fix, and what it is worth.
   All names, prices, counts and times inside the screens are sample data; card 11 shows targets, not results. */
import React from "react";
import { At, Badge, Btn, C, Dots, LIFT, M, Mark, Node, OUT, PANEL, Stage, Svg, Tabs, Win, Wire, clamp, ease, mix, on, press, seg, steps, tint, toneText, wire, type State, Fill, G } from "./azureKit";

/* ---------- 08: silence is not healthy ---------- */
const D8 = 6, CUT = 0.9, BACK = 5;
/** Heartbeat trace. The right edge is now; the past scrolls left. */
const beat = (t: number, cut: boolean) => {
  let d = "";
  for (let x = 0; x <= 280; x += 2) {
    const tau = t - (280 - x) / 150, live = !cut || tau < CUT || tau > BACK, q = ((((tau / D8) * 8) % 1) + 1) % 1;
    const y = !live ? 0 : q < 0.1 ? Math.sin(q * 10 * Math.PI) * 6 : q > 0.2 && q < 0.3 ? -Math.sin((q - 0.2) * 10 * Math.PI) * 34 : q >= 0.3 && q < 0.38 ? Math.sin((q - 0.3) * 12.5 * Math.PI) * 12 : 0;
    d += `${x ? "L" : "M"}${x} ${(45 + y).toFixed(1)}`;
  }
  return d;
};
const HOPS = ["Stock-API", "Cart-Service", "Storefront"];
function Silence({ t }: { t: number }) {
  const lost = t > CUT + 0.35 && t < BACK + 0.15, p = on(t, CUT + 0.35, BACK + 0.15, 2, 0.7), age = t < CUT ? 1 : t < BACK ? 1 + 133 * ease(t, CUT, 3.6, (q) => q * q * (3 - 2 * q)) : 1;
  const col = (i: number) => 84 + i * 352, w = 328;
  const card = (i: number, title: string, body: React.ReactNode, st: State, dashed = false) => (
    <At key={i} x={col(i)} y={184} w={w} h={476} style={{ background: C.bg, borderRadius: 14, border: `${dashed ? "1.5px dashed" : "1.5px solid"} ${st === "none" ? C.none : C.line2}`, boxShadow: dashed ? "none" : LIFT }}>
      <div style={{ padding: "20px 22px", fontSize: 15, color: C.dim }}>{title}</div>{body}
    </At>
  );
  const label = (st: State, s: string) => <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 8, fontSize: 18, fontWeight: 600, color: toneText(st) }}><Mark s={st} size={19} />{s}</div>;
  return (
    <>
      <Win title="Health states" note="edge cases" right={null} />
      <Dots x={60} y={108} w={1080} h={636} />
      <Btn x={84} y={122} w={224} h={46} s={press(t, [CUT, BACK])} bg={lost ? C.deep : C.blue}>{lost ? "Reconnect network" : "Cut the network"}</Btn>
      <At x={328} y={134} style={{ fontSize: 16, color: C.dim }}>{lost ? "Inventory-DB cannot be reached" : "Every signal is arriving"}</At>
      {card(0, "Live signal", <div style={{ padding: "0 22px" }}><div style={{ fontSize: 24, fontWeight: 600 }}>Catalog-API</div>{label("ok", "Healthy")}<div style={{ margin: "26px -8px 0", height: 126, borderRadius: 10, overflow: "hidden", position: "relative", isolation: "isolate" }}><Fill g={G.cool} /><svg width="296" height="90" viewBox="0 0 280 90" preserveAspectRatio="none" style={{ marginTop: 18, display: "block" }}><path d={beat(t, false)} stroke="#fff" strokeWidth="2.6" fill="none" /></svg></div><div style={{ marginTop: 22, fontSize: 15, color: C.dim }}>Last signal</div><M size={30} w={600}>00m 01s</M></div>, "ok")}
      {card(1, lost ? "Signal lost" : "Live signal", <div style={{ padding: "0 22px" }}><div style={{ fontSize: 24, fontWeight: 600 }}>Inventory-DB</div>{lost ? label("none", "No data") : label("ok", "Healthy")}<div style={{ margin: "26px -8px 0", height: 126, borderRadius: 10, overflow: "hidden", position: "relative", isolation: "isolate", background: "#F1F3F6" }}><Fill g={G.cool} p={lost ? 1 - p : 1} /><svg width="296" height="90" viewBox="0 0 280 90" preserveAspectRatio="none" style={{ marginTop: 18, display: "block" }}><path d={beat(t, true)} stroke={lost ? tint("#FFFFFF", C.none, p) : "#fff"} strokeWidth="2.6" fill="none" strokeDasharray={lost ? "5 5" : undefined} /></svg></div><div style={{ marginTop: 22, fontSize: 15, color: C.dim }}>Last signal</div><M size={30} w={600} color={lost ? toneText("none") : C.text}>{String(Math.floor(age / 60)).padStart(2, "0")}m {String(Math.floor(age % 60)).padStart(2, "0")}s</M>{lost ? <span style={{ fontSize: 16, color: C.dim, marginLeft: 8 }}>ago</span> : null}<div style={{ marginTop: 22, fontSize: 15.5, lineHeight: "22px", color: C.dim, opacity: clamp(p) }}>Never shown as healthy after 120 s of silence.</div></div>, lost ? "none" : "ok", lost)}
      {card(2, "Three services downstream", null, "ok")}
      <Svg>{[0, 1].map((i) => <Wire key={i} d={`M${col(2) + 164} ${308 + i * 96}V${332 + i * 96}`} color={lost ? C.none : C.sky} />)}<Wire d={wire(col(1) + w, 268, col(2) + 22, 272)} color={lost ? C.none : C.sky} phase={lost ? undefined : -(t / D8) * 12 * 14} /></Svg>
      {HOPS.map((h, i) => {
        const q = on(t, CUT + 0.8 + i * 0.32, BACK + 0.1 + i * 0.06, 2.4, 0.6);
        return <React.Fragment key={h}><Node x={col(2) + 22} y={236 + i * 96} w={284} name={h} s={q > 0.5 ? "none" : "ok"} sub={q > 0.5 ? "Waiting on Inventory-DB" : "Healthy"} scale={1 + 0.03 * Math.sin(Math.PI * clamp(q))} right={<span style={{ fontSize: 13, fontWeight: 600, padding: "3px 9px", borderRadius: 7, background: C.pale, color: C.deep, opacity: clamp(q), transform: `scale(${q})` }}>Alert held</span>} /></React.Fragment>;
      })}
      <Badge x={col(2) + 22} y={556} p={on(t, CUT + 1.9, BACK, 2.2, 0.6)}>3 false alarms held</Badge>
    </>
  );
}
export const Card08 = () => (
  <Stage id="az8" n="08" title="Silence is not healthy" dur={D8} rate={0.84} poster={4.2}
    label="Animated screen: when the network to Inventory-DB is cut, its card turns to a dashed grey No data state with a rising last-signal timer instead of staying green, and three downstream alerts are held"
    shots={[[0, 0, 600, 400, 1], [1.2, 2.4, 750, 420, 1.22], [4.2, 5, 600, 400, 1]]}
    shotsM={[[0, 0, 330, 400, 1.75], [1.05, 1.8, 600, 440, 1.95], [2.6, 3.4, 930, 440, 1.95], [4.3, 4.9, 330, 400, 1.75]]}
    pointer={{ from: [420, 660], moves: [[0.1, 0.8, 240, 148, 0.16], [1.5, 2.5, 640, 520, -0.12], [3, 3.7, 960, 640, 0.1], [4.1, 4.9, 240, 148, -0.12], [5.2, 5.95, 420, 660, 0.12]], clicks: [CUT, BACK] }}>
    {(t) => <Silence t={t} />}
  </Stage>
);

/* ---------- 09: the same model, for AI agents ---------- */
const D9 = 7, SLIP = 0.8, HOV = 3.5, END9 = 6.1;
// name, indent, start %, length %, note
const RUN: [string, number, number, number, string][] = [["Agent run", 0, 0, 100, "1.4 s"], ["GPT-4o-mini · plan", 1, 0, 14, "196 ms"], ["AI Search · policies", 1, 15, 11, "154 ms"], ["MCP get_shipping_status", 1, 27, 59, "retry x4"], ["GPT-4o-mini · answer", 1, 87, 13, "182 ms"]];
function Agent({ t }: { t: number }) {
  const g = steps(t, 4.8, [[SLIP, 2.2, 2.6], [END9, 6.7, 4.8]]), low = g < 3.5, open = on(t, 1.9, END9, 1.9, 0.78), hov = on(t, HOV, 5.6, 2.3, 0.7), flow = -(t / D9) * 12 * 14, st: State = low ? "warn" : "ok";
  return (
    <>
      <Win title="Foundry agents" note="support" right="Same health model as your services" />
      <Dots x={60} y={108} w={1080} h={636} />
      <Svg>{[158, 228, 298].map((y, i) => <Wire key={y} d={wire(504, 228, 760, y)} color={i === 2 && low ? C.red : C.sky} phase={flow} width={i === 2 && low ? 2.5 : 1.5} />)}</Svg>
      <Node x={84} y={128} w={420} h={200} name="Support-Copilot-Agent" s={st} sub={low ? "Degraded, answers drifting" : "Healthy"} glow={low ? 0.6 + 0.4 * Math.sin((t / D9) * Math.PI * 2 * 8) : 0}>
        <div style={{ position: "absolute", left: 16, right: 16, top: 82, display: "flex", gap: 28 }}>
          <div><div style={{ fontSize: 15, color: C.dim }}>Latency</div><div style={{ marginTop: 4 }}><M size={30} w={600}>1.4 s</M></div></div>
          <div style={{ flex: 1 }}><div style={{ fontSize: 15, color: C.dim }}>Groundedness</div><div style={{ marginTop: 4 }}><M size={30} w={600} color={toneText(st) === C.okText ? C.text : C.amberText}>{g.toFixed(1)}</M><M size={16} color={C.dim}> / 5.0</M></div>
            <div style={{ marginTop: 9, height: 8, borderRadius: 4, background: C.sunk, position: "relative" }}><i style={{ position: "absolute", left: 0, top: 0, height: 8, borderRadius: 4, width: `${g * 20}%`, background: low ? G.warm : G.cool }} /><i style={{ position: "absolute", left: "70%", top: -4, width: 2, height: 16, background: C.text }} /></div></div>
        </div>
      </Node>
      {[["GPT-4o-Mini Endpoint", "ok", "Healthy"], ["AI Search Vector Index", "ok", "Healthy"], ["MCP Order-Tool", low ? "bad" : "ok", low ? "Retrying in a loop" : "Healthy"]].map(([n, s, sub], i) => <At key={n} x={760} y={130 + i * 70} w={356} h={58} style={{ ...PANEL, borderColor: s === "bad" ? C.red : C.line2, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 16px", whiteSpace: "nowrap", boxShadow: LIFT }}><span style={{ fontSize: 16, fontWeight: 600 }}>{n}</span><span style={{ display: "flex", gap: 6, fontSize: 14, alignItems: "center", color: toneText(s as State) }}><Mark s={s as State} size={14} />{sub}</span></At>)}
      <At x={84} y={356} w={1032} h={364} style={{ ...PANEL, borderColor: C.line2, boxShadow: LIFT, opacity: clamp(open * 1.4), transform: `translateY(${26 * (1 - open)}px)` }}>
        <div style={{ padding: "15px 20px", fontSize: 15.5, fontWeight: 600 }}>What the agent did</div>
        {RUN.map(([n, d, a, l, note], i) => {
          const hot = i === 3, gr = ease(t, 2.1 + i * 0.12, 2.7 + i * 0.12, OUT), L = 260, W = 640;
          return (
            <div key={n} style={{ position: "absolute", left: 10, right: 10, top: 46 + i * 32, height: 30, borderRadius: 7, background: hot ? `rgba(196,24,60,${0.12 * clamp(hov)})` : "none", whiteSpace: "nowrap", lineHeight: "30px" }}>
              <span style={{ position: "absolute", left: 10 + d * 14 }}><M size={14} w={hot ? 600 : 400} color={hot ? C.redText : C.text}>{n}</M></span>
              {hot ? [0, 1, 2, 3].map((k) => <i key={k} style={{ position: "absolute", left: L + ((a + k * 15) / 100) * W, top: 8, height: 14, width: 0.135 * W * ease(t, 2.5 + k * 0.16, 2.75 + k * 0.16, OUT), borderRadius: 4, background: G.heat, transform: `scaleY(${1 + 0.3 * clamp(hov)})` }} />) : <i style={{ position: "absolute", left: L + (a / 100) * W, top: 8, height: 14, width: (l / 100) * W * gr, borderRadius: 4, background: i ? C.sky : "#A9CBEC" }} />}
              <span style={{ position: "absolute", right: 10 }}><M size={14} color={hot ? C.redText : C.dim}>{note}</M></span>
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 20, top: 222, width: 300, height: 122, borderRadius: 10, padding: "14px 18px", background: G.heat, color: "#fff", opacity: clamp(hov * 1.4), transform: `translateY(${-12 * (1 - hov)}px)` }}><div style={{ fontSize: 15, fontWeight: 600 }}>Wasted on retries</div><div style={{ marginTop: 6 }}><M size={34} w={600}>$38.40</M><span style={{ fontSize: 16 }}> /hr</span></div><div style={{ fontSize: 14.5, marginTop: 4 }}>in tokens</div></div>
        <div style={{ position: "absolute", left: 336, right: 20, top: 222, height: 122, borderRadius: 10, padding: "14px 18px", background: C.panel, border: `1px solid ${C.line}`, opacity: clamp(hov * 1.4 - 0.2), transform: `translateY(${-20 * (1 - hov)}px)` }}><div style={{ fontSize: 15, fontWeight: 600 }}>The prompt changed yesterday</div>{[["- If the tool fails, ask the customer", "#FBE3E8", C.redText], ["+ If the tool fails, try again", C.okBg, C.okText]].map(([s, b, c]) => <div key={s} style={{ marginTop: 6, borderRadius: 5, background: b, padding: "0 10px", lineHeight: "28px" }}><M size={14} color={c}>{s}</M></div>)}</div>
      </At>
    </>
  );
}
export const Card09 = () => (
  <Stage id="az9" n="09" title="The same model, for AI agents" dur={D9} rate={0.9} poster={4.9}
    label="Animated screen: a support agent's groundedness score falls from 4.8 to 2.6; its trace opens and shows a shipping tool retried four times, costing $38.40 an hour, after a prompt change"
    shots={[[0, 0, 600, 400, 1], [2.9, 4, 600, 510, 1.18], [5.7, 6.7, 600, 400, 1]]}
    shotsM={[[0, 0, 310, 300, 2.1], [1.9, 2.6, 590, 480, 1.62], [3.6, 4.3, 370, 540, 1.95], [4.7, 5.3, 830, 540, 1.95], [6, 6.7, 310, 300, 2.1]]}
    pointer={{ from: [620, 640], moves: [[2.5, 3.45, 700, 520, 0.18], [5.3, 6.2, 620, 640, -0.12]] }}>
    {(t) => <Agent t={t} />}
  </Stage>
);

/* ---------- 10: you approve, it repairs ---------- */
const D10 = 7, YES = 3, WELL = 4.35, END10 = 6.35;
const LOG = [["22:50:14", "Build v2.14.8 rolls out"], ["22:51:02", "Payment errors reach 18%"], ["22:51:40", "412 alerts grouped into one"]];
function Repair({ t }: { t: number }) {
  const dock = on(t, 0.35, END10, 1.7, 0.82), prog = ease(t, YES + 0.1, WELL), healed = t > WELL && t < END10 + 0.2, heal = ease(t, YES + 0.5, WELL + 0.1) * (1 - seg(t, END10 + 0.15, END10 + 0.4)), done = on(t, WELL + 0.1, END10, 2.1, 0.6);
  const err = mix(18.4, 0.2, heal), flow = -(t / D10) * 12 * 16, via = (a: string, b: string) => (heal < 0.5 ? tint(a, C.blue, heal * 2) : tint(C.blue, b, heal * 2 - 1)), edge = via(C.red, C.ok), left = t > END10 + 0.2 ? 252 : 252 - Math.floor(Math.min(t, WELL) * 9);
  const line = Array.from({ length: 60 }, (_, i) => { const tau = t - (59 - i) / 22, h = ease(tau, YES + 0.5, WELL + 0.1), v = mix(46 + 7 * Math.sin((tau / D10) * Math.PI * 2 * 9) + 4 * Math.sin((tau / D10) * Math.PI * 2 * 23), 3, h * (1 - (t > END10 ? seg(t, END10 + 0.15, END10 + 0.4) : 0))); return `${i ? "L" : "M"}${i * 3.6} ${64 - v}`; }).join("");
  const st: State = healed ? "ok" : "bad", up: State = healed ? "ok" : "warn";
  return (
    <>
      <Win title="Payment incident" note="East US" right={<M size={15} color={C.dim}>opened 22:50:14</M>} />
      <Dots x={60} y={108} w={1080} h={636} />
      <Svg>{[[208, 268], [340, 400]].map(([a, b], i) => <Wire key={a} d={`M202 ${a}V${b}`} color={edge} phase={flow} width={2 + i * 0.5} />)}</Svg>
      <Node x={84} y={136} w={236} name="Storefront" s={up} sub={healed ? "Healthy" : "Some checkouts fail"} />
      <Node x={84} y={268} w={236} name="Checkout-API" s={up} sub={healed ? "Healthy" : "Waiting on payments"} />
      <Node x={84} y={400} w={236} h={132} name="Payment-API" s={st} sub={healed ? "Healthy" : t > YES && t < WELL ? "Rolling back" : "Unhealthy"} glow={healed ? 0 : 0.5 + 0.5 * Math.sin((t / D10) * Math.PI * 2 * 7)}>
        <div style={{ position: "absolute", left: 14, right: 14, top: 72 }}><M size={15} w={600}>{healed || prog > 0.6 && t < END10 ? "v2.14.7" : "v2.14.8"}</M><div style={{ marginTop: 9, height: 8, borderRadius: 4, background: C.sunk }}><div style={{ height: 8, borderRadius: 4, width: `${(t < END10 + 0.2 ? prog : 0) * 100}%`, background: healed ? C.ok : C.blue }} /></div></div>
      </Node>
      <At x={344} y={136} w={252} h={204} style={{ ...PANEL, border: 0, isolation: "isolate", color: "#fff", overflow: "hidden", boxShadow: LIFT, padding: "17px 19px" }}><Fill g={G.cool} /><Fill p={1 - heal} /><div style={{ fontSize: 15 }}>Payment errors</div><div style={{ marginTop: 4 }}><M size={36} w={600}>{err.toFixed(1)}%</M></div><svg width="252" height="68" viewBox="0 0 212.4 68" preserveAspectRatio="none" style={{ margin: "18px 0 0 -19px", display: "block", overflow: "visible" }}><path d={`${line}L212.4 140L0 140Z`} fill="rgba(255,255,255,0.2)" /><path d={line} stroke="#fff" strokeWidth="2.6" fill="none" /></svg></At>
      <At x={344} y={356} w={252} h={176} style={{ ...PANEL, borderColor: tint(C.line2, C.ok, done), padding: "16px 18px" }}><div style={{ fontSize: 15, color: C.dim }}>{healed ? "Uptime locked at" : "SLA breach in"}</div><div style={{ marginTop: 4, whiteSpace: "nowrap" }}><M size={36} w={600}>{healed ? "99.96%" : `0${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`}</M></div><div style={{ marginTop: 14, fontSize: 15, color: C.dim }}>Promise to customers <M size={15} w={600} color={C.text}>99.95%</M></div></At>
      <Badge x={84} y={580} p={done} bg={G.grow}>SLA protected</Badge>

      <At x={620} y={108} w={520} h={636} style={{ overflow: "hidden", borderRadius: "0 0 12px 0" }}>
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${540 * (1 - dock)}px)`, background: C.bg, borderLeft: `1px solid ${C.line2}`, boxShadow: "-16px 0 32px -12px rgba(12,79,141,0.25)", padding: "24px 28px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div style={{ fontSize: 21, fontWeight: 600 }}>Copilot investigation</div><div style={{ padding: "5px 12px", borderRadius: 8, background: C.sunk, fontSize: 15, color: C.deep }}><M size={15} w={600}>{Math.round(97 * ease(t, 0.7, 1.7, OUT))}%</M> confident</div></div>
          <div style={{ position: "absolute", left: 28, right: 28, top: 84 }}>
            <i style={{ position: "absolute", left: 5, top: 12, width: 2, height: 88 * ease(t, 0.8, 1.7), background: C.pale }} />
            {LOG.map(([h, s], i) => { const p = ease(t, 0.8 + i * 0.25, 1.15 + i * 0.25, OUT); return <div key={h} style={{ height: 44, display: "flex", gap: 14, alignItems: "flex-start", fontSize: 16, opacity: p, transform: `translateX(${14 * (1 - p)}px)` }}><i style={{ width: 12, height: 12, borderRadius: 6, marginTop: 5, background: i ? C.blue : C.red, flex: "none" }} /><M size={15} color={C.dim}>{h}</M>{s}</div>; })}
          </div>
          <div style={{ position: "absolute", left: 28, right: 28, top: 236, fontSize: 18, lineHeight: "26px", fontWeight: 600 }}>The new build drops database connections. The last build did not.</div>
          <div style={{ position: "absolute", left: 28, right: 28, top: 312, ...PANEL, borderColor: C.line2, padding: "14px 14px 16px" }}><div style={{ fontSize: 15, color: C.dim, marginBottom: 10 }}>payment-api.bicep</div>{[["- image: 'payment-api:v2.14.8'", "#FBE3E8", C.redText], ["+ image: 'payment-api:v2.14.7'", C.okBg, C.okText]].map(([s, b, c]) => <div key={s} style={{ marginTop: 5, borderRadius: 5, background: b, padding: "0 12px", lineHeight: "32px" }}><M size={15} color={c}>{s}</M></div>)}</div>
          <Btn x={28} y={476} w={464} h={54} s={press(t, [YES], 0.025)} bg={healed ? C.ok : t > YES && t < END10 ? C.deep : C.blue}>{healed ? <>Rolled back to v2.14.7</> : t > YES && t < END10 ? `Rolling back, ${Math.round(prog * 100)}%` : "Approve rollback to v2.14.7"}</Btn>
          <div style={{ position: "absolute", left: 28, right: 28, top: 548, textAlign: "center", fontSize: 15, color: C.dim }}>Copilot only reads until you approve</div>
        </div>
      </At>
    </>
  );
}
export const Card10 = () => (
  <Stage id="az10" n="10" title="You approve, it repairs" dur={D10} rate={0.9} poster={5.4}
    label="Animated screen: Copilot lays out the incident timeline with 97% confidence and proposes a rollback; after one approval, Payment-API returns to healthy, errors fall from 18.4% to 0.2% and uptime holds at 99.96%"
    shots={[[0, 0, 600, 400, 1], [1.5, 2.6, 770, 440, 1.22], [3.2, 4.2, 480, 380, 1.22], [5.8, 6.8, 600, 400, 1]]}
    shotsM={[[0, 0, 340, 370, 1.95], [0.5, 1.2, 880, 400, 1.85], [3.3, 3.9, 340, 370, 1.95]]}
    pointer={{ from: [560, 670], moves: [[1.9, 2.85, 900, 612, 0.14], [3.8, 4.6, 560, 670, -0.1]], clicks: [YES] }}>
    {(t) => <Repair t={t} />}
  </Stage>
);

/* ---------- 11: what it is worth ---------- */
const D11 = 6.5, F1 = 2.1, F2 = 5.3;
const STEP = [["Auto-discovery", "Set up with no queries"], ["Cost guardrails", "No surprise bill"], ["Tag rules", "Whole fleet covered"], ["Breach prevention", "The promise holds"]];
type Metric = [string, string, number];
const EXEC: Metric[] = [["$0", "in SLA penalties", 1], ["99.98%", "uptime", 0.9998], ["3.4x", "more signals in use", 0.85]];
const SRE: Metric[] = [["-68%", "time to resolve", 0.68], ["412:1", "alerts to causes", 0.97], ["100%", "match with ARM and Bicep", 1]];
/** Numbers in the string count up; everything else stays put. */
const roll = (s: string, p: number) => (p >= 1 ? s : s.replace(/^(\D*)(\d+(?:\.\d+)?)/, (_, a, n) => a + (Number(n) * p).toFixed((n.split(".")[1] ?? "").length)));
function Worth({ t }: { t: number }) {
  const m = on(t, F1, F2, 1.9, 0.8), q = clamp(m);
  const inE = t < F1 ? 1 : ease(t, F2 + 0.05, F2 + 0.8, OUT), inS = ease(t, F1 + 0.05, F1 + 0.9, OUT);
  return (
    <>
      <Win title="Launch plan" note="health models" right="Targets, not measured results" />
      <Dots x={60} y={108} w={1080} h={636} />
      <Svg>
        <defs><linearGradient id="az11-flow" gradientUnits="userSpaceOnUse" x1="84" y1="136" x2="1116" y2="256"><stop offset="0" stopColor="#1777CB" /><stop offset="0.5" stopColor="#0F6CBD" /><stop offset="1" stopColor="#0B4E90" /></linearGradient></defs>
        {STEP.map((_, i) => {
          const x = 84 + i * 258, tip = 26, w = 258, hot = Math.max(0, 1 - Math.abs((((t / D11) * 4 + 0.5) % 4) - i - 0.5) * 1.4);
          return <path key={i} d={`M${x} 136H${x + w - tip}L${x + w} 196L${x + w - tip} 256H${x}L${x + (i ? tip : 0)} 196Z`} fill="url(#az11-flow)" stroke="#fff" strokeWidth="4" transform={`translate(0 ${-5 * hot})`} />;
        })}
      </Svg>
      {STEP.map(([a, b], i) => { const hot = Math.max(0, 1 - Math.abs((((t / D11) * 4 + 0.5) % 4) - i - 0.5) * 1.4), c = "#FFFFFF"; return <At key={a} x={84 + i * 258 + (i ? 44 : 22)} y={158 - 5 * hot} w={200} style={{ color: c, whiteSpace: "nowrap" }}><M size={15} w={600}>{i + 1}</M><div style={{ fontSize: 18.5, fontWeight: 600, marginTop: 3 }}>{a}</div><div style={{ fontSize: 14.5, marginTop: 2 }}>{b}</div></At>; })}
      <Tabs x={396} y={296} w={200} items={["Executive", "Platform SRE"]} pos={m} s={press(t, [F1, F2], 0.02)} />
      {[0, 1, 2].map((i) => {
        const bar = mix(EXEC[i][2] * (t < F1 ? 1 : t > F2 ? inE : 1), SRE[i][2], q);
        return (
          <At key={i} x={84 + i * 352} y={376} w={328} h={264} style={{ ...PANEL, borderColor: C.line2, boxShadow: LIFT, whiteSpace: "nowrap" }}>
            {([[EXEC[i], 1 - q, inE, -1], [SRE[i], q, inS, 1]] as [Metric, number, number, number][]).map(([d, o, p, dir]) => <div key={d[0]} style={{ position: "absolute", left: 26, top: 40, opacity: clamp(o * 2 - 0.8), transform: `translateY(${dir * 18 * (1 - o)}px)` }}><M size={60} w={600} color={C.blue}>{roll(d[0], p)}</M><div style={{ fontSize: 19, marginTop: 8, fontWeight: 500 }}>{d[1]}</div></div>)}
            <div style={{ position: "absolute", left: 26, right: 26, bottom: 34, height: 12, borderRadius: 6, background: C.sunk }}><div style={{ height: 12, borderRadius: 6, width: `${clamp(bar) * 100}%`, background: C.blue }} /></div>
          </At>
        );
      })}
      <At x={84} y={672} w={1032} style={{ textAlign: "center", fontSize: 17, color: C.dim }}>{q > 0.5 ? "What the on-call team would feel" : "What a budget owner would see"} <span style={{ color: C.text, fontWeight: 600 }}>· launch targets, not measured results</span></At>
    </>
  );
}
export const Card11 = () => (
  <Stage id="az11" n="11" title="What each step is worth" dur={D11} rate={0.9} poster={1.2}
    label="Animated screen: four steps from auto-discovery to breach prevention, with launch targets that switch between an executive view and a platform engineer view. The figures are targets, not measured results"
    shots={[[0, 0, 600, 400, 1], [1.4, 2.5, 600, 450, 1.12], [4.6, 5.8, 600, 400, 1]]}
    shotsM={[[0, 0, 340, 380, 1.75], [1.3, 1.95, 600, 400, 1.7], [2.6, 3.3, 330, 450, 1.85], [3.6, 4.3, 870, 450, 1.85], [4.7, 5.2, 600, 400, 1.7], [5.75, 6.4, 340, 380, 1.75]]}
    pointer={{ from: [500, 690], moves: [[1.1, 1.95, 720, 324, 0.16], [3, 3.8, 900, 560, 0.12], [4.4, 5.2, 490, 324, -0.12], [5.6, 6.4, 500, 690, 0.1]], clicks: [F1, F2] }}>
    {(t) => <Worth t={t} />}
  </Stage>
);
