import { PHASES } from "./outline";
import type { Discipline, Phase, Skill, Stage } from "./types";

export const SITE = {
  name: "NEET",
  long: "Not in Education, Employment, or Training",
  tagline: "We ain't an academy. We're a group.",
};

export const STAGES: {
  id: Stage;
  label: string;
  level: number;
  meaning: string;
  evidence: string;
}[] = [
  {
    id: "search",
    label: "Search",
    level: 1,
    meaning: "You can ask good questions and find real sources.",
    evidence: "Framing exercises, question logs, first attempts",
  },
  {
    id: "know",
    label: "Know",
    level: 2,
    meaning: "You can explain it and hold a working mental model.",
    evidence: "Pause-and-think checks, explain-back",
  },
  {
    id: "adapt",
    label: "Adapt",
    level: 3,
    meaning: "You can apply it when the constraints change.",
    evidence: "Variant problems and practice labs",
  },
  {
    id: "proceed",
    label: "Proceed",
    level: 4,
    meaning: "You can decide, build, and defend it.",
    evidence: "Shipped artifacts, review, spaced retrieval",
  },
];

export const DISCIPLINES: Record<Discipline, { label: string; blurb: string }> = {
  thinking: {
    label: "Systems Thinking",
    blurb: "Stocks, loops, delays, leverage, and boundary critique.",
  },
  design: {
    label: "System Design",
    blurb: "Requirements, data, scale, reliability, and trade-offs.",
  },
  engineering: {
    label: "Engineering",
    blurb: "Formal verification, safety, dependability, and lifecycle rigor.",
  },
};

export const SKILLS: Skill[] = [
  // Foundational Thinking
  {
    id: "st-stocks",
    discipline: "thinking",
    title: "Stocks & flows",
    blurb: "Track what accumulates and what moves it.",
    prerequisites: [],
  },
  {
    id: "st-loops",
    discipline: "thinking",
    title: "Feedback loops",
    blurb: "Spot reinforcing and balancing structure.",
    prerequisites: ["st-stocks"],
  },
  {
    id: "st-leverage",
    discipline: "thinking",
    title: "Leverage points",
    blurb: "Find where small pushes change a lot.",
    prerequisites: ["st-loops"],
  },
  {
    id: "st-boundaries",
    discipline: "thinking",
    title: "Boundary critique",
    blurb: "Examine what is inside vs outside system scope.",
    prerequisites: ["st-leverage"],
  },

  // System Design
  {
    id: "sd-requirements",
    discipline: "design",
    title: "Requirements & estimation",
    blurb: "Frame the problem, quantify load and latency budgets.",
    prerequisites: [],
  },
  {
    id: "sd-data",
    discipline: "design",
    title: "Data & storage",
    blurb: "Pick the store that fits the access pattern.",
    prerequisites: ["sd-requirements"],
  },
  {
    id: "sd-scale",
    discipline: "design",
    title: "Scaling & caching",
    blurb: "Absorb load without lying to users.",
    prerequisites: ["sd-data"],
  },
  {
    id: "sd-reliability",
    discipline: "design",
    title: "Design for reliability",
    blurb: "Budget for failure, then survive it.",
    prerequisites: ["sd-scale"],
  },
  {
    id: "sd-consensus",
    discipline: "design",
    title: "Distributed consensus",
    blurb: "Raft, Paxos, quorums and replication invariants.",
    prerequisites: ["sd-data", "sd-scale"],
  },
  {
    id: "sd-trade-studies",
    discipline: "design",
    title: "Decision analysis & MCDA",
    blurb: "Score alternatives with utility curves and sensitivity.",
    prerequisites: ["sd-requirements"],
  },

  // Systems Engineering & High Assurance
  {
    id: "en-reading",
    discipline: "engineering",
    title: "Reading unfamiliar code",
    blurb: "Build a map before you change anything.",
    prerequisites: [],
  },
  {
    id: "en-testing",
    discipline: "engineering",
    title: "Tests as feedback",
    blurb: "Make change cheap and safe.",
    prerequisites: ["en-reading"],
  },
  {
    id: "en-shipping",
    discipline: "engineering",
    title: "Shipping small",
    blurb: "Get a thin slice live and learn.",
    prerequisites: ["en-testing"],
  },
  {
    id: "en-assurance-gsn",
    discipline: "engineering",
    title: "Assurance cases (GSN)",
    blurb: "Structure claims, arguments and evidence trees.",
    prerequisites: ["en-testing"],
  },
  {
    id: "en-safety-stpa",
    discipline: "engineering",
    title: "System safety & STPA",
    blurb: "Identify unsafe control actions and hazard feedback.",
    prerequisites: ["st-loops", "en-assurance-gsn"],
  },
  {
    id: "en-dependability-markov",
    discipline: "engineering",
    title: "Markov dependability & Weibull",
    blurb: "Model MTBF, MTTR, availability and failure distributions.",
    prerequisites: ["sd-reliability"],
  },
];

/* ---------- helpers (pure, safe on server and client) ---------- */

export const lessonKey = (pathSlug: string, lessonSlug: string) => `${pathSlug}/${lessonSlug}`;
export const lessonHref = (pathSlug: string, lessonSlug: string) =>
  `/learn/${pathSlug}/${lessonSlug}`;

export function flatLessons<P extends Phase>(phase: P) {
  return phase.modules.flatMap((module: P["modules"][number]) =>
    module.lessons.map((lesson) => ({ module, lesson })),
  );
}

/** The lessons of several phases in reading order, so that "next" carries on into the next phase. */
export function stepsIn<P extends Phase>(phases: P[]) {
  return phases.flatMap((path, phaseNumber) =>
    flatLessons(path).map((x) => ({
      path,
      phaseNumber,
      ...x,
      key: lessonKey(path.slug, x.lesson.slug),
    })),
  );
}

export const allLessons = () => stepsIn(PHASES);

export function phaseMinutes(phase: Phase) {
  return flatLessons(phase).reduce((n, x) => n + x.lesson.minutes, 0);
}

export function skillById(id: string) {
  return SKILLS.find((s) => s.id === id);
}
