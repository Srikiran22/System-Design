import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useEffect } from "react";

import appCss from "../styles.css?url";
import Footer from "@/components/neet/Footer";
import ProgressSync from "@/components/neet/ProgressSync";
import SearchBox from "@/components/neet/SearchBox";
import Sidebar from "@/components/neet/Sidebar";
import { Toaster } from "@/components/ui/sonner";
import { authClient } from "@/lib/neet/auth-client";
import { listCourses } from "@/lib/neet/curriculum.functions";
import { setActiveUser } from "@/lib/neet/store";

function NotFoundComponent() {
  return (
    <div className="page">
      <h1 className="ruled max-w-[56rem] text-4xl">This page is not here</h1>
      <p className="mt-5 max-w-[43rem]">
        The address may be wrong, or the page belonged to an older version of the course. Everything
        there is now starts from the path.
      </p>
      <Link to="/" className="btn-ink mt-7">
        Go to the path
      </Link>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="page">
      <h1 className="ruled max-w-[56rem] text-4xl">This page did not load</h1>
      <p className="mt-5 max-w-[43rem]">
        Something went wrong on our side. Your progress is safe. Try again, or go back to the start.
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="btn-ink"
        >
          Try again
        </button>
        <a href="/" className="btn-soft">
          Go to the start
        </a>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  // The path, for the sidebar and every page of the course. One request serves the whole visit.
  loader: async () => (await listCourses({ data: {} })).courses,
  staleTime: Infinity,
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "NEET" },
      {
        name: "description",
        content: "A guided path through system design, with programs you run yourself.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=PT+Sans:ital,wght@0,400;0,700;1,400&display=swap",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "icon", href: "/favicon.ico", sizes: "32x32" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  useEffect(() => {
    const { data } = authClient.onAuthStateChange((event, session) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      if (event === "SIGNED_OUT") {
        setActiveUser(null);
        queryClient.clear();
      } else {
        setActiveUser(session?.user?.id ?? null);
        queryClient.invalidateQueries();
      }
      router.invalidate();
    });
    return () => data.subscription.unsubscribe();
  }, [router, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:bg-accent focus:px-3 focus:py-2 focus:font-bold focus:text-side"
      >
        Skip to content
      </a>
      <div className="lg:grid lg:grid-cols-[19rem_minmax(0,1fr)]">
        <div className="contents lg:block lg:bg-side">
          <Sidebar />
        </div>
        <div className="flex min-h-[calc(100vh-3.5rem)] flex-col lg:min-h-screen">
          <main id="main" className="flex-1">
            <Outlet />
          </main>
          <Footer />
        </div>
      </div>
      <SearchBox />
      <ProgressSync />
      <Toaster position="bottom-center" theme="dark" />
    </QueryClientProvider>
  );
}
