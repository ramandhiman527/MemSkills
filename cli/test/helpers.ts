import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach } from "node:test";
import { lint } from "../src/lint.js";

// Compiled tests run from dist/test/, the fixtures stay in test/fixtures/.
export const FIXTURE = join(import.meta.dirname, "..", "..", "test", "fixtures", "project");
export const TODAY = "2026-11-29";
export const EPISODE_LINE = "- [episodes/2026-11-29-a.md](episodes/2026-11-29-a.md): s\n";

export function knowledge(name: string, verified = "2026-11-29", body = ""): string {
  return `---\ntype: knowledge\ntopic: ${name}\nsummary: ${name}\nverified: ${verified}\n---\n${body}`;
}

export function episode(env = "", body?: string): string {
  const extra = env ? `env: ${env}\n` : "";
  const b = body ?? "## Goal\ng\n## Outcome\no\n## What failed and why\nf\n";
  return `---\ntype: episode\ntopic: t\nsummary: s\nverified: 2026-11-29\n${extra}---\n${b}`;
}

/** A fresh copy of the project fixture per test, like the Python suite's Repo class. */
export class Repo {
  root = "";
  private tmp = "";

  constructor() {
    beforeEach(() => {
      this.tmp = mkdtempSync(join(tmpdir(), "memskills-"));
      this.root = join(this.tmp, "proj");
      cpSync(FIXTURE, this.root, { recursive: true });
    });
    afterEach(() => rmSync(this.tmp, { recursive: true, force: true }));
  }

  write(rel: string, text: string): string {
    const p = join(this.root, rel);
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, text);
    return p;
  }

  read(rel: string): string {
    return readFileSync(join(this.root, rel), "utf-8");
  }

  lint(today = TODAY) {
    return lint(this.root, { today });
  }

  /** A knowledge file, properly listed in INDEX.md with the Stats count bumped. */
  addKnowledge(name: string, body = ""): void {
    this.write(`memory/knowledge/${name}.md`, knowledge(name, undefined, body));
    const n = readdirSync(join(this.root, "memory/knowledge")).filter(
      (f) => f.endsWith(".md") && f !== "README.md",
    ).length;
    const text = this.read("memory/INDEX.md").replace(
      "## Knowledge\n",
      `## Knowledge\n- [knowledge/${name}.md](knowledge/${name}.md): ${name}\n`,
    );
    const lines = text.replace(/\n$/, "").split("\n").filter((ln) => !ln.includes("knowledge file"));
    this.write("memory/INDEX.md", lines.join("\n") + `\n${n} knowledge files · 0 episodes\n`);
  }
}

export const has = (xs: string[], needle: string) => xs.some((x) => x.includes(needle));
