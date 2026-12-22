import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import Inline, { TextLink } from "@/components/neet/Inline";
import Link from "@/components/neet/AppLink";
import LessonActions from "@/components/neet/LessonActions";
import LessonBlocks from "@/components/neet/LessonBlocks";
import { useCourse } from "@/hooks/use-course";
import { lessonHref, lessonKey } from "@/lib/neet/content";
import { getLesson } from "@/lib/neet/curriculum.functions";
import { pageHead } from "@/lib/neet/meta";
import { MOVED_LESSONS } from "@/lib/neet/moved-lessons";
import { openSearch } from "@/lib/neet/search";
import type { LessonKind } from "@/lib/neet/types";

const KIND: Record<LessonKind, string | null> = {
  lesson: null,
  topic: "Topic",
  code: "Design in code",
  design: "Worked design",
  reference: "Reading list",
};

function LessonPage() {
  const page = Route.useLoaderData();
  const { path, lesson } = page;
  const phaseNumber = useCourse().findIndex((phase) => phase.slug === path.slug);
  const inPhase = path.modules.flatMap((module) => module.lessons);
  const place = inPhase.findIndex((l) => l.slug === lesson.slug) + 1;
  const kind = KIND[lesson.kind];

  return (
    <article key={lesson.slug} className="page">
      <p className="text-muted">
        <Link href={`/paths/${path.slug}`} className="hover:text-white">
          Phase {phaseNumber}: {path.title}
        </Link>
      </p>
      <h1 className="ruled mt-1 max-w-[56rem] text-4xl leading-tight">{lesson.title}</h1>
      <p className="mt-2 flex flex-wrap gap-x-2 text-muted">
        <span>
          Lesson {place} of {inPhase.length}
        </span>
        <span aria-hidden>·</span>
        <span>{lesson.minutes} minutes</span>
        {kind && (
          <>
            <span aria-hidden>·</span>
            <span>{kind}</span>
          </>
        )}
        {lesson.topics
          .filter((topic) => topic !== kind)
          .map((topic) => (
            <button
              key={topic}
              type="button"
              title={`Find more about ${topic}`}
              onClick={() => openSearch(topic)}
              className="underline decoration-line underline-offset-4 hover:text-white"
            >
              {topic}
            </button>
          ))}
      </p>
      <p className="mt-6 max-w-[43rem] text-xl text-white">{lesson.summary}</p>

      <div className="mt-6">
        <LessonBlocks blocks={lesson.blocks} />
      </div>

      {lesson.keep.length > 0 && (
        <section className="mt-12 max-w-[56rem]">
          <h2 className="ruled text-[1.625rem]">Keep in mind</h2>
          <ul className="mt-4 max-w-[43rem] list-[square] space-y-2 pl-6 marker:text-accent">
            {lesson.keep.map((line) => (
              <li key={line} className="pl-1">
                <Inline text={line} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {lesson.cards.length > 0 && (
        <section className="mt-12 max-w-[56rem]">
          <h2 className="ruled text-[1.625rem]">Ask yourself</h2>
          <p className="mt-4 max-w-[43rem] text-muted">
            Answer from memory first, then open the card. Come back tomorrow and try again.
          </p>
          <div className="mt-4 max-w-[43rem] divide-y divide-line border-y border-line">
            {lesson.cards.map((card) => (
              <details key={card.q}>
                <summary className="cursor-pointer py-3 hover:text-white">
                  <Inline text={card.q} />
                </summary>
                <p className="pb-4 pl-5">
                  <Inline text={card.a} />
                </p>
              </details>
            ))}
          </div>
        </section>
      )}

      <LessonActions page={page} />

      {lesson.source && (
        <p className="mt-12 max-w-[43rem] text-sm text-muted">
          Adapted from{" "}
          <TextLink href={lesson.source.url}>
            {lesson.source.title} by {lesson.source.author}
          </TextLink>
          , used under <TextLink href={lesson.source.licenseUrl}>{lesson.source.license}</TextLink>.
          Changes: {lesson.source.changes}
        </p>
      )}
    </article>
  );
}

export const Route = createFileRoute("/learn/$path/$lesson")({
  loader: async ({ params }) => {
    const moved = MOVED_LESSONS[lessonKey(params.path, params.lesson)];
    if (moved) {
      const [path = "", lesson = ""] = moved.split("/");
      throw redirect({ href: lessonHref(path, lesson), statusCode: 301 });
    }
    const res = await getLesson({
      data: { courseSlug: params.path, lessonSlug: params.lesson },
    });
    if (!res.data) throw notFound();
    return res.data;
  },
  head: ({ loaderData }) =>
    pageHead(loaderData?.lesson.title ?? "Lesson", loaderData?.lesson.summary ?? "A short lesson."),
  component: LessonPage,
});
