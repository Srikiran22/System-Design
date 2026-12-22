import { createFileRoute, redirect } from "@tanstack/react-router";

/** The list of courses became one path, and the home page shows it. */
export const Route = createFileRoute("/paths/")({
  beforeLoad: () => {
    throw redirect({ to: "/", hash: "path", statusCode: 301 });
  },
});
