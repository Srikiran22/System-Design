import { createFileRoute } from "@tanstack/react-router";
import Link from "@/components/neet/AppLink";
import { TextLink } from "@/components/neet/Inline";
import ProgressSquares from "@/components/neet/ProgressSquares";
import { GrowingSystem } from "@/components/neet/SystemDrawing";
import { useCourse } from "@/hooks/use-course";
import { flatLessons, lessonHref, phaseMinutes, stepsIn } from "@/lib/neet/content";
import { nextLesson } from "@/lib/neet/derive";
import { useProgress } from "@/lib/neet/store";
import type { Phase } from "@/lib/neet/types";

const inHours = (minutes: number) =>
  minutes < 60
    ? `${minutes} min`
    : `${Math.floor(minutes / 60)} h${minutes % 60 ? ` ${minutes % 60} min` : ""}`;

function StartButton({ phases }: { phases: Phase[] }) {
  const progress = useProgress();
  const next = nextLesson(phases, progress);
  if (!next) return <p className="text-lg text-accent">You have finished every lesson.</p>;
  return (
    <Link href={lessonHref(next.path.slug, next.lesson.slug)} className="btn-ink">
      {progress.completed.length > 0 ? "Go on" : "Start"}: {next.lesson.title}
    </Link>
  );
}

function Home() {
  const phases = useCourse();
  const lessons = stepsIn(phases);
  const hours = Math.round(phases.reduce((sum, phase) => sum + phaseMinutes(phase), 0) / 60);

  return (
    <div className="page">
      <h1 className="max-w-[56rem] text-4xl leading-tight sm:text-5xl">
        Learn system design by building one system
      </h1>
      <p className="mt-5 max-w-[43rem] text-xl">
        It starts with a queue at a small clinic. You find out why it grows, build the clinic a
        booking service, and keep that service right, fast and running as more and more people
        depend on it. Then you design eight well-known systems the same way.
      </p>
      <p className="mt-4 max-w-[43rem] text-muted">
        {lessons.length} short lessons in {phases.length} phases (about {hours} hours of reading and
        code), plus hands-on labs and a 6-step final project. The programs need Python 3 and nothing
        else. You do not need an account.
      </p>
      <div className="mt-7 flex flex-wrap items-center gap-4">
        <StartButton phases={phases} />
        <Link href="/start" className="btn-soft">
          Optional prerequisite check
        </Link>
      </div>

      <section className="mt-14 max-w-[62rem]">
        <h2 className="ruled text-[1.625rem]">What you build</h2>
        <div className="mt-6">
          <GrowingSystem />
        </div>
      </section>

      <section id="path" className="mt-14 max-w-[56rem]">
        <h2 className="ruled text-[1.625rem]">The path</h2>
        <ol className="divide-y divide-line">
          {phases.map((phase, number) => (
            <li key={phase.slug}>
              <Link
                href={`/paths/${phase.slug}`}
                className="group grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 py-5 sm:grid-cols-[2rem_minmax(0,1fr)_auto]"
              >
                <span className="text-right text-xl text-muted">{number}.</span>
                <span>
                  <span className="block text-xl font-bold text-white group-hover:text-accent">
                    {phase.title}
                  </span>
                  <span className="mt-0.5 block">{phase.tagline}</span>
                </span>
                <span className="col-start-2 mt-2 flex flex-wrap items-center gap-x-4 text-muted sm:col-start-3 sm:mt-1 sm:flex-col sm:items-end">
                  <span className="whitespace-nowrap">
                    {flatLessons(phase).length} lessons, {inHours(phaseMinutes(phase))}
                  </span>
                  <ProgressSquares phase={phase} />
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <p className="mt-14 max-w-[43rem] text-sm text-muted">
        Much of this course is adapted from{" "}
        <TextLink href="https://github.com/donnemartin/system-design-primer">
          The System Design Primer by Donne Martin
        </TextLink>
        , used under{" "}
        <TextLink href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</TextLink>. The
        lessons that use it say what was changed.
      </p>
    </div>
  );
}

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NEET: learn system design by building one system" },
      {
        name: "description",
        content:
          "A guided path through system design: short lessons in order, with programs you run, from one queue at a clinic to eight well-known systems.",
      },
    ],
  }),
  component: Home,
});
