export type Stage = "search" | "know" | "adapt" | "proceed";
export type Discipline = "thinking" | "design" | "engineering";
export type EvidenceType = "quiz" | "explain" | "variant" | "lab" | "artifact" | "review";
export type VerificationTier =
  "self-assessed" | "automated-check" | "rubric-evaluated" | "reviewer-verified";
export type EvaluatorRole = "self" | "automated" | "peer" | "reviewer";
export type ReviewState =
  "draft" | "submitted" | "under_review" | "needs_revision" | "accepted" | "not_met";
export type FreshnessStatus = "fresh" | "aging" | "stale" | "none";
export type BloomLevel = "apply" | "analyze" | "evaluate" | "create";

export interface Skill {
  id: string;
  discipline: Discipline;
  title: string;
  blurb: string;
  prerequisites: string[];
}

export interface Evidence {
  skillId: string;
  type: EvidenceType;
  /** 0..1 */
  score: number;
  weight: number;
  /** ISO timestamp */
  at: string;
  /** self-rated confidence 0..1 (for calibration) */
  confidence?: number;
  /** what produced this evidence (pause id, lab id, capstone milestone) */
  ref?: string;
  /** deterministic idempotency key for durable sync */
  idempotencyKey?: string;
  /** provenance of evaluation — strictly separates self-report from automated checks & verified review */
  verificationTier?: VerificationTier;
  evaluatorRole?: EvaluatorRole;
  reviewState?: ReviewState;
  rubricId?: string;
  rubricVersion?: string;
  rubricScores?: Record<string, number>;
  reviewerId?: string;
  reviewedAt?: string;
  artifactUrl?: string;
  artifactNotes?: string;
}

export type Level = 0 | 1 | 2 | 3 | 4;

export interface SkillProgress {
  skillId: string;
  level: Level;
  mastery: number;
  /** 0..1 evidence coverage toward target weight */
  coverage: number;
  /** 0..1 time-decayed weighted evidence quality */
  quality: number;
  freshness: FreshnessStatus;
  verificationTier: VerificationTier | "none";
  formulaVersion: string;
  lastEvidenceAt?: string | undefined;
  evidenceCount: number;
  gate?: string | undefined;
}

export type ListItem = string | { text: string; items: ListItem[] };

export type DiagramKind = "client" | "network" | "service" | "cache" | "queue" | "store";

export interface DiagramNode {
  id: string;
  label: string;
  kind: DiagramKind;
  /** Column and row on the grid, counted from 0. Halves are fine. */
  at: [number, number];
  /** Drawn as a stack: several machines doing the same job. */
  many?: boolean;
}

export interface DiagramEdge {
  from: string;
  to: string;
  label?: string;
  /** For copying between databases and for things that happen later. */
  dashed?: boolean;
}

export type Block =
  | { t: "h2"; text: string }
  | { t: "p"; text: string }
  | { t: "ul"; items: ListItem[]; ordered?: boolean }
  | { t: "callout"; title: string; text: string; tone?: "note" | "warn" }
  /** With `file`, the text is a whole program saved under that name for the `run` blocks below it. */
  | { t: "code"; text: string; label?: string; file?: string }
  /** Edit a program saved earlier in the lesson. `from` appears exactly once in it. */
  | { t: "change"; file: string; from: string; to: string }
  /**
   * A command and what it prints, checked by `lessons.test.ts`. A line holding only "…" stands for
   * lines left out, and `varies` marks output such as timings that differs between computers.
   */
  | { t: "run"; cmd: string; out: string; server?: string; varies?: boolean }
  | {
      t: "plot";
      title: string;
      xLabel: string;
      yLabel: string;
      x: string[];
      lines: { name: string; values: number[] }[];
      mark?: { value: number; label: string };
      alt: string;
    }
  | { t: "table"; head: string[]; rows: string[][]; caption?: string }
  | {
      t: "diagram";
      title: string;
      alt: string;
      nodes: DiagramNode[];
      edges: DiagramEdge[];
      groups?: { label: string; ids: string[] }[];
    }
  | { t: "links"; title?: string; items: { title: string; url: string }[] }
  | { t: "try"; text: string; answer: string }
  | { t: "flow"; steps: string[]; caption?: string; loop?: boolean }
  | {
      t: "pause";
      id: string;
      skillId: string;
      q: string;
      options: string[];
      answer: number;
      why: string;
    };

/** What sort of page a lesson is, so lists can tell a worked design from a first lesson. */
export type LessonKind = "lesson" | "topic" | "code" | "design" | "reference";

/** Credit for material adapted from someone else's work. */
export interface ContentSource {
  title: string;
  author: string;
  url: string;
  license: string;
  licenseUrl: string;
  /** What we changed, which the licence asks us to say. */
  changes: string;
}

export interface Card {
  q: string;
  a: string;
}

/** What the sidebar, home page and phase pages need to know about a lesson. */
export interface LessonOutline {
  slug: string;
  title: string;
  minutes: number;
  summary: string;
  skillIds: string[];
  kind: LessonKind;
  /** Labels for the topic index and search. */
  topics: string[];
}

/** The text of a lesson, loaded only when someone opens it. */
export interface LessonBody {
  keep: string[];
  cards: Card[];
  source?: ContentSource;
  blocks: Block[];
}

export interface Lesson extends LessonOutline, LessonBody {}

export interface ModuleOutline {
  slug: string;
  title: string;
  summary: string;
  lessons: LessonOutline[];
}

/** A course in reading order, without the text of its lessons. */
export interface Phase {
  slug: string;
  title: string;
  discipline: Discipline;
  tagline: string;
  level: "Beginner" | "Intermediate" | "Advanced" | "Expert";
  about: string[];
  outcomes: string[];
  artifact: string;
  modules: ModuleOutline[];
}

export interface Lab {
  id: string;
  title: string;
  skillId: string;
  evidenceType: Extract<EvidenceType, "lab" | "variant" | "artifact">;
  minutes: number;
  brief: string;
  steps: string[];
  twist: string;
  artifact: string;
}

export interface ArtifactAttempt {
  attemptNumber: number;
  at: string;
  note: string;
  artifactUrl?: string;
  rubricId: string;
  rubricVersion: string;
  rubricScores: Record<string, number>;
  weightedScore: number;
  passedThreshold: boolean;
  feedbackSummary: string[];
  verificationTier: VerificationTier;
  evaluatorRole: EvaluatorRole;
  reviewState: ReviewState;
}
