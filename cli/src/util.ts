// Small helpers shared by the commands: dates, frontmatter, git, globbing.
// Standard library only, so `npx memskills` installs nothing at run time.

import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

export class Report {
  errors: string[] = [];
  warnings: string[] = [];
  err(msg: string): void {
    this.errors.push(msg);
  }
  warn(msg: string): void {
    this.warnings.push(msg);
  }
}

/** A calendar day as "YYYY-MM-DD"; compared as strings, subtracted with daysBetween. */
export type Day = string;

const ISO_DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Like Python's date.fromisoformat(str(value).strip()[:10]); null if not a real date. */
export function asDay(value: unknown): Day | null {
  const s = String(value ?? "").trim().slice(0, 10);
  const m = ISO_DAY.exec(s);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const t = new Date(Date.UTC(y, mo - 1, d));
  if (t.getUTCFullYear() !== y || t.getUTCMonth() !== mo - 1 || t.getUTCDate() !== d) return null;
  return s;
}

function dayNumber(day: Day): number {
  const [y, m, d] = day.split("-").map(Number) as [number, number, number];
  return Date.UTC(y, m - 1, d) / 86_400_000;
}

/** Whole days from `a` to `b` (positive when b is later). */
export function daysBetween(a: Day, b: Day): number {
  return dayNumber(b) - dayNumber(a);
}

export function addDays(day: Day, n: number): Day {
  return new Date((dayNumber(day) + n) * 86_400_000).toISOString().slice(0, 10);
}

/** Today in the local time zone, as the Python lint's date.today() does. */
export function today(): Day {
  const t = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${t.getFullYear()}-${p(t.getMonth() + 1)}-${p(t.getDate())}`;
}

export function isPlaceholder(value: unknown): boolean {
  const s = String(value ?? "");
  return s.includes("<") && s.includes(">");
}

export type Frontmatter = Record<string, string>;

/**
 * Read `key: value` lines between the leading `---` fences.
 *
 * This is the same flat parser the Python lint falls back to without PyYAML: one key per
 * line, `# comments` and surrounding quotes stripped, nested YAML ignored. Memory
 * frontmatter only uses flat keys, so no YAML dependency is needed.
 */
export function parseFrontmatter(text: string, where: string, r: Report): Frontmatter {
  if (!text.startsWith("---\n")) {
    r.err(`${where}: missing frontmatter (file must start with ---)`);
    return {};
  }
  const parts = splitFrontmatter(text);
  if (parts.length < 3) {
    r.err(`${where}: unterminated frontmatter`);
    return {};
  }
  const data: Frontmatter = {};
  for (const line of (parts[1] ?? "").split("\n")) {
    const m = /^([A-Za-z_-]+):\s*(.*?)\s*(#.*)?$/.exec(line);
    if (m) data[m[1] as string] = (m[2] ?? "").trim().replace(/^"+|"+$/g, "");
  }
  return data;
}

/** Python's text.split("---\n", 2). */
export function splitFrontmatter(text: string): string[] {
  const out: string[] = [];
  let rest = text;
  for (let i = 0; i < 2; i++) {
    const at = rest.indexOf("---\n");
    if (at < 0) break;
    out.push(rest.slice(0, at));
    rest = rest.slice(at + 4);
  }
  out.push(rest);
  return out;
}

/** The body after the frontmatter, or the whole text if there is none. */
export function body(text: string): string {
  return splitFrontmatter(text).at(-1) ?? "";
}

export function readText(path: string): string {
  return readFileSync(path, "utf-8");
}

/** Sorted `*.md` files in a folder, without README.md. Empty if the folder is missing. */
export function mdFiles(dir: string): string[] {
  if (!existsSync(dir) || !statSync(dir).isDirectory()) return [];
  return readdirSync(dir)
    .filter((n) => n.endsWith(".md") && n !== "README.md")
    .sort()
    .map((n) => join(dir, n));
}

export function lineCount(text: string): number {
  return text.split("\n").length - (text.endsWith("\n") ? 1 : 0);
}

/** Run git in `root`; null if git is missing or the command fails. */
export function git(root: string, ...args: string[]): string | null {
  const out = spawnSync("git", ["-C", root, ...args], { encoding: "utf-8", timeout: 10_000 });
  if (out.error || out.status !== 0) return null;
  return out.stdout;
}

/** Python's fnmatch: `*` also matches `/`, `?` one character, `[...]` a class. */
export function fnmatch(name: string, pattern: string): boolean {
  let re = "";
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i] as string;
    if (c === "*") re += ".*";
    else if (c === "?") re += ".";
    else if (c === "[") {
      const end = pattern.indexOf("]", i + 2);
      if (end < 0) re += "\\[";
      else {
        let cls = pattern.slice(i + 1, end).replace(/\\/g, "\\\\");
        if (cls.startsWith("!")) cls = "^" + cls.slice(1);
        re += `[${cls}]`;
        i = end;
      }
    } else re += c.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
  }
  return new RegExp(`^${re}$`, "s").test(name);
}
