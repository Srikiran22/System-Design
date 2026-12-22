import { flatLessons, lessonKey, stepsIn } from "./content";
import type { Phase } from "./types";

export function pathProgress(path: Phase, completed: string[]) {
  const all = flatLessons(path);
  const done = all.filter((x) => completed.includes(lessonKey(path.slug, x.lesson.slug))).length;
  return { done, total: all.length, ratio: all.length ? done / all.length : 0 };
}

export function firstOpenLesson(path: Phase, completed: string[]) {
  const all = flatLessons(path);
  return all.find((x) => !completed.includes(lessonKey(path.slug, x.lesson.slug))) ?? all[0];
}

/** Finds a lesson among the courses in reading order. Its neighbours may belong to another course. */
export function locateLesson<P extends Phase>(
  courses: P[],
  courseSlug: string,
  lessonSlug: string,
) {
  const steps = stepsIn(courses);
  const at = steps.findIndex((step) => step.key === lessonKey(courseSlug, lessonSlug));
  const here = steps[at];
  if (!here) return null;
  const neighbour = (step: (typeof steps)[number] | undefined) =>
    step ? { path: step.path.slug, lesson: step.lesson } : null;
  return {
    path: here.path,
    module: here.module,
    lesson: here.lesson,
    prev: neighbour(steps[at - 1]),
    next: neighbour(steps[at + 1]),
  };
}

/** Where to go on: the first open lesson after the one finished last, or else the first open one. */
export function nextLesson<P extends Phase>(
  courses: P[],
  { completed, completedAt }: { completed: string[]; completedAt: Record<string, string> },
) {
  const steps = stepsIn(courses);
  const lastAt = steps.reduce((last, step, i) => {
    const at = completedAt[step.key];
    return at && at >= (completedAt[steps[last]?.key ?? ""] ?? "") ? i : last;
  }, -1);
  const isOpen = (step: (typeof steps)[number]) => !completed.includes(step.key);
  return steps.slice(lastAt + 1).find(isOpen) ?? steps.find(isOpen);
}
