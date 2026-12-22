import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import Link from "@/components/neet/AppLink";
import LabCard from "@/components/neet/LabCard";
import { listLabs, listScenarios, getActiveCapstone } from "@/lib/neet/curriculum.functions";
import { pageHead } from "@/lib/neet/meta";
import { CAPSTONE_PROJECT } from "@/lib/neet/practice/capstone";
import { PHASE_PRACTICE } from "@/lib/neet/practice/by-phase";
import { useCourse } from "@/hooks/use-course";
import { evaluateRubric, type CapstoneMilestone, type ScenarioChallenge } from "@/lib/neet/rubrics";
import { actions, isWebAddress, useProgress } from "@/lib/neet/store";

type Tab = "labs" | "scenarios" | "capstone";

export const Route = createFileRoute("/labs")({
  validateSearch: (s: Record<string, unknown>): { tab?: Tab | undefined } => ({
    tab:
      s["tab"] === "scenarios" || s["tab"] === "capstone" || s["tab"] === "labs"
        ? s["tab"]
        : undefined,
  }),
  loader: async () => {
    const [labsRes, scenariosRes, capRes] = await Promise.all([
      listLabs({ data: {} }),
      listScenarios({ data: {} }),
      getActiveCapstone(),
    ]);
    return {
      labs: labsRes.labs,
      scenarios: scenariosRes.scenarios,
      capstone: capRes.capstone ?? { ...CAPSTONE_PROJECT, status: "published" as const },
    };
  },
  head: () => pageHead("Practice", "Labs, decisions, and the final project."),
  component: PracticePage,
});

function ScenarioCard({ scenario }: { scenario: ScenarioChallenge }) {
  const saved = useProgress().scenarios[scenario.id];
  const [choice, setChoice] = useState<string>(saved?.optionId ?? "");
  const [note, setNote] = useState<string>(saved?.invalidationNote ?? "");
  const [editing, setEditing] = useState(false);

  const picked = scenario.options.find(
    (o) => o.id === (saved && !editing ? saved.optionId : choice),
  );
  const showForm = !saved || editing;

  return (
    <article
      id={scenario.id}
      className="scroll-mt-20 border border-line bg-surface-1 px-5 py-6 sm:px-7"
    >
      <p className="text-sm text-muted">
        <span className="text-accent">Decision</span> · {scenario.domainContext}
        {saved && <span className="ml-3 text-ok">Answered: {Math.round(saved.score * 100)}%</span>}
      </p>
      <h3 className="mt-2 text-2xl">{scenario.title}</h3>
      <p className="mt-2 max-w-[43rem]">{scenario.situation}</p>
      <ul className="mt-3 max-w-[43rem] list-[square] space-y-1 pl-6 text-sm text-muted marker:text-muted">
        {scenario.constraints.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      <p className="mt-4 max-w-[43rem] font-bold text-white">{scenario.question}</p>

      {showForm ? (
        <form
          className="mt-4 max-w-[43rem] space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!choice) return;
            actions.answerScenario(scenario, choice, note);
            setEditing(false);
          }}
        >
          <div className="space-y-2">
            {scenario.options.map((opt) => (
              <label
                key={opt.id}
                className={`flex cursor-pointer items-baseline gap-3 border px-4 py-3 ${
                  choice === opt.id
                    ? "border-accent bg-surface-2 text-white"
                    : "border-line hover:border-muted"
                }`}
              >
                <input
                  type="radio"
                  name={scenario.id}
                  checked={choice === opt.id}
                  onChange={() => setChoice(opt.id)}
                  className="accent-[var(--brand)]"
                />
                <span>
                  <span className="block">{opt.label}</span>
                  <span className="block text-sm text-muted">{opt.tradeoff}</span>
                </span>
              </label>
            ))}
          </div>

          <div>
            <label htmlFor={`${scenario.id}-note`} className="block text-sm text-muted">
              {scenario.invalidationPrompt} (optional)
            </label>
            <textarea
              id={`${scenario.id}-note`}
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="mt-1 w-full border border-line bg-code p-3 text-text focus:border-accent focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-4">
            <button type="submit" disabled={!choice} className="btn-ink disabled:opacity-50">
              Check my answer
            </button>
            {editing && (
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="text-sm text-muted underline underline-offset-4 hover:text-white"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      ) : (
        <div className="mt-4 max-w-[43rem] space-y-2 border-l-2 border-accent pl-4">
          {picked && (
            <>
              <p className="font-bold text-white">
                {picked.label}{" "}
                <span className={picked.score >= 0.8 ? "text-ok" : "text-warn"}>
                  ({Math.round(picked.score * 100)}%)
                </span>
              </p>
              <p>{picked.feedback}</p>
            </>
          )}
          {saved?.invalidationNote && (
            <p className="text-sm text-muted">Your note: {saved.invalidationNote}</p>
          )}
          <button
            type="button"
            onClick={() => {
              setChoice(saved?.optionId ?? "");
              setNote(saved?.invalidationNote ?? "");
              setEditing(true);
            }}
            className="text-sm text-accent underline underline-offset-4 hover:text-white"
          >
            Try again
          </button>
        </div>
      )}
    </article>
  );
}

function MilestoneCard({ milestone }: { milestone: CapstoneMilestone }) {
  const attempts = useProgress().capstone[milestone.id] ?? [];
  const latest = attempts[attempts.length - 1];
  const [note, setNote] = useState("");
  const [artifactUrl, setArtifactUrl] = useState("");
  const [levels, setLevels] = useState<Record<string, number>>({});
  const [editing, setEditing] = useState(false);

  const showForm = !latest || editing;
  const allScored = milestone.rubric.criteria.every((c) => typeof levels[c.id] === "number");
  const preview = useMemo(
    () => (allScored ? evaluateRubric(milestone.rubric, levels) : null),
    [allScored, milestone.rubric, levels],
  );
  const urlValid = !artifactUrl.trim() || isWebAddress(artifactUrl);
  const canSubmit = note.trim().length >= 30 && allScored && urlValid;

  return (
    <article
      id={milestone.id}
      className="scroll-mt-20 border border-line bg-surface-1 px-5 py-6 sm:px-7"
    >
      <p className="flex flex-wrap items-baseline gap-x-3 text-sm text-muted">
        <span className="text-accent">Step {milestone.order}</span>
        {latest && (
          <span className="ml-auto text-ok">
            Self-assessed: {Math.round(latest.weightedScore * 100)}% ({attempts.length}{" "}
            {attempts.length === 1 ? "version" : "versions"})
          </span>
        )}
      </p>
      <h3 className="mt-2 text-2xl">{milestone.title}</h3>
      <p className="mt-2 max-w-[43rem]">{milestone.prompt}</p>

      {milestone.upstreamMilestoneIds.length > 0 && (
        <p className="mt-3 text-sm text-muted">
          Builds on:{" "}
          {milestone.upstreamMilestoneIds.map((id, i) => (
            <span key={id}>
              {i > 0 && ", "}
              <a
                href={`#${id}`}
                className="text-accent underline decoration-accent-dim underline-offset-4 hover:text-white"
              >
                {id.replace(/^cap-m(\d+)-.*$/, "Step $1")}
              </a>
            </span>
          ))}
        </p>
      )}

      <ul className="mt-4 max-w-[43rem] list-[square] space-y-1.5 pl-6 marker:text-muted">
        {milestone.deliverables.map((d) => (
          <li key={d}>{d}</li>
        ))}
      </ul>

      {milestone.lessons.length > 0 && (
        <p className="mt-4 text-sm text-muted">
          Look back at:{" "}
          {milestone.lessons.map((key, i) => (
            <span key={key}>
              {i > 0 && ", "}
              <Link
                href={`/learn/${key}`}
                className="text-accent underline decoration-accent-dim underline-offset-4 hover:text-white"
              >
                {key.split("/")[1]?.replace(/-/g, " ")}
              </Link>
            </span>
          ))}
        </p>
      )}

      <div className="mt-6 border-t border-line pt-5">
        {showForm ? (
          <form
            className="max-w-[43rem] space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              if (!canSubmit) return;
              actions.submitMilestone(milestone, { note, artifactUrl, levels });
              setEditing(false);
            }}
          >
            <div>
              <label htmlFor={`${milestone.id}-url`} className="block text-sm text-muted">
                Link to your work (optional)
              </label>
              <input
                id={`${milestone.id}-url`}
                type="url"
                value={artifactUrl}
                onChange={(e) => setArtifactUrl(e.target.value)}
                placeholder="https://github.com/..."
                className="mt-1 w-full border border-line bg-code px-3 py-2 text-text placeholder:text-muted focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor={`${milestone.id}-note`} className="block text-sm text-muted">
                Notes and evidence (at least 30 characters)
              </label>
              <textarea
                id={`${milestone.id}-note`}
                rows={4}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="mt-1 w-full border border-line bg-code p-3 text-text focus:border-accent focus:outline-none"
              />
            </div>

            <fieldset className="space-y-4">
              <legend className="text-sm font-bold text-white">Score yourself</legend>
              {milestone.rubric.criteria.map((c) => (
                <div key={c.id} className="border border-line bg-bg p-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-bold text-white">{c.label}</span>
                    <span className="text-sm text-muted">{Math.round(c.weight * 100)}%</span>
                  </div>
                  <div className="mt-3 space-y-2">
                    {([1, 2, 3, 4] as const).map((lvl) => (
                      <label
                        key={lvl}
                        className={`flex cursor-pointer items-baseline gap-3 border px-3 py-2 text-sm ${
                          levels[c.id] === lvl
                            ? "border-accent bg-surface-2 text-white"
                            : "border-line text-muted hover:border-muted"
                        }`}
                      >
                        <input
                          type="radio"
                          name={`${milestone.id}-${c.id}`}
                          checked={levels[c.id] === lvl}
                          onChange={() => setLevels((prev) => ({ ...prev, [c.id]: lvl }))}
                          className="accent-[var(--brand)]"
                        />
                        <span className="font-mono text-xs">{lvl}</span>
                        <span>{c.descriptors[lvl]}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </fieldset>

            {preview && (
              <p className="text-sm text-muted">
                Score:{" "}
                <strong className={preview.passedThreshold ? "text-ok" : "text-warn"}>
                  {Math.round(preview.weightedScore * 100)}%
                </strong>
              </p>
            )}

            <div className="flex items-center gap-4">
              <button type="submit" disabled={!canSubmit} className="btn-ink disabled:opacity-50">
                Save step {milestone.order}
              </button>
              {editing && (
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="text-sm text-muted underline underline-offset-4 hover:text-white"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        ) : (
          <div className="max-w-[43rem] space-y-3">
            <p className="whitespace-pre-wrap">{latest.note}</p>
            {latest.artifactUrl && (
              <a
                href={latest.artifactUrl}
                target="_blank"
                rel="noreferrer"
                className="text-accent underline decoration-accent-dim underline-offset-4 hover:text-white"
              >
                {latest.artifactUrl}
              </a>
            )}
            <button
              type="button"
              onClick={() => {
                setNote(latest.note);
                setArtifactUrl(latest.artifactUrl ?? "");
                setLevels(latest.rubricScores);
                setEditing(true);
              }}
              className="block text-sm text-accent underline underline-offset-4 hover:text-white"
            >
              Revise step {milestone.order}
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

function PracticePage() {
  const { labs, scenarios, capstone } = Route.useLoaderData();
  const { tab: urlTab } = Route.useSearch();
  const navigate = useNavigate({ from: "/labs" });
  const phases = useCourse();
  const { capstoneChangeImpact } = useProgress();
  const [changeText, setChangeText] = useState(capstoneChangeImpact?.response ?? "");

  const tab: Tab = urlTab ?? "labs";
  const setTab = (next: Tab) => navigate({ search: { tab: next }, replace: true });

  // Scroll to a #lab-id anchor on arrival
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (!hash) return;
    if (scenarios.some((s) => s.id === hash) && tab !== "scenarios") {
      setTab("scenarios");
      return;
    }
    if (capstone.milestones.some((m) => m.id === hash) && tab !== "capstone") {
      setTab("capstone");
      return;
    }
    document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" });
  }, [tab, scenarios, capstone.milestones]);

  const orderedLabs = useMemo(() => {
    const byId = new Map(labs.map((l) => [l.id, l]));
    const seen = new Set<string>();
    const out: typeof labs = [];
    for (const phase of phases) {
      for (const id of PHASE_PRACTICE[phase.slug] ?? []) {
        const lab = byId.get(id);
        if (lab) {
          seen.add(id);
          out.push(lab);
        }
      }
    }
    for (const lab of labs) {
      if (!seen.has(lab.id)) out.push(lab);
    }
    return out;
  }, [labs, phases]);

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: "labs", label: "Labs", count: orderedLabs.length },
    { id: "scenarios", label: "Decisions", count: scenarios.length },
    { id: "capstone", label: "Final project", count: capstone.milestones.length },
  ];

  return (
    <div className="page">
      <p className="text-muted">Hands-on</p>
      <h1 className="ruled mt-1 max-w-[56rem] text-4xl">Practice</h1>
      <p className="mt-5 max-w-[43rem]">
        Each phase ends with a small piece of work you do yourself. Build it, measure it, break it,
        and score yourself honestly.
      </p>

      <div role="tablist" aria-label="Practice sections" className="mt-8 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`border px-4 py-2 text-sm font-bold ${
              tab === t.id
                ? "border-accent bg-accent text-side"
                : "border-line text-text hover:border-muted"
            }`}
          >
            {t.label} ({t.count})
          </button>
        ))}
      </div>

      {tab === "labs" && (
        <section className="mt-8 max-w-[56rem] space-y-6">
          {orderedLabs.map((lab) => (
            <LabCard key={lab.id} lab={lab} rubric={lab.rubric} />
          ))}
        </section>
      )}

      {tab === "scenarios" && (
        <section className="mt-8 max-w-[56rem] space-y-6">
          {scenarios.map((scenario) => (
            <ScenarioCard key={scenario.id} scenario={scenario} />
          ))}
        </section>
      )}

      {tab === "capstone" && (
        <section className="mt-8 max-w-[56rem] space-y-6">
          <div className="border-b border-line pb-5">
            <h2 className="text-2xl">{capstone.title}</h2>
            <p className="mt-2 max-w-[43rem]">{capstone.summary}</p>
            <p className="mt-2 max-w-[43rem] text-sm text-muted">{capstone.disclaimer}</p>
          </div>

          <ol
            aria-label="Project milestones overview"
            className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3"
          >
            {capstone.milestones.map((m) => (
              <li key={m.id}>
                <a
                  href={`#${m.id}`}
                  className="block border border-line bg-surface-1 px-4 py-3 text-sm hover:border-accent"
                >
                  <span className="font-mono text-xs text-accent">Step {m.order}</span>
                  <span className="mt-0.5 block font-bold text-white">{m.title}</span>
                  {m.upstreamMilestoneIds.length > 0 && (
                    <span className="mt-1 block text-xs text-muted">
                      Depends on{" "}
                      {m.upstreamMilestoneIds
                        .map((id) => id.replace(/^cap-m(\d+)-.*$/, "Step $1"))
                        .join(", ")}
                    </span>
                  )}
                </a>
              </li>
            ))}
          </ol>

          {capstone.milestones.map((milestone) => (
            <div key={milestone.id} className="space-y-6">
              <MilestoneCard milestone={milestone} />
              {milestone.id === capstone.changeImpactChallenge.triggerAfterMilestoneId && (
                <article className="border border-accent/50 bg-surface-2 px-5 py-6 sm:px-7">
                  <p className="text-sm text-accent">Change</p>
                  <h3 className="mt-1 text-2xl">{capstone.changeImpactChallenge.title}</h3>
                  <p className="mt-2 max-w-[43rem]">{capstone.changeImpactChallenge.scenario}</p>
                  <ul className="mt-3 max-w-[43rem] list-[square] space-y-1 pl-6 text-sm text-muted marker:text-accent">
                    {capstone.changeImpactChallenge.checklist.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <form
                    className="mt-4 max-w-[43rem] space-y-3"
                    onSubmit={(e) => {
                      e.preventDefault();
                      actions.answerChange(capstone.changeImpactChallenge, changeText);
                    }}
                  >
                    <label htmlFor="change-response" className="block text-sm text-muted">
                      {capstone.changeImpactChallenge.prompt}
                    </label>
                    <textarea
                      id="change-response"
                      rows={3}
                      value={changeText}
                      onChange={(e) => setChangeText(e.target.value)}
                      className="w-full border border-line bg-code p-3 text-text focus:border-accent focus:outline-none"
                    />
                    <button type="submit" className="btn-soft">
                      Save my response
                    </button>
                  </form>
                </article>
              )}
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
