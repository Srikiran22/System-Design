/**
 * Where the lessons of the first version of the site went, by lesson key. Saved progress and old
 * links follow it. Lessons without a counterpart in the path are not listed.
 */
export const MOVED_LESSONS: Record<string, string> = {
  "orientation-and-grounding/the-iceberg-and-system-boundaries":
    "see-the-whole-system/look-for-the-pattern",
  "orientation-and-grounding/emergence-and-cohesion":
    "see-the-whole-system/where-the-problem-goes-next",
  "orientation-and-grounding/stocks-flows-and-delays":
    "see-the-whole-system/what-comes-in-what-goes-out",
  "orientation-and-grounding/donella-meadows-leverage-hierarchy":
    "see-the-whole-system/where-to-push",
  "systems-thinking-fundamentals/what-is-a-system": "see-the-whole-system/look-for-the-pattern",
  "deep-research-complex-architecture/boundary-critique-and-pluralism":
    "see-the-whole-system/where-the-problem-goes-next",
  "core-systems-foundation/quality-attribute-scenarios":
    "say-what-it-must-do/a-requirement-that-can-fail",
  "core-systems-foundation/back-of-the-envelope-estimation":
    "say-what-it-must-do/how-much-will-arrive",
  "engineering-from-scratch/reading-unfamiliar-code":
    "build-the-first-version/read-code-you-did-not-write",
  "core-systems-foundation/defense-in-depth-resilience":
    "keep-going-when-parts-fail/stop-calling-what-is-broken",
  "advanced-distributed-systems/two-phase-commit-vs-sagas":
    "keep-going-when-parts-fail/undo-half-finished-work",
  "sixth-level-dependability-lifecycle/markov-dependability-availability":
    "keep-going-when-parts-fail/in-a-row-and-side-by-side",
  "sixth-level-dependability-lifecycle/weibull-censored-data-analysis":
    "keep-going-when-parts-fail/how-long-things-last",
  "core-systems-foundation/storage-paradigms-and-cap":
    "agree-across-machines/when-the-network-splits",
  "advanced-distributed-systems/raft-and-paxos-consensus": "agree-across-machines/more-than-half",
  "advanced-distributed-systems/physical-vs-logical-time": "agree-across-machines/which-came-first",
  "decision-trade-off-execution/mcda-mechanics-and-sensitivity":
    "decide-and-defend/choose-between-options",
  "fifth-level-systems-engineering/stpa-hazard-analysis-method": "decide-and-defend/nothing-broke",
  "expert-systems-high-assurance/gsn-argument-engineering": "decide-and-defend/make-the-case",
  "system-design-from-scratch/a-framework-for-design":
    "design-whole-systems/answer-a-design-question",
};

const moved = (key: string) => MOVED_LESSONS[key] ?? key;

export const movedList = (keys: string[]): string[] => [...new Set(keys.map(moved))];

export const movedRecord = <T>(record: Record<string, T>): Record<string, T> =>
  Object.fromEntries(Object.entries(record).map(([key, value]) => [moved(key), value]));
