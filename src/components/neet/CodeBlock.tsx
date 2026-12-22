import { useState, type ReactNode } from "react";
import { highlightPython, type Token } from "@/lib/neet/highlight";
import type { Block } from "@/lib/neet/types";
import Inline from "./Inline";

const LOOK: Record<NonNullable<Token["kind"]>, string> = {
  comment: "text-muted",
  string: "text-sky",
  keyword: "text-coral",
  value: "text-sky",
  call: "font-bold text-lilac",
};

function Frame({
  title,
  note,
  children,
}: {
  title?: ReactNode;
  note?: ReactNode;
  children: ReactNode;
}) {
  return (
    <figure className="border border-line bg-code">
      {(title || note) && (
        <figcaption className="flex min-h-10 items-center justify-between gap-4 border-b border-line px-4 py-1.5 text-sm text-muted">
          <span>{title}</span>
          {note}
        </figcaption>
      )}
      <pre
        tabIndex={0}
        className="overflow-x-auto px-4 py-3.5 text-[0.875rem] leading-[1.55] text-white"
      >
        {children}
      </pre>
    </figure>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
      className="shrink-0 py-1 text-text underline decoration-line underline-offset-4 hover:text-white"
    >
      <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}

export function Program({ block }: { block: Extract<Block, { t: "code" }> }) {
  const { file, label, text } = block;
  if (!file) {
    return (
      <Frame title={label}>
        <code>{text}</code>
      </Frame>
    );
  }
  return (
    <Frame
      title={<code className="text-text">{file}</code>}
      note={<CopyButton text={`${text}\n`} />}
    >
      <code>
        {highlightPython(text).map((token, i) =>
          token.kind ? (
            <span key={i} className={LOOK[token.kind]}>
              {token.text}
            </span>
          ) : (
            token.text
          ),
        )}
      </code>
    </Frame>
  );
}

/** A command and what it prints. */
export function Run({ block }: { block: Extract<Block, { t: "run" }> }) {
  const { cmd, out, server, varies } = block;
  const [shown, setShown] = useState(false);
  return (
    <Frame
      title={
        server ? (
          <Inline text={`In a second terminal, while \`${server}\` keeps running`} />
        ) : (
          varies && "Your numbers will differ a little"
        )
      }
      note={server && varies ? <span>Your numbers will differ a little</span> : undefined}
    >
      <code>
        <span className="select-none text-muted">$ </span>
        <span className="font-bold">{cmd}</span>
        {shown ? (
          <>
            {"\n"}
            <samp className="font-mono text-text">{out}</samp>
            {"\n"}
            <button
              type="button"
              onClick={() => setShown(false)}
              className="mt-2 font-sans text-xs text-muted underline underline-offset-4 hover:text-white"
            >
              Hide output
            </button>
          </>
        ) : (
          <span className="mt-2 block font-sans">
            <button
              type="button"
              onClick={() => setShown(true)}
              className="text-sm text-accent underline decoration-accent-dim underline-offset-4 hover:text-white"
            >
              Predict the output, then show it
            </button>
          </span>
        )}
      </code>
    </Frame>
  );
}

/** An edit to a program from earlier in the lesson. */
export function Change({ block }: { block: Extract<Block, { t: "change" }> }) {
  const lines = [
    ...block.from.split("\n").map((text) => ({ mark: "-", text, look: "text-coral" })),
    ...block.to.split("\n").map((text) => ({ mark: "+", text, look: "text-accent" })),
  ];
  return (
    <Frame title={<Inline text={`Change in \`${block.file}\`: take out −, put in +`} />}>
      <code>
        {lines.map(({ mark, text, look }, i) => (
          <span key={i} className={`block ${look}`}>
            <span className="select-none">{mark} </span>
            {text}
          </span>
        ))}
      </code>
    </Frame>
  );
}
