import { useSyncExternalStore } from "react";
import { allLessons } from "./content";
import { movedList, movedRecord } from "./moved-lessons";
import {
  evaluateRubric,
  type CapstoneChangeImpact,
  type CapstoneMilestone,
  type RubricDefinition,
  type ScenarioChallenge,
} from "./rubrics";
import type { ArtifactAttempt, Evidence, Lab } from "./types";

export interface ScenarioAttempt {
  optionId: string;
  score: number;
  invalidationNote: string;
  at: string;
}

export interface CapstoneChangeImpactRecord {
  response: string;
  at: string;
}

/** What a learner writes down about a lab or a step of the final project. */
export interface Work {
  note: string;
  artifactUrl?: string;
  /** The level the learner gave each point of the rubric, by the id of the point. */
  levels: Record<string, number>;
}

export interface State {
  completed: string[];
  completedAt: Record<string, string>;
  saved: string[];
  evidence: Evidence[];
  answers: Record<string, { choice: number; confidence: number; at?: string }>;
  labs: Record<string, { note: string; rating: number; at: string; artifactUrl?: string }>;
  labAttempts: Record<string, ArtifactAttempt[]>;
  explains: Record<string, { text: string; rating: number; at?: string; revisions?: number }>;
  scenarios: Record<string, ScenarioAttempt>;
  capstone: Record<string, ArtifactAttempt[]>;
  capstoneChangeImpact?: CapstoneChangeImpactRecord;
  targetRoleId?: string;
}

const LEGACY_KEY = "neet.progress.v1";
const KEY_PREFIX = "neet.progress.v2.";

const EMPTY: State = {
  completed: [],
  completedAt: {},
  saved: [],
  evidence: [],
  answers: {},
  labs: {},
  labAttempts: {},
  explains: {},
  scenarios: {},
  capstone: {},
};

let activeUserId: string | null = null;
let cache: State = EMPTY;
let loadedKey: string | null = null;
const listeners = new Set<() => void>();

export function storageKeyForUser(userId: string | null): string {
  return `${KEY_PREFIX}${userId ?? "guest"}`;
}

function normalizeState(raw: unknown): State {
  if (!raw || typeof raw !== "object") return EMPTY;
  const r = raw as Partial<State>;
  return {
    completed: Array.isArray(r.completed) ? movedList(r.completed) : [],
    completedAt:
      r.completedAt && typeof r.completedAt === "object" ? movedRecord(r.completedAt) : {},
    saved: Array.isArray(r.saved) ? movedList(r.saved) : [],
    evidence: Array.isArray(r.evidence) ? r.evidence : [],
    answers: r.answers && typeof r.answers === "object" ? r.answers : {},
    labs: r.labs && typeof r.labs === "object" ? r.labs : {},
    labAttempts: r.labAttempts && typeof r.labAttempts === "object" ? r.labAttempts : {},
    explains: r.explains && typeof r.explains === "object" ? movedRecord(r.explains) : {},
    scenarios: r.scenarios && typeof r.scenarios === "object" ? r.scenarios : {},
    capstone: r.capstone && typeof r.capstone === "object" ? r.capstone : {},
    ...(r.capstoneChangeImpact && typeof r.capstoneChangeImpact === "object"
      ? { capstoneChangeImpact: r.capstoneChangeImpact }
      : {}),
    ...(typeof r.targetRoleId === "string" && r.targetRoleId
      ? { targetRoleId: r.targetRoleId }
      : {}),
  };
}

function readKey(key: string): State {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw) return normalizeState(JSON.parse(raw));
    // One-time migration of legacy un-scoped key into guest namespace
    if (key === storageKeyForUser(null)) {
      const legacy = window.localStorage.getItem(LEGACY_KEY);
      if (legacy) {
        const migrated = normalizeState(JSON.parse(legacy));
        window.localStorage.setItem(key, JSON.stringify(migrated));
        return migrated;
      }
    }
  } catch {
    return EMPTY;
  }
  return EMPTY;
}

function read(): State {
  if (typeof window === "undefined") return EMPTY;
  const key = storageKeyForUser(activeUserId);
  if (loadedKey !== key) {
    loadedKey = key;
    cache = readKey(key);
  }
  return cache;
}

function write(next: State) {
  const key = storageKeyForUser(activeUserId);
  cache = next;
  loadedKey = key;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* storage unavailable: keep in memory */
    }
  }
  listeners.forEach((l) => l());
}

/** Switch the active learner namespace so account progress never leaks across users. */
export function setActiveUser(userId: string | null): void {
  const normalized = userId || null;
  if (activeUserId === normalized && loadedKey === storageKeyForUser(normalized)) return;
  activeUserId = normalized;
  loadedKey = null;
  cache = read();
  listeners.forEach((l) => l());
}

export function getActiveUserId(): string | null {
  return activeUserId;
}

/** True when guest storage holds non-demo learner progress that can be migrated on sign-in. */
export function hasGuestProgress(): boolean {
  if (typeof window === "undefined") return false;
  const guest = readKey(storageKeyForUser(null));
  const realEvidence = guest.evidence.filter((e) => !e.ref?.startsWith("demo-"));
  return (
    guest.completed.length > 0 ||
    realEvidence.length > 0 ||
    Object.keys(guest.labs).length > 0 ||
    Object.keys(guest.scenarios).length > 0 ||
    Object.keys(guest.capstone).length > 0
  );
}

/** Merge two State objects cleanly (union completed/saved/evidence, newest wins on records). */
export function mergeStates(local: State, incoming: State): State {
  const completed = Array.from(new Set([...incoming.completed, ...local.completed]));
  const completedAt: Record<string, string> = { ...incoming.completedAt };
  for (const [k, ts] of Object.entries(local.completedAt)) {
    if (!completedAt[k] || ts < completedAt[k]!) completedAt[k] = ts;
  }
  const saved = Array.from(new Set([...incoming.saved, ...local.saved]));

  // Deduplicate evidence by idempotencyKey or (type + ref + skillId)
  const evMap = new Map<string, Evidence>();
  const keyOf = (e: Evidence) => e.idempotencyKey || `${e.type}::${e.skillId}::${e.ref ?? e.at}`;
  for (const e of incoming.evidence) evMap.set(keyOf(e), e);
  for (const e of local.evidence) {
    const k = keyOf(e);
    const existing = evMap.get(k);
    if (!existing || e.at >= existing.at) evMap.set(k, e);
  }

  const mergeAttempts = (
    a: Record<string, ArtifactAttempt[]>,
    b: Record<string, ArtifactAttempt[]>,
  ): Record<string, ArtifactAttempt[]> => {
    const out: Record<string, ArtifactAttempt[]> = { ...a };
    for (const [id, list] of Object.entries(b)) {
      const merged = new Map<string, ArtifactAttempt>();
      for (const item of out[id] ?? []) merged.set(`${item.attemptNumber}:${item.at}`, item);
      for (const item of list) merged.set(`${item.attemptNumber}:${item.at}`, item);
      out[id] = Array.from(merged.values()).sort((x, y) => x.at.localeCompare(y.at));
    }
    return out;
  };

  const latestChangeImpact =
    local.capstoneChangeImpact && incoming.capstoneChangeImpact
      ? local.capstoneChangeImpact.at >= incoming.capstoneChangeImpact.at
        ? local.capstoneChangeImpact
        : incoming.capstoneChangeImpact
      : (local.capstoneChangeImpact ?? incoming.capstoneChangeImpact);

  const mergedRoleId = local.targetRoleId ?? incoming.targetRoleId;

  return {
    completed,
    completedAt,
    saved,
    evidence: Array.from(evMap.values()).sort((a, b) => a.at.localeCompare(b.at)),
    answers: { ...incoming.answers, ...local.answers },
    labs: { ...incoming.labs, ...local.labs },
    labAttempts: mergeAttempts(incoming.labAttempts, local.labAttempts),
    explains: { ...incoming.explains, ...local.explains },
    scenarios: { ...incoming.scenarios, ...local.scenarios },
    capstone: mergeAttempts(incoming.capstone, local.capstone),
    ...(latestChangeImpact ? { capstoneChangeImpact: latestChangeImpact } : {}),
    ...(mergedRoleId ? { targetRoleId: mergedRoleId } : {}),
  };
}

/** Hydrate the current signed-in user's store from a server snapshot without wiping newer local work. */
export function hydrateFromServerSnapshot(stateJson: string | null): void {
  if (!stateJson) return;
  try {
    const serverState = normalizeState(JSON.parse(stateJson));
    const current = read();
    write(mergeStates(current, serverState));
  } catch {
    /* ignore malformed snapshot */
  }
}

/** Merge non-demo guest progress into the signed-in user's scoped store once and clear guest progress. */
export function claimGuestProgressForUser(userId: string): boolean {
  if (typeof window === "undefined" || !userId) return false;
  const guestKey = storageKeyForUser(null);
  const guest = readKey(guestKey);
  const realEvidence = guest.evidence.filter((e) => !e.ref?.startsWith("demo-"));
  const hasReal =
    guest.completed.length > 0 ||
    realEvidence.length > 0 ||
    Object.keys(guest.labs).length > 0 ||
    Object.keys(guest.scenarios).length > 0 ||
    Object.keys(guest.capstone).length > 0;
  if (!hasReal) return false;

  const cleanedGuest: State = {
    ...guest,
    evidence: realEvidence,
  };
  const userKey = storageKeyForUser(userId);
  const existingUser = readKey(userKey);
  const merged = mergeStates(existingUser, cleanedGuest);
  try {
    window.localStorage.setItem(userKey, JSON.stringify(merged));
    window.localStorage.removeItem(guestKey);
  } catch {
    /* ignore */
  }
  if (activeUserId === userId) {
    cache = merged;
    loadedKey = userKey;
    listeners.forEach((l) => l());
  }
  return true;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === storageKeyForUser(activeUserId)) {
      loadedKey = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useProgress(): State {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

/** True once running in the browser, so UIs can avoid flashing empty states. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

export type ProgressKind = "lesson" | "lab" | "quiz" | "explain" | "article";
export interface ProgressSignal {
  kind: ProgressKind;
  ref: string;
  skillId?: string | undefined;
  occurredAt?: string | undefined;
  evidence?: Evidence | undefined;
}

/** Broadcast a finished activity; ProgressSync forwards it to the account when signed in. */
export function emitProgress(sig: ProgressSignal) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<ProgressSignal>("neet:progress", { detail: sig }));
}

export function lessonSkill(key: string): string | undefined {
  return allLessons().find((step) => step.key === key)?.lesson.skillIds[0];
}

export function readProgressSnapshot(): State {
  return read();
}

const toggle = (list: string[], v: string) =>
  list.includes(v) ? list.filter((x) => x !== v) : [...list, v];

/** Accepts what a browser can open. Anything else, such as `javascript:`, is left out. */
export const isWebAddress = (text: string) => /^https?:\/\/\S+$/i.test(text.trim());

/** Judges a piece of work by the learner's own levels, and keeps it as the next version. */
function judge(
  work: Work,
  rubric: RubricDefinition,
  earlier: ArtifactAttempt[],
  evidence: Pick<Evidence, "skillId" | "type" | "weight"> & { ref: string; key: string },
) {
  const at = new Date().toISOString();
  const note = work.note.trim().slice(0, 6000);
  const link = work.artifactUrl?.trim().slice(0, 500);
  const shared = {
    at,
    ...(link && isWebAddress(link) ? { artifactUrl: link } : {}),
    rubricId: rubric.id,
    rubricVersion: rubric.version,
    rubricScores: work.levels,
    // Learners judge themselves here, so this never counts as checked by somebody else.
    verificationTier: "self-assessed",
    evaluatorRole: "self",
    reviewState: "submitted",
  } as const;
  const result = evaluateRubric(rubric, work.levels);
  const attempt: ArtifactAttempt = {
    ...shared,
    ...result,
    attemptNumber: earlier.length + 1,
    note,
  };
  const { key, ...about } = evidence;
  const proof: Evidence = {
    ...shared,
    ...about,
    idempotencyKey: `${key}:v${attempt.attemptNumber}`,
    score: result.weightedScore,
    artifactNotes: note,
  };
  return { attempt, proof };
}

export const actions = {
  toggleComplete(key: string, skillId?: string) {
    const s = read();
    const done = !s.completed.includes(key);
    const now = new Date().toISOString();
    const nextCompletedAt = { ...s.completedAt };
    if (done) {
      nextCompletedAt[key] = now;
    } else {
      delete nextCompletedAt[key];
    }
    write({
      ...s,
      completed: toggle(s.completed, key),
      completedAt: nextCompletedAt,
    });
    if (done) {
      emitProgress({
        kind: "lesson",
        ref: key,
        // Dynamic lessons pass their mapped competency directly; static lessons fall back to the source catalogue.
        skillId: skillId ?? lessonSkill(key),
        occurredAt: now,
      });
    }
  },
  toggleSaved(key: string) {
    const s = read();
    write({ ...s, saved: toggle(s.saved, key) });
  },
  answerPause(id: string, skillId: string, choice: number, correct: boolean, confidence: number) {
    const s = read();
    if (s.answers[id]) return;
    const now = new Date().toISOString();
    const ev: Evidence = {
      idempotencyKey: `quiz:${id}`,
      skillId,
      type: "quiz",
      score: correct ? 1 : 0,
      weight: 1,
      at: now,
      confidence,
      ref: id,
      verificationTier: "automated-check",
      evaluatorRole: "automated",
      reviewState: "accepted",
    };
    write({
      ...s,
      answers: { ...s.answers, [id]: { choice, confidence, at: now } },
      evidence: [...s.evidence, ev],
    });
    emitProgress({ kind: "quiz", ref: id, skillId, occurredAt: now, evidence: ev });
  },
  explainBack(lessonKeyStr: string, skillId: string, text: string, rating: number) {
    const s = read();
    const now = new Date().toISOString();
    const prior = s.evidence.filter((e) => e.ref !== `explain:${lessonKeyStr}`);
    const revisions = (s.explains[lessonKeyStr]?.revisions ?? 0) + 1;
    const ev: Evidence = {
      idempotencyKey: `explain:${lessonKeyStr}:v${revisions}`,
      skillId,
      type: "explain",
      score: rating / 3,
      weight: 1.5,
      at: now,
      ref: `explain:${lessonKeyStr}`,
      verificationTier: "self-assessed",
      evaluatorRole: "self",
      reviewState: "submitted",
      artifactNotes: text.slice(0, 4000),
    };
    write({
      ...s,
      evidence: [...prior, ev],
      explains: {
        ...s.explains,
        [lessonKeyStr]: { text, rating, at: now, revisions },
      },
    });
    emitProgress({ kind: "explain", ref: lessonKeyStr, skillId, occurredAt: now, evidence: ev });
  },
  submitLab(lab: Lab & { rubric: RubricDefinition }, work: Work) {
    const s = read();
    const earlier = s.labAttempts[lab.id] ?? [];
    const { attempt, proof } = judge(work, lab.rubric, earlier, {
      key: `lab:${lab.id}`,
      ref: lab.id,
      skillId: lab.skillId,
      type: lab.evidenceType,
      weight: { artifact: 3, lab: 2.5, variant: 2 }[lab.evidenceType],
    });
    const { at, note, artifactUrl, weightedScore } = attempt;
    const rating = weightedScore >= 0.8 ? 3 : weightedScore >= 0.55 ? 2 : 1;
    write({
      ...s,
      evidence: [...s.evidence.filter((e) => e.ref !== lab.id), proof],
      labs: {
        ...s.labs,
        [lab.id]: { note, rating, at, ...(artifactUrl ? { artifactUrl } : {}) },
      },
      labAttempts: { ...s.labAttempts, [lab.id]: [...earlier, attempt] },
    });
    emitProgress({
      kind: "lab",
      ref: lab.id,
      skillId: lab.skillId,
      occurredAt: at,
      evidence: proof,
    });
  },
  /** Records a decision, scored by the option that was chosen. */
  answerScenario(scenario: ScenarioChallenge, optionId: string, note: string) {
    const option = scenario.options.find((o) => o.id === optionId);
    if (!option) return;
    const s = read();
    const at = new Date().toISOString();
    const invalidationNote = note.trim();
    const ref = `scenario:${scenario.id}`;
    const proof: Evidence = {
      idempotencyKey: `${ref}:${optionId}`,
      skillId: scenario.skillId,
      type: "variant",
      score: option.score,
      weight: 2.25,
      at,
      ref,
      verificationTier: "automated-check",
      evaluatorRole: "automated",
      reviewState: "accepted",
      artifactNotes: `${option.label}\n${invalidationNote}`.trim().slice(0, 4000),
    };
    write({
      ...s,
      evidence: [...s.evidence.filter((e) => e.ref !== ref), proof],
      scenarios: {
        ...s.scenarios,
        [scenario.id]: { optionId, score: option.score, invalidationNote, at },
      },
    });
    emitProgress({
      kind: "lab",
      ref,
      skillId: scenario.skillId,
      occurredAt: at,
      evidence: proof,
    });
  },
  submitMilestone(milestone: CapstoneMilestone, work: Work) {
    const s = read();
    const ref = `capstone:${milestone.id}`;
    const skillId = milestone.skillIds[0] ?? "sd-requirements";
    const earlier = s.capstone[milestone.id] ?? [];
    const { attempt, proof } = judge(work, milestone.rubric, earlier, {
      key: ref,
      ref,
      skillId,
      type: "artifact",
      weight: 3,
    });
    write({
      ...s,
      evidence: [...s.evidence.filter((e) => e.ref !== ref), proof],
      capstone: { ...s.capstone, [milestone.id]: [...earlier, attempt] },
    });
    emitProgress({ kind: "lab", ref, skillId, occurredAt: attempt.at, evidence: proof });
  },
  answerChange(challenge: CapstoneChangeImpact, response: string) {
    const at = new Date().toISOString();
    write({
      ...read(),
      capstoneChangeImpact: { response: response.trim().slice(0, 6000), at },
    });
    emitProgress({
      kind: "lab",
      ref: `capstone:${challenge.id}`,
      skillId: "sd-trade-studies",
      occurredAt: at,
    });
  },
  setTargetRole(roleId: string | undefined) {
    const s = read();
    const next: State = { ...s };
    if (roleId) {
      next.targetRoleId = roleId;
    } else {
      delete next.targetRoleId;
    }
    write(next);
  },
  reset() {
    write(EMPTY);
  },
};
