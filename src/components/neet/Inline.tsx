import { Fragment, type ReactNode } from "react";
import Link from "./AppLink";

const MARKS = /`([^`]+)`|\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;

/** A link inside running text. Pages of this site open in place, others in a new tab. */
export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  const look = "text-accent underline decoration-accent-dim underline-offset-4 hover:text-white";
  return href.startsWith("/") ? (
    <Link href={href} className={look}>
      {children}
    </Link>
  ) : (
    <a href={href} target="_blank" rel="noreferrer" className={look}>
      {children}
    </a>
  );
}

/** Draws the few marks that lesson texts use: **bold**, `code` and [words](address). */
export default function Inline({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  let end = 0;
  for (const match of text.matchAll(MARKS)) {
    const [whole, code, bold, words, href] = match;
    parts.push(text.slice(end, match.index));
    end = match.index + whole.length;
    if (code) {
      parts.push(
        <code className="border border-line bg-code px-1 py-px text-[0.85em] text-text">
          {code}
        </code>,
      );
    } else if (bold) {
      parts.push(
        <strong className="text-white">
          <Inline text={bold} />
        </strong>,
      );
    } else if (words && href) {
      parts.push(
        <TextLink href={href}>
          <Inline text={words} />
        </TextLink>,
      );
    }
  }
  parts.push(text.slice(end));
  return parts.map((part, i) => <Fragment key={i}>{part}</Fragment>);
}
