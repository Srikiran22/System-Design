import { createFileRoute, redirect } from "@tanstack/react-router";

/** Legacy /progress link redirects to the learner dashboard at /me. */
export const Route = createFileRoute("/progress")({
  beforeLoad: () => {
    throw redirect({ to: "/me", statusCode: 301 });
  },
});
