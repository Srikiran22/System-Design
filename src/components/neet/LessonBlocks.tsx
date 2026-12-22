import type { Block, ListItem } from "@/lib/neet/types";
import { Change, Program, Run } from "./CodeBlock";
import Drawing from "./Drawing";
import Inline, { TextLink } from "./Inline";
import PauseAndThink from "./PauseAndThink";
import Plot from "./Plot";

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

/** Lines of text stay short enough to read; programs and drawings may use the whole column. */
const TEXT = "max-w-[43rem]";

export function List({ items, ordered }: { items: ListItem[]; ordered?: boolean | undefined }) {
  const Tag = ordered ? "ol" : "ul";
  return (
    <Tag
      className={`space-y-2 pl-6 ${ordered ? "list-decimal marker:text-muted" : "list-[square] marker:text-muted"}`}
    >
      {items.map((item, i) => (
        <li key={i} className="pl-1">
          {typeof item === "string" ? (
            <Inline text={item} />
          ) : (
            <>
              <Inline text={item.text} />
              <div className="mt-2">
                <List items={item.items} />
              </div>
            </>
          )}
        </li>
      ))}
    </Tag>
  );
}

function Table({ block }: { block: Extract<Block, { t: "table" }> }) {
  return (
    <figure>
      <div className="overflow-x-auto" tabIndex={0} role="group" aria-label="Table">
        <table className="w-full min-w-[32rem] border-collapse border border-line text-left text-base">
          <thead className="bg-surface-1">
            <tr>
              {block.head.map((cell, i) => (
                <th key={i} scope="col" className="border border-line px-3 py-2 text-white">
                  <Inline text={cell} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, i) => (
              <tr key={i}>
                {row.map((cell, j) => (
                  <td key={j} className="border border-line px-3 py-2 align-top">
                    <Inline text={cell} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {block.caption && (
        <figcaption className="mt-2 text-sm text-muted">
          <Inline text={block.caption} />
        </figcaption>
      )}
    </figure>
  );
}

function BlockView({ block }: { block: Block }) {
  switch (block.t) {
    case "h2":
      return (
        <h2 id={slugify(block.text)} className="ruled mt-12 text-[1.625rem] leading-tight">
          <Inline text={block.text} />
        </h2>
      );
    case "p":
      return (
        <p className={TEXT}>
          <Inline text={block.text} />
        </p>
      );
    case "ul":
      return (
        <div className={TEXT}>
          <List items={block.items} ordered={block.ordered} />
        </div>
      );
    case "callout":
      return (
        <aside
          className={`${TEXT} border bg-surface-1 px-5 py-4 ${block.tone === "warn" ? "border-warn" : "border-line"}`}
        >
          <p className={`font-bold ${block.tone === "warn" ? "text-warn" : "text-white"}`}>
            {block.title}
          </p>
          <p className="mt-1">
            <Inline text={block.text} />
          </p>
        </aside>
      );
    case "code":
      return <Program block={block} />;
    case "change":
      return <Change block={block} />;
    case "run":
      return <Run block={block} />;
    case "plot":
      return <Plot block={block} />;
    case "table":
      return <Table block={block} />;
    case "diagram":
      return <Drawing block={block} />;
    case "links":
      return (
        <div className={TEXT}>
          {block.title && <p className="mb-2 font-bold text-white">{block.title}</p>}
          <ul className="list-[square] space-y-2 pl-6 marker:text-muted">
            {block.items.map((item) => (
              <li key={item.url} className="pl-1">
                <TextLink href={item.url}>{item.title}</TextLink>{" "}
                <span className="text-sm text-muted">
                  {new URL(item.url).hostname.replace(/^www\./, "")}
                </span>
              </li>
            ))}
          </ul>
        </div>
      );
    case "try":
      return (
        <section className={`${TEXT} border border-line bg-surface-1 px-5 py-4`}>
          <h3 className="text-lg">Your turn</h3>
          <p className="mt-1">
            <Inline text={block.text} />
          </p>
          <details className="mt-3">
            <summary className="cursor-pointer text-accent hover:text-white">
              Show the answer
            </summary>
            <p className="mt-2">
              <Inline text={block.answer} />
            </p>
          </details>
        </section>
      );
    case "flow":
      return (
        <figure className={TEXT}>
          <ol className="flex flex-wrap items-center gap-2">
            {block.steps.map((step, i) => (
              <li key={i} className="flex items-center gap-2">
                <span className="border border-line bg-code px-3 py-1.5">{step}</span>
                {(i < block.steps.length - 1 || block.loop) && (
                  <span aria-hidden className="text-muted">
                    {i < block.steps.length - 1 ? "→" : "↺"}
                  </span>
                )}
              </li>
            ))}
          </ol>
          {block.caption && (
            <figcaption className="mt-2 text-sm text-muted">{block.caption}</figcaption>
          )}
        </figure>
      );
    case "pause":
      return <PauseAndThink block={block} />;
  }
}

export default function LessonBlocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="max-w-[56rem] space-y-5">
      {blocks.map((block, i) => (
        <BlockView key={i} block={block} />
      ))}
    </div>
  );
}
