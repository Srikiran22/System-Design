import { useMemo, useState } from "react";
import { skillById } from "@/lib/neet/content";
import { competencyById } from "@/lib/neet/competencies";
import { STANDARD_RUBRIC, evaluateRubric, type RubricDefinition } from "@/lib/neet/rubrics";
import { actions, isWebAddress, useProgress } from "@/lib/neet/store";
import type { Lab } from "@/lib/neet/types";

const TYPE_LABEL = { lab: "Lab", variant: "Decision", artifact: "Artifact" } as const;

export default function LabCard({
  lab,
  rubric: providedRubric,
}: {
  lab: Lab;
  rubric?: RubricDefinition;
}) {
  const { labs, labAttempts } = useProgress();
  const sub = labs[lab.id];
  const attempts = labAttempts[lab.id] ?? [];
  const latest = attempts[attempts.length - 1];
  const rubric = useMemo(() => providedRubric ?? STANDARD_RUBRIC, [providedRubric]);

  const [note, setNote] = useState("");
  const [artifactUrl, setArtifactUrl] = useState("");
  const [levels, setLevels] = useState<Record<string, number>>({});
  const [editing, setEditing] = useState(false);

  const skill = skillById(lab.skillId);
  const comp = competencyById(lab.skillId);
  const showForm = !sub || editing;

  const allScored = rubric.criteria.every((c) => typeof levels[c.id] === "number");
  const preview = useMemo(
    () => (allScored ? evaluateRubric(rubric, levels) : null),
    [allScored, rubric, levels],
  );
  const urlValid = !artifactUrl.trim() || isWebAddress(artifactUrl);
  const canSubmit = note.trim().length >= 30 && allScored && urlValid;

  const startRevision = () => {
    setNote(latest?.note ?? sub?.note ?? "");
    setArtifactUrl(latest?.artifactUrl ?? sub?.artifactUrl ?? "");
    setLevels(latest?.rubricScores ?? {});
    setEditing(true);
  };

  return (
    <article id={lab.id} className="scroll-mt-20 border border-line bg-surface-1 px-5 py-6 sm:px-7">
      <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm text-muted">
        <span className="text-accent">{TYPE_LABEL[lab.evidenceType]}</span>
        {comp && <span className="font-mono text-xs">{comp.code}</span>}
        {skill?.title && <span>{skill.title}</span>}
        <span>{lab.minutes} min</span>
        {latest ? (
          <span className="ml-auto text-ok">
            Self-assessed: {Math.round(latest.weightedScore * 100)}% ({attempts.length}{" "}
            {attempts.length === 1 ? "version" : "versions"})
          </span>
        ) : sub ? (
          <span className="ml-auto text-ok">Saved (self-assessed)</span>
        ) : null}
      </p>

      <h3 className="mt-2 text-2xl">{lab.title}</h3>
      <p className="mt-2 max-w-[43rem]">{lab.brief}</p>

      <ol className="mt-4 max-w-[43rem] list-decimal space-y-1.5 pl-6 marker:text-muted">
        {lab.steps.map((s) => (
          <li key={s} className="pl-1">
            {s}
          </li>
        ))}
      </ol>

      <p className="mt-5 max-w-[43rem] border-l-2 border-accent pl-4">
        <strong className="text-white">Twist:</strong> {lab.twist}
      </p>

      <div className="mt-6 border-t border-line pt-5">
        <p className="text-sm text-muted">
          <strong className="text-white">What to produce:</strong> {lab.artifact}
        </p>

        {showForm ? (
          <form
            className="mt-5 max-w-[43rem] space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              if (!canSubmit) return;
              actions.submitLab({ ...lab, rubric }, { note, artifactUrl, levels });
              setEditing(false);
            }}
          >
            <div>
              <label htmlFor={`${lab.id}-url`} className="block text-sm text-muted">
                Link to your work (optional)
              </label>
              <input
                id={`${lab.id}-url`}
                type="url"
                value={artifactUrl}
                onChange={(e) => setArtifactUrl(e.target.value)}
                placeholder="https://github.com/..."
                className="mt-1 w-full border border-line bg-code px-3 py-2 text-text placeholder:text-muted focus:border-accent focus:outline-none"
              />
              {!urlValid && (
                <p className="mt-1 text-sm text-warn">
                  Enter an http(s):// address or leave blank.
                </p>
              )}
            </div>

            <div>
              <label htmlFor={`${lab.id}-note`} className="block text-sm text-muted">
                Notes and what you found (at least 30 characters)
              </label>
              <textarea
                id={`${lab.id}-note`}
                rows={4}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="mt-1 w-full border border-line bg-code p-3 text-text focus:border-accent focus:outline-none"
              />
            </div>

            <fieldset className="space-y-4">
              <legend className="text-sm font-bold text-white">Score yourself</legend>
              {rubric.criteria.map((c) => (
                <div key={c.id} className="border border-line bg-bg p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-bold text-white">{c.label}</span>
                    <span className="text-sm text-muted">{Math.round(c.weight * 100)}%</span>
                  </div>
                  <div className="mt-3 space-y-2">
                    {([1, 2, 3, 4] as const).map((lvl) => {
                      const picked = levels[c.id] === lvl;
                      return (
                        <label
                          key={lvl}
                          className={`flex cursor-pointer items-baseline gap-3 border px-3 py-2 text-sm ${
                            picked
                              ? "border-accent bg-surface-2 text-white"
                              : "border-line text-muted hover:border-muted"
                          }`}
                        >
                          <input
                            type="radio"
                            name={`${lab.id}-${c.id}`}
                            checked={picked}
                            onChange={() => setLevels((prev) => ({ ...prev, [c.id]: lvl }))}
                            className="accent-[var(--brand)]"
                          />
                          <span className="font-mono text-xs">{lvl}</span>
                          <span>{c.descriptors[lvl]}</span>
                        </label>
                      );
                    })}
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
                {preview.passedThreshold ? " (passes)" : " (keep going)"}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-4">
              <button type="submit" disabled={!canSubmit} className="btn-ink disabled:opacity-50">
                Save my work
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
          <div className="mt-4 max-w-[43rem] space-y-3">
            <p className="whitespace-pre-wrap">{latest?.note ?? sub?.note}</p>
            {(latest?.artifactUrl ?? sub?.artifactUrl) && (
              <p>
                <a
                  href={latest?.artifactUrl ?? sub?.artifactUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-accent underline decoration-accent-dim underline-offset-4 hover:text-white"
                >
                  {latest?.artifactUrl ?? sub?.artifactUrl}
                </a>
              </p>
            )}
            {latest && latest.feedbackSummary.length > 0 && (
              <ul className="list-[square] space-y-1 pl-6 text-sm text-muted marker:text-warn">
                {latest.feedbackSummary.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            )}
            <button
              type="button"
              onClick={startRevision}
              className="text-sm text-accent underline underline-offset-4 hover:text-white"
            >
              Revise my work
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
