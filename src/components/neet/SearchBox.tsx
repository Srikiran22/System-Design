import { useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useCourse } from "@/hooks/use-course";
import { lessonHref, stepsIn } from "@/lib/neet/content";
import { onOpenSearch, search, type SearchItem } from "@/lib/neet/search";

const PAGES: SearchItem[] = [
  { title: "Practice", place: "Page", href: "/labs", text: "labs exercises decisions" },
  { title: "Library", place: "Page", href: "/library", text: "articles volumes reference" },
  { title: "My progress", place: "Page", href: "/me", text: "saved skills dashboard account" },
];

/** Search over the whole site. Ctrl K or the button in the sidebar opens it. */
export default function SearchBox() {
  const navigate = useNavigate();
  const phases = useCourse();
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const items = useMemo<SearchItem[]>(
    () => [
      ...phases.map((phase, number) => ({
        title: phase.title,
        place: `Phase ${number}`,
        href: `/paths/${phase.slug}`,
        text: phase.tagline,
      })),
      ...stepsIn(phases).map(({ path, lesson }) => ({
        title: lesson.title,
        place: path.title,
        href: lessonHref(path.slug, lesson.slug),
        text: `${lesson.summary} ${lesson.topics.join(" ")}`,
      })),
      ...PAGES,
    ],
    [phases],
  );
  const results = query.trim() ? search(items, query) : PAGES;

  useEffect(() => {
    const open = (words = "") => {
      setQuery(words);
      setActive(0);
      if (!dialog.current?.open) dialog.current?.showModal();
    };
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        open();
      }
    };
    window.addEventListener("keydown", onKey);
    const stop = onOpenSearch(open);
    return () => {
      window.removeEventListener("keydown", onKey);
      stop();
    };
  }, []);

  const move = (to: number) => {
    const next = Math.min(Math.max(to, 0), results.length - 1);
    setActive(next);
    document.getElementById(`found-${next}`)?.scrollIntoView({ block: "nearest" });
  };
  const go = (item: SearchItem | undefined) => {
    if (!item) return;
    dialog.current?.close();
    navigate({ href: item.href });
  };

  return (
    <dialog
      ref={dialog}
      aria-label="Search"
      onClick={(event) => event.target === dialog.current && dialog.current.close()}
      className="mx-auto mt-[12vh] w-[min(40rem,calc(100vw-2rem))] border border-line bg-surface-2 p-0 text-text backdrop:bg-black/70"
    >
      <input
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActive(0);
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            move(active + 1);
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            move(active - 1);
          } else if (event.key === "Enter") {
            go(results[active]);
          }
        }}
        role="combobox"
        aria-label="Search lessons and pages"
        aria-expanded={results.length > 0}
        aria-controls="found"
        aria-activedescendant={results.length > 0 ? `found-${active}` : undefined}
        aria-autocomplete="list"
        autoComplete="off"
        placeholder="Search, for example “cache”"
        className="w-full border-b border-line bg-code px-5 py-3.5 text-lg text-white outline-none placeholder:text-muted"
      />
      <ul
        id="found"
        role="listbox"
        aria-label="Results"
        className="max-h-[60vh] overflow-y-auto py-1.5"
      >
        {results.map((item, i) => (
          <li
            key={item.href}
            id={`found-${i}`}
            role="option"
            aria-selected={i === active}
            onMouseMove={() => setActive(i)}
            onClick={() => go(item)}
            className={`flex cursor-pointer flex-wrap items-baseline justify-between gap-x-4 px-5 py-2 ${i === active ? "bg-surface-3 text-white" : ""}`}
          >
            <span>{item.title}</span>
            <span className="text-sm text-muted">{item.place}</span>
          </li>
        ))}
      </ul>
      {results.length === 0 && (
        <p role="status" className="px-5 pb-5 pt-3 text-muted">
          Nothing contains “{query}”. Try one word instead of several.
        </p>
      )}
    </dialog>
  );
}
