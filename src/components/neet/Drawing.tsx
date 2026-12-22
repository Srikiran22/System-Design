import { useId, type ReactNode } from "react";
import {
  STACK_OFFSET,
  fitsUpright,
  layOutDiagram,
  type DiagramBlock,
  type DiagramLayout,
  type PlacedEdge,
  type PlacedNode,
} from "@/lib/neet/diagram";
import type { DiagramKind } from "@/lib/neet/types";

const COLOUR: Record<DiagramKind, string> = {
  client: "stroke-text",
  network: "stroke-lilac",
  service: "stroke-sky",
  cache: "stroke-warn",
  queue: "stroke-coral",
  store: "stroke-accent",
};

function Outline({ box, className }: { box: PlacedNode; className: string }) {
  const { x, y, width, height, node } = box;
  if (node.kind === "store") {
    const lid = `a${width / 2},5 0 0`;
    return (
      <path
        className={className}
        d={`M${x},${y + 5} ${lid} 1 ${width},0 v${height - 10} ${lid} 1 ${-width},0 z M${x},${y + 5} ${lid} 0 ${width},0`}
      />
    );
  }
  return (
    <>
      <rect
        className={className}
        x={x}
        y={y}
        width={width}
        height={height}
        rx={node.kind === "client" ? height / 2 : 2}
      />
      {node.kind === "queue" && (
        <path
          className={className}
          d={[6, 12, 18].map((gap) => `M${x + width - gap},${y + 6} v${height - 12}`).join(" ")}
        />
      )}
    </>
  );
}

/** One part of a system. Its shape says what it is: rounded for people, a drum for storage. */
export function Part({ box, stroke, text }: { box: PlacedNode; stroke?: string; text?: string }) {
  const look = `fill-code ${stroke ?? COLOUR[box.node.kind]}`;
  const middle = box.y + box.height / 2 + (box.node.kind === "store" ? 4 : 0);
  return (
    <g strokeWidth={1.5}>
      {box.node.many && (
        <Outline
          className={look}
          box={{ ...box, x: box.x + STACK_OFFSET, y: box.y + STACK_OFFSET }}
        />
      )}
      <Outline className={look} box={box} />
      <text
        className={text ?? "fill-white"}
        textAnchor="middle"
        fontSize={14}
        stroke="none"
        x={box.x + (box.width - (box.node.kind === "queue" ? 18 : 0)) / 2}
      >
        {box.lines.map((line, i) => (
          <tspan
            key={line}
            x={box.x + (box.width - (box.node.kind === "queue" ? 18 : 0)) / 2}
            y={middle + 5 + (i - (box.lines.length - 1) / 2) * 16}
          >
            {line}
          </tspan>
        ))}
      </text>
    </g>
  );
}

export function Arrow({
  placed,
  marker,
  isNew = false,
}: {
  placed: PlacedEdge;
  marker: string;
  isNew?: boolean;
}) {
  const { edge, path, label } = placed;
  return (
    <g>
      <path
        d={path}
        className={`fill-none ${isNew ? "stroke-accent" : "stroke-muted"}`}
        strokeWidth={1.5}
        markerEnd={`url(#${marker}${isNew ? "-new" : ""})`}
        {...(edge.dashed ? { strokeDasharray: "5 4" } : {})}
      />
      {label && (
        <>
          <rect {...boxOf(label)} className="fill-bg" />
          <text
            x={label.x + label.width / 2}
            y={label.y + 12}
            textAnchor="middle"
            fontSize={12}
            className="fill-muted"
          >
            {label.text}
          </text>
        </>
      )}
    </g>
  );
}

const boxOf = ({
  x,
  y,
  width,
  height,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
}) => ({
  x,
  y,
  width,
  height,
});

/** The sheet a drawing lies on. It shrinks a little on small screens and then scrolls sideways. */
export function Sheet({
  layout,
  alt,
  marker,
  children,
}: {
  layout: Pick<DiagramLayout, "width" | "height">;
  alt: string;
  marker: string;
  children: ReactNode;
}) {
  const { width, height } = layout;
  return (
    <div className="overflow-x-auto" tabIndex={0} role="group" aria-label="Drawing">
      <svg
        role="img"
        aria-label={alt}
        viewBox={`0 0 ${width} ${height}`}
        className="block w-full"
        style={{ minWidth: width * 0.8, maxWidth: width }}
      >
        <defs>
          {[
            { id: marker, look: "fill-muted" },
            { id: `${marker}-new`, look: "fill-accent" },
          ].map(({ id, look }) => (
            <marker
              key={id}
              id={id}
              viewBox="0 0 8 8"
              refX={7}
              refY={4}
              markerWidth={7}
              markerHeight={7}
              orient="auto-start-reverse"
            >
              <path d="M0,0 L8,4 L0,8 z" className={look} />
            </marker>
          ))}
        </defs>
        {children}
      </svg>
    </div>
  );
}

/** Shows the upright drawing on a phone and the wide one everywhere else. */
export function BothWays({ upright, wide }: { upright: ReactNode; wide: ReactNode }) {
  return (
    <>
      <div className="sm:hidden">{upright}</div>
      <div className="hidden sm:block">{wide}</div>
    </>
  );
}

function Sketch({ block, upright = false }: { block: DiagramBlock; upright?: boolean }) {
  const marker = useId();
  const layout = layOutDiagram(block, upright);
  return (
    <Sheet layout={layout} alt={block.alt} marker={marker}>
      {layout.groups.map((group) => (
        <g key={group.label}>
          <rect {...boxOf(group)} rx={2} className="fill-surface-2 stroke-line" />
          <text x={group.x + 8} y={group.y + 14} fontSize={12} className="fill-muted">
            {group.label}
          </text>
        </g>
      ))}
      {layout.edges.map((placed, i) => (
        <Arrow key={i} placed={placed} marker={marker} />
      ))}
      {layout.nodes.map((box) => (
        <Part key={box.node.id} box={box} />
      ))}
    </Sheet>
  );
}

export default function Drawing({ block }: { block: DiagramBlock }) {
  const wide = <Sketch block={block} />;
  return (
    <figure>
      {fitsUpright(block) ? (
        <BothWays upright={<Sketch block={block} upright />} wide={wide} />
      ) : (
        wide
      )}
      <figcaption className="mt-2 text-sm text-muted">{block.title}</figcaption>
    </figure>
  );
}
