import type { EvidenceType } from "./types";

/** How learners judge their own practice work, and the shape of decisions and the final project. */

type RubricLevel = 1 | 2 | 3 | 4;

export interface RubricCriterion {
  id: string;
  label: string;
  /** The weights of one rubric add up to 1. */
  weight: number;
  /** What the work looks like, from 1 (not there yet) to 4 (very good). 3 is what you aim for. */
  descriptors: Record<RubricLevel, string>;
  /** Shown to somebody who reached only 1 or 2. */
  revisionHint: string;
}

export interface RubricDefinition {
  id: string;
  version: string;
  /** The share of the points, 0 to 1, from which the work counts as good enough. */
  passThreshold: number;
  criteria: RubricCriterion[];
}

const RUBRIC_VERSION = "3.0.0";

/** A shorter way to write a rubric, with the four levels as a list. */
export const rubric = (
  id: string,
  passThreshold: number,
  criteria: {
    id: string;
    label: string;
    weight: number;
    levels: [string, string, string, string];
    hint: string;
  }[],
): RubricDefinition => ({
  id,
  version: RUBRIC_VERSION,
  passThreshold,
  criteria: criteria.map(({ id, label, weight, levels: [one, two, three, four], hint }) => ({
    id,
    label,
    weight,
    descriptors: { 1: one, 2: two, 3: three, 4: four },
    revisionHint: hint,
  })),
});

/** For labs that an author adds without points of their own. */
export const STANDARD_RUBRIC = rubric("rubric-lab-standard-v3", 0.65, [
  {
    id: "framing",
    label: "What you assume",
    weight: 0.3,
    levels: [
      "I have not written it down.",
      "Some of it can be guessed from the result.",
      "What the work covers, what it leaves out, and the numbers I assume.",
      "I also said what happens if one of them is wrong.",
    ],
    hint: "Write down the numbers you took for granted before you started.",
  },
  {
    id: "rigor",
    label: "The steps",
    weight: 0.4,
    levels: [
      "A step is missing.",
      "The steps are there, but I have not checked them.",
      "Each step follows from the one before, and I have checked it.",
      "I checked the result in a second, different way.",
    ],
    hint: "Go through it from the end to the beginning, and ask at each step how you know.",
  },
  {
    id: "twist",
    label: "The change",
    weight: 0.3,
    levels: [
      "I have not tried it yet.",
      "I know what breaks.",
      "I know what breaks first, and what it costs to prevent it.",
      "I also said what would make me choose differently.",
    ],
    hint: "Say which part fails first, and then what your answer to it costs.",
  },
]);

export interface RubricEvaluation {
  /** 0 to 1. */
  weightedScore: number;
  passedThreshold: boolean;
  /** One hint for each point that is still weak. */
  feedbackSummary: string[];
}

/** Adds up the learner's levels. A level that was not given counts as 1. */
export function evaluateRubric(
  { criteria, passThreshold }: RubricDefinition,
  ratings: Record<string, number>,
): RubricEvaluation {
  const rated = criteria.map((criterion) => ({
    ...criterion,
    level: Math.min(4, Math.max(1, Math.round(ratings[criterion.id] ?? 1))),
  }));
  const weights = rated.reduce((sum, { weight }) => sum + weight, 0) || 1;
  const points = rated.reduce((sum, { weight, level }) => sum + (weight * (level - 1)) / 3, 0);
  const weightedScore = Number((points / weights).toFixed(4));
  return {
    weightedScore,
    passedThreshold: weightedScore >= passThreshold && rated.every(({ level }) => level >= 2),
    feedbackSummary: rated
      .filter(({ level }) => level < 3)
      .map(({ label, revisionHint }) => `${label}: ${revisionHint}`),
  };
}

export interface ScenarioOption {
  id: string;
  label: string;
  tradeoff: string;
  /** 1 for the strongest answer, 0 for one that does harm. */
  score: number;
  feedback: string;
}

/** A decision between a few options. */
export interface ScenarioChallenge {
  id: string;
  title: string;
  skillId: string;
  domainContext: string;
  situation: string;
  constraints: string[];
  question: string;
  options: ScenarioOption[];
  /** Asks what would make the learner choose differently. */
  invalidationPrompt: string;
}

/** One step of the final project. */
export interface CapstoneMilestone {
  id: string;
  order: number;
  title: string;
  /** Earlier steps whose results this one needs. */
  upstreamMilestoneIds: string[];
  skillIds: string[];
  evidenceType: Extract<EvidenceType, "artifact">;
  prompt: string;
  deliverables: string[];
  /** Lessons to look at again, as "phase/lesson". */
  lessons: string[];
  rubric: RubricDefinition;
}

/** Bad news in the middle of the final project. */
export interface CapstoneChangeImpact {
  id: string;
  title: string;
  triggerAfterMilestoneId: string;
  scenario: string;
  affectedMilestones: string[];
  prompt: string;
  checklist: string[];
}

export interface CapstoneProject {
  id: string;
  version: string;
  title: string;
  summary: string;
  disclaimer: string;
  changeImpactChallenge: CapstoneChangeImpact;
  milestones: CapstoneMilestone[];
}
