import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import Link from "@/components/neet/AppLink";
import { TextLink } from "@/components/neet/Inline";
import { pageHead } from "@/lib/neet/meta";

interface Question {
  id: string;
  topic: string;
  q: string;
  options: string[];
  answer: number;
  why: string;
  refresher: { label: string; href: string };
}

const QUESTIONS: Question[] = [
  {
    id: "python",
    topic: "Python",
    q: "What does `counts.get('a', 0) + 1` do when `'a'` is not in `counts` yet?",
    options: ["Raises a KeyError", "Returns 1", "Returns None"],
    answer: 1,
    why: "`dict.get(key, default)` returns `0` when the key is missing, so adding `1` gives `1`.",
    refresher: {
      label: "A request and an answer (Phase 2)",
      href: "/learn/build-the-first-version/a-request-and-an-answer",
    },
  },
  {
    id: "http",
    topic: "HTTP",
    q: "Which status code means a client sent too many requests in a short time?",
    options: ["404 Not Found", "429 Too Many Requests", "500 Internal Server Error"],
    answer: 1,
    why: "`429` signals rate limiting so well-behaved clients back off instead of retrying blindly.",
    refresher: {
      label: "Rate limiting (Phase 4)",
      href: "/learn/serve-more-people/rate-limiting",
    },
  },
  {
    id: "sql",
    topic: "Databases",
    q: "What stops two simultaneous requests from booking the same appointment slot in SQLite?",
    options: [
      "Checking with SELECT before INSERT in Python",
      "A UNIQUE constraint on the slot column in the database",
      "Making the Python function async",
    ],
    answer: 1,
    why: "An application-level check can be overtaken by a race condition. The database enforces uniqueness atomically.",
    refresher: {
      label: "Two people, one slot (Phase 3)",
      href: "/learn/keep-the-data-right/two-people-one-slot",
    },
  },
  {
    id: "tcp",
    topic: "Networking",
    q: "If a server receives a request over TCP and times out while sending the reply, what does TCP guarantee?",
    options: [
      "The application operation ran exactly once",
      "Only ordered byte delivery on that connection — not exactly-once business effects",
      "The client automatically rolls back the server write",
    ],
    answer: 1,
    why: "Retrying after a timeout can run the operation twice unless the application uses an idempotency key.",
    refresher: {
      label: "How messages travel (Phase 2)",
      href: "/learn/build-the-first-version/how-messages-travel",
    },
  },
];

function StartCheckPage() {
  const [picked, setPicked] = useState<Record<string, number>>({});
  const answered = Object.keys(picked).length;
  const correct = QUESTIONS.filter((q) => picked[q.id] === q.answer).length;

  return (
    <div className="page">
      <p className="text-muted">Optional check</p>
      <h1 className="ruled mt-1 max-w-[56rem] text-4xl">Ready to start?</h1>
      <p className="mt-5 max-w-[43rem]">
        Four quick questions to see whether any background refresher would help before Phase 0.
        There is no score gate — you can start the course right away either way.
      </p>

      <div className="mt-8 max-w-[43rem] space-y-6">
        {QUESTIONS.map((item, idx) => {
          const choice = picked[item.id];
          const done = typeof choice === "number";
          const right = choice === item.answer;
          return (
            <section key={item.id} className="border border-line bg-surface-1 px-5 py-5">
              <p className="text-sm text-muted">
                Question {idx + 1} · {item.topic}
              </p>
              <p className="mt-1 font-bold text-white">{item.q}</p>
              <div className="mt-4 space-y-2">
                {item.options.map((opt, i) => (
                  <label
                    key={opt}
                    className={`flex cursor-pointer items-baseline gap-3 border px-4 py-2.5 ${
                      !done
                        ? "border-line hover:border-muted"
                        : i === item.answer
                          ? "border-ok text-white"
                          : i === choice
                            ? "border-warn text-white"
                            : "border-line text-muted"
                    }`}
                  >
                    <input
                      type="radio"
                      name={item.id}
                      checked={choice === i}
                      onChange={() => setPicked((prev) => ({ ...prev, [item.id]: i }))}
                      className="accent-[var(--brand)]"
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
              {done && (
                <div className="mt-4 border-l-2 border-accent pl-4 text-sm">
                  <p className={`font-bold ${right ? "text-ok" : "text-warn"}`}>
                    {right ? "Right." : "Good to review."}
                  </p>
                  <p className="mt-1">{item.why}</p>
                  {!right && (
                    <p className="mt-2 text-muted">
                      Refresher:{" "}
                      <TextLink href={item.refresher.href}>{item.refresher.label}</TextLink>
                    </p>
                  )}
                </div>
              )}
            </section>
          );
        })}
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-4 border-t border-line pt-6 max-w-[43rem]">
        <Link href="/learn/see-the-whole-system/look-for-the-pattern" className="btn-ink">
          Start Phase 0
        </Link>
        {answered === QUESTIONS.length && (
          <span className="text-muted">
            {correct} of {QUESTIONS.length} right.
          </span>
        )}
      </div>
    </div>
  );
}

export const Route = createFileRoute("/start")({
  head: () =>
    pageHead("Ready to start?", "An optional 4-question prerequisite check before Phase 0."),
  component: StartCheckPage,
});
