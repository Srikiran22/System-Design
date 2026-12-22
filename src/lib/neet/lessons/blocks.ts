import type {
  Block,
  ContentSource,
  DiagramEdge,
  DiagramKind,
  DiagramNode,
  ListItem,
} from "../types";

/** Short names for writing lessons. Each returns one block of the lesson page. */

export const h2 = (text: string): Block => ({ t: "h2", text });
export const p = (text: string): Block => ({ t: "p", text });
export const ul = (...items: ListItem[]): Block => ({ t: "ul", items });
export const ol = (...items: ListItem[]): Block => ({ t: "ul", ordered: true, items });
export const note = (title: string, text: string, tone: "note" | "warn" = "note"): Block => ({
  t: "callout",
  title,
  text,
  tone,
});

/** A whole program, saved as `file` for the commands that follow. */
export const program = (file: string, text: string): Block => ({
  t: "code",
  file,
  text: text.trim(),
});

/** Text to read rather than run, such as a table definition or an API reply. */
export const sample = (label: string, text: string): Block => ({
  t: "code",
  label,
  text: text.trim(),
});

export const change = (file: string, from: string, to: string): Block => ({
  t: "change",
  file,
  from,
  to,
});

export const run = (
  cmd: string,
  out: string,
  options: { server?: string; varies?: boolean } = {},
): Block => ({ t: "run", cmd, out: out.replace(/^\n|\s+$/g, ""), ...options });

export const table = (head: string[], rows: string[][], caption?: string): Block => ({
  t: "table",
  head,
  rows,
  ...(caption ? { caption } : {}),
});

export const links = (...items: [title: string, url: string][]): Block => ({
  t: "links",
  items: items.map(([title, url]) => ({ title, url })),
});

export const yourTurn = (text: string, answer: string): Block => ({ t: "try", text, answer });

export const pause = (question: {
  id: string;
  skillId: string;
  q: string;
  options: string[];
  answer: number;
  why: string;
}): Block => ({ t: "pause", ...question });

export const diagram = (drawing: {
  title: string;
  alt: string;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  groups?: { label: string; ids: string[] }[];
}): Block => ({ t: "diagram", ...drawing });

/** One part of a diagram. `many` draws a stack: several machines doing the same job. */
export const box = (
  id: string,
  label: string,
  kind: DiagramKind,
  at: [column: number, row: number],
  many?: "many",
): DiagramNode => ({ id, label, kind, at, ...(many ? { many: true } : {}) });

/** "web → write" joins two parts. "⇢" makes the line dashed, and ": words" writes on it. */
export const lines = (...arrows: string[]): DiagramEdge[] =>
  arrows.map((arrow) => {
    const [, from = "", mark, to = "", label] = /^(\w+) (→|⇢) (\w+)(?:: (.+))?$/.exec(arrow) ?? [];
    if (!from) throw new Error(`Cannot read the arrow "${arrow}"`);
    return { from, to, ...(label ? { label } : {}), ...(mark === "⇢" ? { dashed: true } : {}) };
  });

/** Credit for a lesson adapted from the System Design Primer. `where` is the part it came from. */
export const primer = (where: string, changes: string): ContentSource => ({
  title: "The System Design Primer",
  author: "Donne Martin",
  url: `https://github.com/donnemartin/system-design-primer${where}`,
  license: "CC BY 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
  changes,
});
