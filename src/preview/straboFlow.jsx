import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import "../index.css";
import { FLOW_H, FLOW_W, StraboSpotCircuit } from "../pages/work/StraboSpotCircuit";

const still = new URLSearchParams(window.location.search).has("still");
function Page() {
  const [k, setK] = useState(1);
  useEffect(() => {
    if (still) return;
    const fit = () => setK(document.documentElement.clientWidth / FLOW_W);
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  return <div style={{ width: FLOW_W * k, height: FLOW_H * k, overflow: "hidden", background: "#0D0F12" }}><div style={{ width: FLOW_W, height: FLOW_H, transform: `scale(${k})`, transformOrigin: "0 0" }}><StraboSpotCircuit /></div></div>;
}
ReactDOM.createRoot(document.getElementById("root")).render(<Page />);
