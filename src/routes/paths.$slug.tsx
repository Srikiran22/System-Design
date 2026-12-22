import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import Link from "@/components/neet/AppLink";
import Inline, { TextLink } from "@/components/neet/Inline";
import SystemDrawing from "@/components/neet/SystemDrawing";
import { useCourse } from "@/hooks/use-course";
import { SYSTEM_STEPS } from "@/lib/neet/clinic-system";
import { flatLessons, lessonHref, lessonKey } from "@/lib/neet/content";
import { LABS } from "@/lib/neet/practice/labs";
import { nextLesson } from "@/lib/neet/derive";
import { pageHead } from "@/lib/neet/meta";
import { MOVED_LESSONS } from "@/lib/neet/moved-lessons";
import { PHASE_PRACTICE } from "@/lib/neet/practice/by-phase";
import { useProgress } from "@/lib/neet/store";
import type { ModuleOutline, Phase } from "@/lib/neet/types";

function StartButton({ phase }: { phase: Phase }) {
  const progress = useProgress();
  const next = nextLesson([phase], progress);
  const first = flatLessons(phase)[0];
  const started = flatLessons(phase).some(({ lesson }) =>
    progress.completed.includes(lessonKey(phase.slug, lesson.slug)),
  );
  const target = next ?? first;
  if (!target) return null;
  return (
    <Link href={lessonHref(phase.slug, target.lesson.slug)} className="btn-ink">
      {!next ? "Read again" : started ? "Go on" : "Start"}: {target.lesson.title}
    </Link>
  );
}

function LessonList({ phase, module }: { phase: Phase; module: ModuleOutline }) {
  const { completed } = useProgress();
  return (
    <ol className="mt-3 divide-y divide-line border-y border-line">
      {module.lessons.map((lesson) => {
        const done = completed.includes(lessonKey(phase.slug, lesson.slug));
        return (
          <li key={lesson.slug}>
            <Link
              href={lessonHref(phase.slug, lesson.slug)}
              className="group flex items-baseline gap-4 py-3.5"
            >
              <span
                aria-hidden
                className={`size-2.5 shrink-0 border ${done ? "border-accent bg-accent" : "border-muted"}`}
              />
              <span className="flex-1">
                <span className="block font-bold text-white group-hover:text-accent">
                  {lesson.title}
                  {done && <span className="sr-only"> (done)</span>}
                </span>
                <span className="block">{lesson.summary}</span>
              </span>
              <span className="whitespace-nowrap text-muted">{lesson.minutes} min</span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

function PhasePage() {
  const phases = useCourse();
  const { slug } = Route.useParams();
  const number = phases.findIndex((phase) => phase.slug === slug);
  const phase = phases[number];
  if (!phase) return null;
  const before = phases[number - 1];
  const after = phases[number + 1];
  const labs = (PHASE_PRACTICE[slug] ?? []).flatMap(
    (id) => LABS.find((lab) => lab.id === id) ?? [],
  );

  return (
    <div className="page">
      <p className="text-muted">Phase {number}</p>
      <h1 className="ruled mt-1 max-w-[56rem] text-4xl leading-tight">{phase.title}</h1>
      <p className="mt-5 max-w-[43rem] text-xl text-white">{phase.tagline}</p>
      <div className="mt-4 max-w-[43rem] space-y-4">
        {phase.about.map((paragraph) => (
          <p key={paragraph}>
            <Inline text={paragraph} />
          </p>
        ))}
      </div>
      <div className="mt-7">
        <StartButton phase={phase} />
      </div>

      {SYSTEM_STEPS[number] && (
        <figure className="mt-12 max-w-[62rem]">
          <SystemDrawing phase={number} />
          <figcaption className="mt-3 max-w-[43rem] text-muted">
            The system after this phase. {SYSTEM_STEPS[number]}
          </figcaption>
        </figure>
      )}

      <section className="mt-12 max-w-[56rem]">
        <h2 className="ruled text-[1.625rem]">Lessons</h2>
        {phase.modules.map((module) => (
          <div key={module.slug} className="mt-7">
            <h3 className="text-xl">{module.title}</h3>
            <p className="text-muted">{module.summary}</p>
            <LessonList phase={phase} module={module} />
          </div>
        ))}
      </section>

      <section className="mt-12 max-w-[56rem]">
        <h2 className="ruled text-[1.625rem]">What you can do afterwards</h2>
        <ul className="mt-4 max-w-[43rem] list-[square] space-y-2 pl-6 marker:text-muted">
          {phase.outcomes.map((outcome) => (
            <li key={outcome} className="pl-1">
              <Inline text={outcome} />
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12 max-w-[56rem]">
        <h2 className="ruled text-[1.625rem]">Something of your own</h2>
        <p className="mt-4 max-w-[43rem]">
          Before you go on, make this: <Inline text={phase.artifact} />.
        </p>
        {labs.length > 0 && (
          <ul className="mt-4 max-w-[43rem] list-[square] space-y-2 pl-6 marker:text-muted">
            {labs.map((lab) => (
              <li key={lab.id} className="pl-1">
                <TextLink href={`/labs#${lab.id}`}>{lab.title}</TextLink>{" "}
                <span className="text-muted">Practice, {lab.minutes} min</span>
              </li>
            ))}
          </ul>
        )}
        {phase.slug === "design-whole-systems" && (
          <p className="mt-4 max-w-[43rem]">
            Or take on the <TextLink href="/labs?tab=capstone">final project</TextLink>: an
            emergency dispatch service in six steps, using everything from the phases before.
          </p>
        )}
      </section>

      <nav
        aria-label="Other phases"
        className="mt-14 flex max-w-[56rem] flex-wrap justify-between gap-x-8 gap-y-3 border-t border-line pt-5"
      >
        {before && (
          <span>
            <span className="text-muted">Phase {number - 1}: </span>
            <TextLink href={`/paths/${before.slug}`}>{before.title}</TextLink>
          </span>
        )}
        {after && (
          <span className="ml-auto">
            <span className="text-muted">Phase {number + 1}: </span>
            <TextLink href={`/paths/${after.slug}`}>{after.title}</TextLink>
          </span>
        )}
      </nav>
    </div>
  );
}

export const Route = createFileRoute("/paths/$slug")({
  loader: async ({ params, parentMatchPromise }) => {
    const phase = (await parentMatchPromise).loaderData?.find((p) => p.slug === params.slug);
    if (phase) return { title: phase.title, tagline: phase.tagline };
    // A course of the first version of the site: go to the phase that took over its lessons.
    const moved = Object.entries(MOVED_LESSONS).find(([key]) => key.startsWith(`${params.slug}/`));
    if (moved) throw redirect({ href: `/paths/${moved[1].split("/")[0]}`, statusCode: 301 });
    throw notFound();
  },
  head: ({ loaderData }) => pageHead(loaderData?.title ?? "Phase", loaderData?.tagline ?? ""),
  component: PhasePage,
});
