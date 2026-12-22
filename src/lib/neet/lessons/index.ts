import type { LessonBody } from "../types";
import agreeAcrossMachines from "./agree-across-machines";
import buildTheFirstVersion from "./build-the-first-version";
import decideAndDefend from "./decide-and-defend";
import designInCode from "./design-in-code";
import designWholeSystems from "./design-whole-systems";
import keepGoingWhenPartsFail from "./keep-going-when-parts-fail";
import keepLearning from "./keep-learning";
import keepTheDataRight from "./keep-the-data-right";
import sayWhatItMustDo from "./say-what-it-must-do";
import seeTheWholeSystem from "./see-the-whole-system";
import serveMorePeople from "./serve-more-people";

/**
 * The text of every lesson, by phase and lesson slug. This is half a megabyte, so only the server
 * loads it: pages get one lesson at a time through `getLesson`.
 */
export const LESSON_TEXTS: Record<string, Record<string, LessonBody>> = {
  "see-the-whole-system": seeTheWholeSystem,
  "say-what-it-must-do": sayWhatItMustDo,
  "build-the-first-version": buildTheFirstVersion,
  "keep-the-data-right": keepTheDataRight,
  "serve-more-people": serveMorePeople,
  "keep-going-when-parts-fail": keepGoingWhenPartsFail,
  "agree-across-machines": agreeAcrossMachines,
  "decide-and-defend": decideAndDefend,
  "design-in-code": designInCode,
  "design-whole-systems": designWholeSystems,
  "keep-learning": keepLearning,
};
