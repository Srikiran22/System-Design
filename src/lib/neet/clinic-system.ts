import { layOutDiagram, type DiagramBlock } from "./diagram";
import { box, lines } from "./lessons/blocks";

/**
 * The clinic's booking service as it grows through the course. Every part and line is marked with
 * the phase that adds it. A line with `until` goes when that phase begins.
 */

const PARTS = [
  { since: 2, ...box("phones", "Phones", "client", [0, 1], "many") },
  { since: 4, ...box("cdn", "Copies of files nearby", "cache", [1, 0]) },
  { since: 4, ...box("balancer", "Load balancer", "network", [1, 1]) },
  { since: 5, ...box("standby", "Spare balancer", "network", [1, 2]) },
  { since: 2, ...box("server", "Booking service", "service", [2, 1]) },
  { since: 4, ...box("cache", "Cache", "cache", [3, 0]) },
  { since: 3, ...box("db", "Database", "store", [3, 1]) },
  { since: 5, ...box("db2", "Second database", "store", [4, 1]) },
  { since: 6, ...box("db3", "Third database", "store", [4, 0]) },
  { since: 4, ...box("queue", "Queue", "queue", [2, 2]) },
  { since: 4, ...box("workers", "Workers", "service", [3, 2], "many") },
  { since: 4, ...box("text", "Text company", "network", [4, 2]) },
];

const LINES: { since: number; until?: number; arrows: string[] }[] = [
  { since: 2, until: 4, arrows: ["phones → server"] },
  { since: 3, arrows: ["server → db"] },
  {
    since: 4,
    arrows: [
      "phones → cdn",
      "phones → balancer",
      "balancer → server",
      "server → cache",
      "server → queue",
      "queue → workers",
      "workers → text",
    ],
  },
  { since: 5, arrows: ["phones ⇢ standby", "standby ⇢ server", "db ⇢ db2"] },
  { since: 6, arrows: ["db ⇢ db3", "db3 ⇢ db2"] },
];

/** What each phase adds, in one sentence. The keys are phase numbers. */
export const SYSTEM_STEPS: Record<number, string> = {
  2: "One program answers the patients’ phones. It forgets every booking when it stops.",
  3: "The bookings move into a database that never gives one slot to two people.",
  4: "Copies close to the patients, several servers behind one address, and a queue for work that can wait.",
  5: "A spare for each part that everything depends on, and rules for the day a part goes silent.",
  6: "Three databases vote on every booking, so the answer stays right when one of them is cut off.",
};

/** The parts and lines there are at the end of a phase. */
export function systemAfter(phase: number): DiagramBlock {
  const nodes = PARTS.filter((part) => part.since <= phase);
  const current = LINES.filter(({ since, until = Infinity }) => since <= phase && phase < until);
  return {
    t: "diagram",
    title: "The booking service",
    alt: `The booking service after phase ${phase}: ${nodes.map((part) => part.label).join(", ")}.`,
    nodes,
    edges: current.flatMap(({ arrows }) => lines(...arrows)),
  };
}

/** The phase that first shows a part or a line. */
const firstPhase = (id: string) => PARTS.find((part) => part.id === id)!.since;
const firstPhaseOfLine = (from: string, to: string) =>
  LINES.find(({ arrows }) => arrows.some((a) => a.startsWith(`${from} `) && a.endsWith(` ${to}`)))!
    .since;

/**
 * Places the system on a sheet that has room for all of it, so nothing moves from phase to phase.
 * Until phase 4 the phones have a direct line that crosses the later place of the balancer.
 */
export function placeSystem(phase: number, upright: boolean) {
  const { alt, edges } = systemAfter(phase);
  const sheet = layOutDiagram({ ...systemAfter(6), edges }, upright);
  return {
    ...sheet,
    alt,
    nodes: sheet.nodes
      .map((placed) => ({ placed, since: firstPhase(placed.node.id) }))
      .filter(({ placed }) => phase >= 4 || placed.node.id !== "balancer"),
    edges: sheet.edges.map((placed) => ({
      placed,
      since: firstPhaseOfLine(placed.edge.from, placed.edge.to),
    })),
  };
}
