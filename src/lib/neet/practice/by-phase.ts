/** What to do at the end of each phase: the ids of labs and decisions, in order. */
export const PHASE_PRACTICE: Record<string, string[]> = {
  "see-the-whole-system": ["lab-loop-map", "scen-pharmacy-mornings"],
  "say-what-it-must-do": ["lab-estimate", "scen-req-verifiability"],
  "build-the-first-version": ["lab-reading", "lab-ship"],
  "keep-the-data-right": ["lab-double-booking"],
  "serve-more-people": ["lab-cache"],
  "keep-going-when-parts-fail": ["lab-markov-availability", "scen-slo-retry-storm"],
  "agree-across-machines": ["lab-raft-consensus", "scen-partition-dispatch"],
  "decide-and-defend": [
    "lab-mcda-trade-study",
    "lab-stpa-hazard",
    "lab-gsn-assurance",
    "scen-stpa-sensor-delay",
  ],
  "design-in-code": ["lab-own-rule"],
  "design-whole-systems": ["lab-two-page-design"],
};

/** The phase that prepares for a piece of practice work. */
export const phaseOfPractice = (id: string) =>
  Object.keys(PHASE_PRACTICE).find((phase) => PHASE_PRACTICE[phase]?.includes(id));
