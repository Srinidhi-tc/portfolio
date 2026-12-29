// One entry per trigger on the landing page.
import type { ComponentType } from "react";
import SrinidhiCard from "./SrinidhiCard";
import PsychologyCard from "./PsychologyCard";
import StatisticsCard from "./StatisticsCard";
import CodeCard from "./CodeCard";
import MicrosoftCard from "./MicrosoftCard";
import TaccCard from "./TaccCard";
import StraboSpotCard from "./StraboSpotCard";
import TapIntoCard from "./TapIntoCard";
import DefenseArkCard from "./DefenseArkCard";

export type CardId =
  | "srinidhi" | "psychology" | "statistics" | "code"
  | "microsoft" | "tacc" | "strabospot" | "tapinto" | "defenseark";

export type CardDef = { fig: string; tags: string[]; Card: ComponentType };

export const CARDS: Record<CardId, CardDef> = {
  srinidhi:   { fig: "01", tags: ["DESIGN ENGINEER", "0→1 LAUNCH"], Card: SrinidhiCard },
  psychology: { fig: "02", tags: ["PSYCHOLOGY", "COGNITIVE LOAD"], Card: PsychologyCard },
  statistics: { fig: "03", tags: ["STATS", "R / SPSS", "COHORT"], Card: StatisticsCard },
  code:       { fig: "04", tags: ["CODE", "REACT / TS / R3F"], Card: CodeCard },
  microsoft:  { fig: "05", tags: ["TELEMETRY", "STATS", "AZURE"], Card: MicrosoftCard },
  tacc:       { fig: "06", tags: ["HITL AI", "PSYCHOLOGY", "REACT"], Card: TaccCard },
  strabospot: { fig: "07", tags: ["3D SPATIAL", "DATA VIZ", "CODE"], Card: StraboSpotCard },
  tapinto:    { fig: "08", tags: ["ACCESSIBILITY", "PSYCH", "STATS"], Card: TapIntoCard },
  defenseark: { fig: "09", tags: ["GRAPH", "TELEMETRY", "$7.6M ARR"], Card: DefenseArkCard },
};
