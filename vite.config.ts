import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "vite";
import tsConfigPaths from "vite-tsconfig-paths";

export default defineConfig(({ command }) => ({
  plugins: [
    tailwindcss(),
    tsConfigPaths({ projects: ["./tsconfig.json"] }),
    tanstackStart({
      // src/server.ts wraps TanStack's own entry so that a crash still renders an error page.
      server: { entry: "server" },
      importProtection: {
        behavior: "error",
        client: { files: ["**/server/**"], specifiers: ["server-only"] },
      },
    }),
    // Nitro packages the server. It detects Vercel from the build environment and falls back to Node.
    command === "build" ? nitro() : null,
    viteReact(),

    command === "build"
      ? {
          name: "bundle-content-pack",
          closeBundle() {
            const src = path.resolve("content/pack");
            if (!fs.existsSync(src)) return;
            for (const base of [
              path.resolve(".vercel/output/functions/__server.func"),
              path.resolve(".output/server"),
            ]) {
              if (!fs.existsSync(base)) continue;
              const dest = path.join(base, "content/pack");
              fs.rmSync(dest, { recursive: true, force: true });
              fs.cpSync(src, dest, { recursive: true });
            }
          },
        }
      : null,
  ],
  resolve: {
    dedupe: ["react", "react-dom", "@tanstack/react-query", "@tanstack/query-core"],
  },
  server: { host: true, port: 8080 },
}));
