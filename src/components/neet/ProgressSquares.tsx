import { flatLessons, lessonKey } from "@/lib/neet/content";
import { useProgress } from "@/lib/neet/store";
import type { Phase } from "@/lib/neet/types";

/** One square for each lesson of a phase, filled once it is done. */
export default function ProgressSquares({ phase }: { phase: Phase }) {
  const { completed } = useProgress();
  const keys = flatLessons(phase).map(({ lesson }) => lessonKey(phase.slug, lesson.slug));
  const done = keys.filter((key) => completed.includes(key)).length;
  return (
    <span
      role="img"
      aria-label={`${done} of ${keys.length} lessons done`}
      className="inline-flex gap-1"
    >
      {keys.map((key) => (
        <span
          key={key}
          className={`size-2 border ${completed.includes(key) ? "border-accent bg-accent" : "border-muted"}`}
        />
      ))}
    </span>
  );
}
