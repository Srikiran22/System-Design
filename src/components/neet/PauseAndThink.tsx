import { useState } from "react";
import { actions, useProgress } from "@/lib/neet/store";
import type { Block } from "@/lib/neet/types";
import Inline from "./Inline";

const CONFIDENCE = [
  { value: 0.33, label: "Guessing" },
  { value: 0.66, label: "Fairly sure" },
  { value: 1, label: "Certain" },
];

/** A question at the end of a lesson. Saying how sure you are is what sends the answer. */
export default function PauseAndThink({ block }: { block: Extract<Block, { t: "pause" }> }) {
  const saved = useProgress().answers[block.id];
  const [choice, setChoice] = useState<number | null>(null);
  const picked = saved ? saved.choice : choice;
  const correct = picked === block.answer;

  const look = (i: number) => {
    if (!saved)
      return picked === i ? "border-white bg-surface-2" : "border-line hover:border-muted";
    if (i === block.answer) return "border-ok";
    return i === picked ? "border-warn" : "border-line text-muted";
  };

  return (
    <section className="mt-12 max-w-[43rem] border border-line bg-surface-1 px-5 py-5 sm:px-6">
      <h2 className="text-lg">Stop and think</h2>
      <fieldset disabled={!!saved} className="mt-1">
        <legend>
          <Inline text={block.q} />
        </legend>
        <div className="mt-4 space-y-2">
          {block.options.map((option, i) => (
            <label
              key={i}
              className={`flex items-baseline gap-3 border px-4 py-2.5 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent ${saved ? "" : "cursor-pointer"} ${look(i)}`}
            >
              <input
                type="radio"
                name={block.id}
                checked={picked === i}
                onChange={() => setChoice(i)}
                className="accent-[var(--brand)] outline-none"
              />
              <span>
                <Inline text={option} />
                {saved && i === block.answer && (
                  <span className="sr-only"> (the right answer)</span>
                )}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {saved ? (
        <div role="status" className="mt-4">
          <p className={`font-bold ${correct ? "text-ok" : "text-warn"}`}>
            {correct ? "Right." : "Not quite."}
          </p>
          <p className="mt-1">
            <Inline text={block.why} />
          </p>
        </div>
      ) : (
        <div className="mt-4">
          <p id={`${block.id}-sure`} className="text-muted">
            {choice === null ? "Choose an answer, then say how sure you are." : "How sure are you?"}
          </p>
          <div
            role="group"
            aria-labelledby={`${block.id}-sure`}
            className="mt-2 flex flex-wrap gap-2"
          >
            {CONFIDENCE.map(({ value, label }) => (
              <button
                key={label}
                type="button"
                disabled={choice === null}
                onClick={() =>
                  choice !== null &&
                  actions.answerPause(
                    block.id,
                    block.skillId,
                    choice,
                    choice === block.answer,
                    value,
                  )
                }
                className="border border-line px-4 py-1.5 enabled:border-accent enabled:text-accent enabled:hover:bg-accent enabled:hover:text-side disabled:text-muted"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
