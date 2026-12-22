import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { lessonHref, lessonKey } from "@/lib/neet/content";
import type { LessonPage } from "@/lib/neet/curriculum-schemas";
import { actions, useProgress } from "@/lib/neet/store";
import Link from "./AppLink";

const RATINGS = ["Shaky", "OK", "Solid"];

/** An optional note in the learner's own words, kept as evidence for the skill. */
function ExplainItBack({ lessonKey: key, skillId }: { lessonKey: string; skillId: string }) {
  const saved = useProgress().explains[key];
  const [text, setText] = useState("");
  const [rating, setRating] = useState(0);
  const [editing, setEditing] = useState(false);
  const missing =
    text.trim().length < 20
      ? "Write at least 20 characters."
      : rating === 0
        ? "Say how solid it feels."
        : null;

  if (saved && !editing) {
    return (
      <div>
        <p className="whitespace-pre-wrap">{saved.text}</p>
        <p className="mt-2 text-sm text-muted">
          You rated this “{RATINGS[saved.rating - 1]}”.{" "}
          <button
            type="button"
            onClick={() => {
              setText(saved.text);
              setRating(saved.rating);
              setEditing(true);
            }}
            className="text-accent underline underline-offset-4 hover:text-white"
          >
            Change it
          </button>
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        actions.explainBack(key, skillId, text.trim(), rating);
        setEditing(false);
      }}
    >
      <label htmlFor="explain-text">
        What does it do, when does it break, and when would you choose something else?
      </label>
      <textarea
        id="explain-text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={5}
        className="mt-2 w-full border border-line bg-code p-3 text-text"
      />
      <div role="group" aria-label="How solid does it feel?" className="mt-2 flex flex-wrap gap-2">
        {RATINGS.map((label, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={rating === i + 1}
            onClick={() => setRating(i + 1)}
            className={`border px-4 py-1.5 ${rating === i + 1 ? "border-accent text-accent" : "border-line hover:border-muted"}`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={missing !== null} className="btn-soft disabled:opacity-50">
          Save my explanation
        </button>
        {missing && text && <span className="text-sm text-muted">{missing}</span>}
      </div>
    </form>
  );
}

/** The end of a lesson: note it down, finish it, go on. */
export default function LessonActions({ page }: { page: LessonPage }) {
  const { path, lesson, prev, next } = page;
  const { completed, saved } = useProgress();
  const navigate = useNavigate();
  const key = lessonKey(path.slug, lesson.slug);
  const skillId = lesson.skillIds[0]!;
  const done = completed.includes(key);
  const isSaved = saved.includes(key);

  return (
    <div className="mt-12 max-w-[43rem]">
      <details>
        <summary className="cursor-pointer text-lg text-white hover:text-accent">
          Explain it in your own words
        </summary>
        <div className="mt-3">
          <ExplainItBack lessonKey={key} skillId={skillId} />
        </div>
      </details>

      <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-8">
        {next ? (
          <button
            type="button"
            onClick={() => {
              if (!done) actions.toggleComplete(key, skillId);
              navigate({
                to: "/learn/$path/$lesson",
                params: { path: next.path, lesson: next.lesson.slug },
              });
            }}
            className="btn-ink text-left"
          >
            {done ? "Next" : "Done, next"}: {next.lesson.title}
          </button>
        ) : (
          !done && (
            <button
              type="button"
              onClick={() => actions.toggleComplete(key, skillId)}
              className="btn-ink"
            >
              Finish the course
            </button>
          )
        )}
        {(next || done) && (
          <button
            type="button"
            onClick={() => actions.toggleComplete(key, skillId)}
            className="text-muted underline decoration-line underline-offset-4 hover:text-white"
          >
            {done ? "Mark as not done" : "Mark as done and stay here"}
          </button>
        )}
        <button
          type="button"
          aria-pressed={isSaved}
          onClick={() => actions.toggleSaved(key)}
          className="text-muted underline decoration-line underline-offset-4 hover:text-white"
        >
          {isSaved ? "Saved. Remove" : "Save for later"}
        </button>
      </div>
      {prev && (
        <p className="mt-6">
          <span className="text-muted">Previous: </span>
          <Link
            href={lessonHref(prev.path, prev.lesson.slug)}
            className="text-accent underline decoration-accent-dim underline-offset-4 hover:text-white"
          >
            {prev.lesson.title}
          </Link>
        </p>
      )}
    </div>
  );
}
