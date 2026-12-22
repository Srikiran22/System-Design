import type { Block, DiagramEdge, DiagramNode } from "./types";

/** Works out where the parts of a diagram go. The component only draws what this returns. */

export type DiagramBlock = Extract<Block, { t: "diagram" }>;

interface Point {
  x: number;
  y: number;
}

export interface Box extends Point {
  width: number;
  height: number;
}

export interface PlacedNode extends Box {
  node: DiagramNode;
  lines: string[];
}

export interface PlacedEdge {
  edge: DiagramEdge;
  path: string;
  /** Points along the line, for checking that it stays clear of other boxes. */
  points: Point[];
  label?: Box & { text: string };
}

export interface DiagramLayout {
  width: number;
  height: number;
  nodes: PlacedNode[];
  edges: PlacedEdge[];
  groups: (Box & { label: string })[];
}

/** A drawing runs from left to right. On a phone it stands upright, with narrower boxes. */
const WIDE = { box: { width: 136, height: 48 }, column: 200, row: 84, letters: 17 };
const UPRIGHT = { box: { width: 100, height: 48 }, column: 120, row: 84, letters: 12 };
const MARGIN = 14;
const GROUP_PADDING = 12;
/** The drawn stack behind a box that stands for several machines. */
export const STACK_OFFSET = 4;
const LETTER_WIDTH = 6.1;

/** Breaks a label into lines of at most so many letters. */
function wrapLabel(label: string, letters: number): string[] {
  const lines: string[] = [];
  for (const word of label.split(" ")) {
    const last = lines.at(-1);
    if (last !== undefined && `${last} ${word}`.length <= letters) {
      lines[lines.length - 1] = `${last} ${word}`;
    } else {
      lines.push(word);
    }
  }
  return lines;
}

const middle = (box: Box): Point => ({ x: box.x + box.width / 2, y: box.y + box.height / 2 });

const pointOnCurve = ([a, b, c, d]: [Point, Point, Point, Point], t: number): Point => {
  const s = 1 - t;
  const along = (axis: "x" | "y") =>
    s ** 3 * a[axis] + 3 * s * s * t * b[axis] + 3 * s * t * t * c[axis] + t ** 3 * d[axis];
  return { x: along("x"), y: along("y") };
};

const turn = ({ x, y }: Point): Point => ({ x: y, y: x });
const turnBox = (box: Box): Box => ({ ...turn(box), width: box.height, height: box.width });

/** Boxes in one column are joined top to bottom, all others side to side. Upright, it is the reverse. */
function curveBetween(from: Box, to: Box, upright: boolean): [Point, Point, Point, Point] {
  if (upright) {
    const [start, one, two, end] = curveBetween(turnBox(from), turnBox(to), false);
    return [turn(start), turn(one), turn(two), turn(end)];
  }
  const a = middle(from);
  const b = middle(to);
  if (Math.abs(a.x - b.x) < from.width / 2) {
    const down = b.y > a.y ? 1 : -1;
    const start = { x: a.x, y: a.y + (down * from.height) / 2 };
    const end = { x: b.x, y: b.y - (down * to.height) / 2 };
    const half = (start.y + end.y) / 2;
    return [start, { x: start.x, y: half }, { x: end.x, y: half }, end];
  }
  const right = b.x > a.x ? 1 : -1;
  const start = { x: a.x + (right * from.width) / 2, y: a.y };
  const end = { x: b.x - (right * to.width) / 2, y: b.y };
  const half = (start.x + end.x) / 2;
  return [start, { x: half, y: start.y }, { x: half, y: end.y }, end];
}

export function layOutDiagram(
  { nodes, edges, groups = [] }: DiagramBlock,
  upright = false,
): DiagramLayout {
  const frame = upright ? UPRIGHT : WIDE;
  const inset = MARGIN + (groups.length > 0 ? GROUP_PADDING + 8 : 0);
  const placed = nodes.map((node): PlacedNode => {
    const [column = 0, row = 0] = upright ? [...node.at].reverse() : node.at;
    return {
      node,
      lines: wrapLabel(node.label, frame.letters),
      x: inset + column * frame.column,
      y: inset + row * frame.row,
      ...frame.box,
    };
  });
  const byId = new Map(placed.map((box) => [box.node.id, box]));
  const find = (id: string): PlacedNode => {
    const box = byId.get(id);
    if (!box) throw new Error(`No box "${id}" in this diagram`);
    return box;
  };

  const placedEdges = edges.map((edge): PlacedEdge => {
    const curve = curveBetween(find(edge.from), find(edge.to), upright);
    const [start, one, two, end] = curve;
    const path = `M${start.x},${start.y} C${one.x},${one.y} ${two.x},${two.y} ${end.x},${end.y}`;
    const points = Array.from({ length: 41 }, (_, i) => pointOnCurve(curve, i / 40));
    if (!edge.label) return { edge, path, points };
    const centre = pointOnCurve(curve, 0.5);
    const width = edge.label.length * LETTER_WIDTH + 8;
    const level = Math.abs(start.y - end.y) < 1;
    return {
      edge,
      path,
      points,
      label: {
        text: edge.label,
        x: centre.x - width / 2,
        // On a level line the words sit just above it, elsewhere they interrupt it.
        y: level ? centre.y - 18 : centre.y - 8,
        width,
        height: 16,
      },
    };
  });

  const placedGroups = groups.map(({ label, ids }) => {
    const members = ids.map(find);
    const left = Math.min(...members.map((box) => box.x)) - GROUP_PADDING;
    const top = Math.min(...members.map((box) => box.y)) - GROUP_PADDING - 8;
    const right = Math.max(...members.map((box) => box.x + box.width)) + GROUP_PADDING + 6;
    const bottom = Math.max(...members.map((box) => box.y + box.height)) + GROUP_PADDING + 6;
    return { label, x: left, y: top, width: right - left, height: bottom - top };
  });

  return {
    width: Math.max(...placed.map((box) => box.x + box.width)) + inset + 2 * STACK_OFFSET,
    height: Math.max(...placed.map((box) => box.y + box.height)) + inset + 2 * STACK_OFFSET,
    nodes: placed,
    edges: placedEdges,
    groups: placedGroups,
  };
}

const overlaps = (a: Box, b: Box) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

/** Lists everything in a drawing that would be hard to read. */
export function diagramFaults(block: DiagramBlock, upright = false): string[] {
  const { nodes, edges } = layOutDiagram(block, upright);
  const { letters } = upright ? UPRIGHT : WIDE;
  const faults: string[] = [];

  nodes.forEach((box, i) => {
    if (box.lines.length > 2) faults.push(`"${box.node.label}" does not fit into its box`);
    if (box.lines.some((line) => line.length > letters + 1)) {
      faults.push(`"${box.node.label}" is wider than its box`);
    }
    for (const other of nodes.slice(i + 1)) {
      if (overlaps(box, other)) faults.push(`"${box.node.id}" covers "${other.node.id}"`);
    }
  });

  const labels = edges.flatMap(({ label }) => (label ? [label] : []));
  for (const { edge, points } of edges) {
    for (const box of nodes) {
      if (box.node.id === edge.from || box.node.id === edge.to) continue;
      const near = { x: box.x - 4, y: box.y - 4, width: box.width + 8, height: box.height + 8 };
      if (points.some((point) => overlaps({ ...point, width: 0.1, height: 0.1 }, near))) {
        faults.push(`the line ${edge.from} → ${edge.to} runs through "${box.node.id}"`);
      }
    }
  }
  labels.forEach((label, i) => {
    for (const box of nodes) {
      if (overlaps(label, box)) faults.push(`the words "${label.text}" cover "${box.node.id}"`);
    }
    for (const other of labels.slice(i + 1)) {
      if (overlaps(label, other)) faults.push(`"${label.text}" and "${other.text}" overlap`);
    }
  });
  return faults;
}

/** Whether a drawing can stand upright on a phone and still be read. */
export const fitsUpright = (block: DiagramBlock) =>
  !block.groups?.length &&
  block.nodes.every(({ at: [, row] }) => row <= 2) &&
  diagramFaults(block, true).length === 0;
