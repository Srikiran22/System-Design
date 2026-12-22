import { useLocation } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useCourse } from "@/hooks/use-course";
import { useSession } from "@/hooks/use-session";
import { accountsAvailable } from "@/lib/neet/auth-client";
import { flatLessons, lessonHref, lessonKey } from "@/lib/neet/content";
import { openSearch } from "@/lib/neet/search";
import { useProgress } from "@/lib/neet/store";
import type { Phase } from "@/lib/neet/types";
import Link from "./AppLink";
import ProfileMenu from "./ProfileCard";
import Wordmark from "./Wordmark";

/** The lessons of the phase that is open, with a filled square for each finished one. */
function Lessons({ phase, current }: { phase: Phase; current: string | undefined }) {
  const { completed } = useProgress();
  const open = useRef<HTMLAnchorElement>(null);

  // On a long phase the open lesson can lie below the edge of the sidebar.
  useEffect(() => {
    const link = open.current;
    const sidebar = link?.closest("aside");
    if (!link || !sidebar) return;
    const { top, bottom } = link.getBoundingClientRect();
    const edge = sidebar.getBoundingClientRect();
    if (top < edge.top || bottom > edge.bottom) {
      sidebar.scrollTop += top - edge.top - edge.height / 2;
    }
  }, [current]);

  return (
    <ol className="mb-3 mt-1">
      {flatLessons(phase).map(({ lesson }) => {
        const done = completed.includes(lessonKey(phase.slug, lesson.slug));
        const isOpen = lesson.slug === current;
        return (
          <li key={lesson.slug}>
            <Link
              ref={isOpen ? open : undefined}
              href={lessonHref(phase.slug, lesson.slug)}
              aria-current={isOpen ? "page" : undefined}
              className={`flex items-baseline gap-3 py-1 pl-7 pr-2 text-[0.9375rem] leading-snug ${isOpen ? "bg-bg text-white" : "text-muted hover:text-white"}`}
            >
              <span
                aria-hidden
                className={`size-2 shrink-0 border ${done ? "border-accent bg-accent" : "border-muted"}`}
              />
              <span>
                {lesson.title}
                {done && <span className="sr-only"> (done)</span>}
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

const MORE = [
  { href: "/labs", label: "Practice" },
  { href: "/simulator", label: "Simulator" },
  { href: "/library", label: "Library" },
];

export default function Sidebar() {
  const pathname = useLocation({ select: (location) => location.pathname });
  const [open, setOpen] = useState(false);
  const { user, ready } = useSession();
  const { completed } = useProgress();
  const phases = useCourse();
  const [area, phaseSlug, lessonSlug] = pathname.split("/").slice(1);
  const inCourse = area === "learn" || area === "paths";

  useEffect(() => setOpen(false), [pathname]);

  const links =
    ready && user
      ? [...MORE, { href: "/me", label: "My progress" }]
      : ready && accountsAvailable()
        ? [...MORE, { href: "/auth", label: "Sign in" }]
        : MORE;

  return (
    <>
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-line bg-side px-5 sm:px-8 lg:hidden">
        <Link href="/" aria-label="NEET, home">
          <Wordmark />
        </Link>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen((v) => !v)}
          className="-mr-3 px-3 py-2"
        >
          {open ? "Close" : "Menu"}
        </button>
      </header>

      <aside
        id="site-menu"
        className={`${open ? "fixed inset-x-0 bottom-0 top-14 z-40 overscroll-contain" : "hidden"} overflow-y-auto bg-side px-5 py-6 sm:px-8 lg:sticky lg:top-0 lg:block lg:h-screen lg:px-6 lg:py-9`}
      >
        <Link href="/" aria-label="NEET, home" className="hidden lg:inline-block">
          <Wordmark />
        </Link>
        <p className="text-muted lg:mt-3">System design, one step at a time</p>

        <button
          type="button"
          onClick={() => {
            setOpen(false);
            openSearch();
          }}
          className="mt-5 flex w-full items-center justify-between border border-line px-3 py-1.5 text-left text-muted hover:border-muted hover:text-white"
        >
          Search
          <kbd className="font-mono text-xs">Ctrl K</kbd>
        </button>

        <nav aria-label="Phases" className="mt-6">
          <ol>
            {phases.map((phase, number) => {
              const isOpen = inCourse && phase.slug === phaseSlug;
              const lessons = flatLessons(phase);
              const done = lessons.filter(({ lesson }) =>
                completed.includes(lessonKey(phase.slug, lesson.slug)),
              ).length;
              return (
                <li key={phase.slug}>
                  <Link
                    href={`/paths/${phase.slug}`}
                    aria-current={isOpen && !lessonSlug ? "page" : undefined}
                    className={`flex items-baseline gap-2 py-1 leading-snug hover:text-accent ${isOpen ? "font-bold text-white" : "text-white"}`}
                  >
                    <span className="w-6 shrink-0 text-right font-normal text-muted">
                      {number}.
                    </span>
                    <span className="flex-1">{phase.title}</span>
                    {done > 0 && (
                      <span className="text-sm font-normal text-accent">
                        {done}/{lessons.length}
                        <span className="sr-only"> lessons done</span>
                      </span>
                    )}
                  </Link>
                  {isOpen && <Lessons phase={phase} current={lessonSlug} />}
                </li>
              );
            })}
          </ol>
        </nav>

        <nav aria-label="More" className="mt-6 border-t border-line pt-5">
          <ul className="space-y-1.5">
            {links.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={pathname.startsWith(href) ? "page" : undefined}
                  className="text-white hover:text-accent aria-[current]:font-bold"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          {ready && user && (
            <div className="mt-5">
              <ProfileMenu />
            </div>
          )}
        </nav>
      </aside>
    </>
  );
}
