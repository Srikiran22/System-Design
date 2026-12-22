import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SKILLS, allLessons } from "./content";
import { contentSourceSchema, lessonBlockSchema, lessonCardSchema } from "./curriculum-schemas";
import { diagramFaults } from "./diagram";
import { LESSON_TEXTS } from "./lessons";
import { MOVED_LESSONS } from "./moved-lessons";
import { PHASES } from "./outline";
import type { Block, LessonBody } from "./types";

const STEPS = allLessons();
const texts = new Map<string, LessonBody>(
  Object.entries(LESSON_TEXTS).flatMap(([phase, bodies]) =>
    Object.entries(bodies).map(([slug, body]) => [`${phase}/${slug}`, body] as const),
  ),
);

const python = ["python3", "python"].find((name) => spawnSync(name, ["--version"]).status === 0);

const tidy = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n")
    .trim();

/** Compares output with what the lesson shows, where a line holding only "…" stands for any lines. */
function matches(printed: string, shown: string): boolean {
  const pattern = tidy(shown)
    .split("\n…\n")
    .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("\n[\\s\\S]*\n");
  return new RegExp(`^${pattern}$`).test(tidy(printed));
}

/** With the digits masked, two runs of a program that prints timings look the same. */
const maskNumbers = (text: string) => tidy(text).replace(/\s*\d+(\.\d+)?/g, " N");

async function runLesson(blocks: Block[]): Promise<void> {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), "lesson-"));
  const env = { ...process.env, PYTHONUNBUFFERED: "1", PYTHONDONTWRITEBYTECODE: "1" };
  const shell = (command: string) => command.replace(/\bpython\b/g, python!);
  let server: ChildProcess | undefined;
  try {
    for (const block of blocks) {
      if (block.t === "code" && block.file) {
        fs.writeFileSync(path.join(folder, block.file), `${block.text}\n`);
      } else if (block.t === "change") {
        const file = path.join(folder, block.file);
        const before = fs.readFileSync(file, "utf8");
        expect(before.split(block.from).length - 1, `"${block.from}" in ${block.file}`).toBe(1);
        fs.writeFileSync(
          file,
          before.replace(block.from, () => block.to),
        );
      } else if (block.t === "run") {
        if (block.server && !server) {
          const [command = "", ...args] = shell(block.server).split(" ");
          server = spawn(command, args, { cwd: folder, env, stdio: "ignore" });
        }
        let printed = "";
        // A server needs a moment to start, so a refused connection is worth another try.
        for (let attempt = 0; attempt < 40; attempt++) {
          const result = spawnSync("bash", ["-c", shell(block.cmd)], {
            cwd: folder,
            env,
            encoding: "utf8",
          });
          printed = result.stdout + (result.stderr ?? "");
          if (!block.server || result.status === 0) break;
          await new Promise((resolve) => setTimeout(resolve, 100));
        }
        if (block.varies) expect(maskNumbers(printed), block.cmd).toBe(maskNumbers(block.out));
        else if (!matches(printed, block.out)) expect(tidy(printed), block.cmd).toBe(block.out);
      }
    }
  } finally {
    server?.kill();
    fs.rmSync(folder, { recursive: true, force: true });
  }
}

describe("the course", () => {
  it("has a text for every lesson in the outline and no text without one", () => {
    expect([...texts.keys()].sort()).toEqual(STEPS.map((step) => step.key).sort());
  });

  it("uses each phase, module, lesson and question name once", () => {
    const names = [
      ...PHASES.map((phase) => `phase ${phase.slug}`),
      ...PHASES.flatMap((phase) => phase.modules.map((m) => `module ${phase.slug}/${m.slug}`)),
      ...STEPS.map((step) => `lesson ${step.lesson.slug}`),
      ...[...texts.values()].flatMap((body) =>
        body.blocks.flatMap((block) => (block.t === "pause" ? [`question ${block.id}`] : [])),
      ),
    ];
    expect(names.filter((name, i) => names.indexOf(name) !== i)).toEqual([]);
  });

  it("links only to lessons that exist", () => {
    const keys = new Set(STEPS.map((step) => step.key));
    expect(Object.values(MOVED_LESSONS).filter((key) => !keys.has(key))).toEqual([]);
    const broken = [...texts].flatMap(([key, body]) =>
      [...JSON.stringify(body).matchAll(/\]\((\/[^)]*)\)/g)].flatMap(([, href = ""]) =>
        keys.has(href.replace("/learn/", "")) ? [] : [`${key} → ${href}`],
      ),
    );
    expect(broken).toEqual([]);
  });

  it("credits the author of every adapted page", () => {
    for (const step of STEPS) {
      const source = texts.get(step.key)?.source;
      if (step.lesson.kind === "lesson") continue;
      expect(source, step.key).toBeDefined();
      expect(source?.author).toBe("Donne Martin");
      expect(source?.license).toBe("CC BY 4.0");
    }
  });
});

describe.each(STEPS.map((step) => ({ key: step.key, lesson: step.lesson })))(
  "$key",
  ({ key, lesson }) => {
    const body = texts.get(key);

    it("is well formed", () => {
      const skills = new Set(SKILLS.map((skill) => skill.id));
      for (const id of lesson.skillIds) expect(skills.has(id), id).toBe(true);
      expect(body?.keep.length).toBeGreaterThan(0);
      for (const card of body?.cards ?? []) lessonCardSchema.parse(card);
      if (body?.source) contentSourceSchema.parse(body.source);
      for (const block of body?.blocks ?? []) {
        const checked = lessonBlockSchema.safeParse(block);
        expect(checked.success, `${JSON.stringify(block).slice(0, 200)} ${checked.error}`).toBe(
          true,
        );
        if (block.t === "pause") {
          expect(lesson.skillIds).toContain(block.skillId);
          expect(block.answer).toBeLessThan(block.options.length);
        }
        if (block.t === "diagram") expect(diagramFaults(block), block.title).toEqual([]);
      }
    });

    const programs = body?.blocks.some((block) => block.t === "run");
    it.runIf(programs && python)(
      "prints what the page says it prints",
      async () => {
        await runLesson(body!.blocks);
      },
      60_000,
    );
  },
);
