// `memskills lint`: a port of templates/project/memory/lint.py (Memory Model v0.2).
// Keep the two in sync: same checks, same messages, same exit codes. The Python file
// stays as the zero-install fallback for repos without Node.

import { existsSync, readFileSync, realpathSync, statSync, readdirSync } from "node:fs";
import { basename, join, relative, resolve, sep } from "node:path";
import {
  Report,
  asDay,
  addDays,
  body,
  daysBetween,
  fnmatch,
  git,
  isPlaceholder,
  lineCount,
  mdFiles,
  parseFrontmatter,
  readText,
  today as localToday,
  type Day,
  type Frontmatter,
} from "./util.js";

export const STALE_DAYS = 60;
export const INDEX_MAX_LINES = 60;
export const RECENT_EPISODES = 15;
export const EPISODE_MAX_LINES = 40;
export const AGENTS_MAX_LINES = 150;
export const CORRECTIONS_MAX_LINES = 80;
export const NOW_STALE_DAYS = 2;
export const SESSION_STALE_DAYS = 1;
export const OVERDUE_DAYS = 14;
const ENVS = ["both", "none", "real", "sim"];
const EPISODE_SECTIONS = ["## Goal", "## Outcome", "## What failed"];
const NOW_STATUSES = ["active", "blocked", "done", "idle"];

const EPISODE_NAME = /^\d{4}-\d{2}-\d{2}-[a-z0-9]+(-[a-z0-9]+)*\.md$/;
const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const LINK = /\[[^\]]*\]\(([^)\s]+)\)/g;
const CHECK = /\[check:\s*([^\]]+?)\s*\]/g;
const CHECK_FORM = /^(?<path>\S+)\s+(?:(?<exists>exists)|contains\s+"(?<text>[^"]+)")$/;
const FOLLOWUP = /^\s*- \[(?<done>[ xX])\]\s+(?<body>.+)$/;

const pyList = (xs: string[]) => `[${xs.map((x) => `'${x}'`).join(", ")}]`;

export interface MemoryFile {
  path: string;
  name: string;
  fm: Frontmatter;
  verified: Day | null;
}

export interface Found {
  knowledge: MemoryFile[];
  episodes: MemoryFile[];
}

// ---------- semantic + episodic (memory/knowledge, memory/episodes) ----------

export function checkMemoryFiles(root: string, r: Report, today: Day): Found {
  const found: Found = { knowledge: [], episodes: [] };
  for (const [sub, kind] of [
    ["knowledge", "knowledge"],
    ["episodes", "episode"],
  ] as const) {
    for (const f of mdFiles(join(root, "memory", sub))) {
      const rel = relative(root, f);
      const text = readText(f);
      const fm = parseFrontmatter(text, rel, r);
      for (const key of ["type", "summary", "verified"]) {
        if (!fm[key]) r.err(`${rel}: memory file missing '${key}'`);
      }
      if (fm.type && fm.type !== kind) {
        r.err(`${rel}: type is '${fm.type}' but files in memory/${sub}/ must be '${kind}'`);
      }
      let verified: Day | null = null;
      const raw = fm.verified;
      if (raw && isPlaceholder(raw)) {
        r.warn(`${rel}: template not filled in yet (verified: ${raw})`);
      } else if (raw) {
        verified = asDay(raw);
        if (verified === null) r.err(`${rel}: verified '${raw}' is not a YYYY-MM-DD date`);
        else if (verified > addDays(today, 1)) r.err(`${rel}: verified ${verified} is in the future`);
        else if (kind === "knowledge" && daysBetween(verified, today) > STALE_DAYS) {
          r.warn(
            `${rel}: verified ${verified} is over ${STALE_DAYS} days old; ` +
              "re-check it (consolidate --verify)",
          );
        }
      }
      if (kind === "episode") checkEpisode(f, rel, text, fm, r);
      found[sub].push({ path: f, name: basename(f), fm, verified });
    }
  }
  return found;
}

function checkEpisode(f: string, rel: string, text: string, fm: Frontmatter, r: Report): void {
  if (!EPISODE_NAME.test(basename(f))) r.err(`${rel}: episode files must be named YYYY-MM-DD-<slug>.md`);
  const env = fm.env;
  if (env && !ENVS.includes(env)) r.err(`${rel}: env '${env}' must be one of ${pyList(ENVS)}`);
  const b = body(text);
  for (const section of EPISODE_SECTIONS) {
    if (!b.includes(section)) r.warn(`${rel}: missing '${section}' section`);
  }
  const lines = b.trim().split("\n").length;
  if (lines > EPISODE_MAX_LINES) {
    r.warn(`${rel}: ${lines} lines (keep episodes under ${EPISODE_MAX_LINES}; facts, not narration)`);
  }
}

export function isConsolidated(e: MemoryFile): boolean {
  return String(e.fm.consolidated ?? "").toLowerCase() === "true";
}

/** memory/INDEX.md is the only memory agents load up front, so it must match the files. */
export function checkIndex(root: string, r: Report, found: Found): void {
  const index = join(root, "memory", "INDEX.md");
  if (!existsSync(index)) {
    r.err("memory/INDEX.md not found");
    return;
  }
  const lines = readText(index).split("\n");
  if (lines.at(-1) === "") lines.pop();
  if (lines.length > INDEX_MAX_LINES) {
    r.warn(`memory/INDEX.md: ${lines.length} lines (keep it under ${INDEX_MAX_LINES})`);
  }

  const listed = new Map<string, string>();
  for (const line of lines) {
    for (const m of line.matchAll(LINK)) listed.set((m[1] as string).split("#")[0] as string, line);
  }

  for (const k of found.knowledge) {
    const key = `knowledge/${k.name}`;
    const line = listed.get(key);
    if (line === undefined) {
      r.err(`memory/INDEX.md: missing ${key} (agents only find memory through the INDEX)`);
      continue;
    }
    const m = /\(verified (\d{4}-\d{2}-\d{2})\)/.exec(line);
    if (m && k.verified && m[1] !== k.verified) {
      r.warn(`memory/INDEX.md: ${key} listed as verified ${m[1]}, file says ${k.verified}`);
    }
  }

  const newest = [...found.episodes]
    .sort((a, b) => (a.name < b.name ? 1 : -1))
    .slice(0, RECENT_EPISODES);
  for (const e of newest) {
    if (!listed.has(`episodes/${e.name}`)) {
      r.err(`memory/INDEX.md: missing episodes/${e.name} (list the latest ${RECENT_EPISODES})`);
    }
  }

  const stats = lines.find((ln) => /\d+ knowledge files?\b/.test(ln));
  if (stats === undefined) {
    r.warn("memory/INDEX.md: no Stats line ('<n> knowledge files · <n> episodes')");
    return;
  }
  const lastNonBlank = [...lines].reverse().find((ln) => ln.trim());
  if (stats !== lastNonBlank) {
    r.warn("memory/INDEX.md: keep the Stats line last; it changes often (prompt-cache churn)");
  }
  const unconsolidated = found.episodes.filter((e) => !isConsolidated(e));
  for (const [label, pattern, count] of [
    ["knowledge files", /(\d+) knowledge files?\b/, found.knowledge.length],
    ["episodes", /(\d+) episodes?\b/, found.episodes.length],
    ["unconsolidated", /(\d+) unconsolidated\b/, unconsolidated.length],
  ] as const) {
    const m = pattern.exec(stats);
    if (m && Number(m[1]) !== count) {
      r.err(`memory/INDEX.md: Stats says ${m[1]} ${label}, found ${count}`);
    }
  }
}

/**
 * Run `[check: <path> exists]` and `[check: <path> contains "<text>"]` facts.
 *
 * Declarative only, never a shell command: memory can be written from untrusted input,
 * so a check must not be able to execute anything.
 */
export function checkFacts(root: string, r: Report): void {
  const base = realpathSync(resolve(root));
  for (const f of mdFiles(join(root, "memory", "knowledge"))) {
    const rel = relative(root, f);
    let inCode = false;
    readText(f)
      .split("\n")
      .forEach((line, idx) => {
        const i = idx + 1;
        if (line.trimStart().startsWith("```")) inCode = !inCode;
        if (inCode) return;
        // A check inside `code` is documentation about checks, not a check.
        for (const cm of line.replace(/`[^`]*`/g, "").matchAll(CHECK)) {
          const spec = cm[1] as string;
          if (isPlaceholder(spec)) continue;
          const m = CHECK_FORM.exec(spec);
          if (!m?.groups) {
            const usage = '<path> exists | <path> contains "<text>"';
            r.err(`${rel}:${i}: bad check "${spec}" (use: ${usage})`);
            continue;
          }
          const p = m.groups.path as string;
          let target = resolve(base, p);
          if (existsSync(target)) target = realpathSync(target);
          if (target !== base && !target.startsWith(base + sep)) {
            r.err(`${rel}:${i}: check path ${p} is outside the repo`);
          } else if (!existsSync(target)) {
            r.err(`${rel}:${i}: fact check failed, ${p} is gone (stale fact?)`);
          } else if (m.groups.text) {
            const content = statSync(target).isFile() ? readFileSync(target, "utf-8") : "";
            if (!content.includes(m.groups.text)) {
              r.err(
                `${rel}:${i}: fact check failed, ${p} no longer contains ` +
                  `"${m.groups.text}" (stale fact?)`,
              );
            }
          }
        }
      });
  }
}

// ---------- procedural (AGENTS.md, skills) ----------

export function checkSkills(sdir: string, root: string, r: Report): string[] {
  const names: string[] = [];
  if (!existsSync(sdir) || !statSync(sdir).isDirectory()) return names;
  const dirs = readdirSync(sdir)
    .filter((n) => statSync(join(sdir, n)).isDirectory())
    .sort();
  for (const name of dirs) {
    const d = join(sdir, name);
    const f = join(d, "SKILL.md");
    if (!existsSync(f)) {
      r.err(`${relative(root, d)}: missing SKILL.md`);
      continue;
    }
    const rel = relative(root, f);
    const text = readText(f);
    const fm = parseFrontmatter(text, rel, r);
    const [skill, desc] = [fm.name ?? "", fm.description ?? ""];
    if (skill !== name) r.err(`${rel}: name '${skill}' must equal folder name '${name}'`);
    if (!KEBAB.test(name)) r.err(`${rel}: folder name must be kebab-case`);
    if (!desc) r.err(`${rel}: description is required`);
    else if (desc.length > 1024) r.err(`${rel}: description is ${desc.length} chars (max 1024 for portability)`);
    const bodyLines = body(text).split("\n").length - 1;
    if (bodyLines > 150) r.warn(`${rel}: body is ${bodyLines} lines (aim for < 100)`);
    text.split("\n").forEach((line, idx) => {
      if (/^\s*!`/.test(line) && !line.includes("||") && !line.includes("| tail")) {
        r.err(`${rel}:${idx + 1}: dynamic !\`cmd\` without a \`|| fallback\` can abort the skill`);
      }
    });
    names.push(name);
  }
  return names;
}

function checkAgentsMd(root: string, r: Report): void {
  const f = join(root, "AGENTS.md");
  if (!existsSync(f)) return;
  const n = lineCount(readText(f));
  if (n > AGENTS_MAX_LINES) {
    r.warn(`AGENTS.md: ${n} lines (keep it under ${AGENTS_MAX_LINES}; move detail to docs/)`);
  }
}

// ---------- parametric (corrections.md) and cache ----------

function checkCorrections(root: string, r: Report): void {
  const f = join(root, "memory", "knowledge", "corrections.md");
  if (!existsSync(f)) return;
  const n = lineCount(readText(f));
  if (n > CORRECTIONS_MAX_LINES) {
    r.warn(`${relative(root, f)}: ${n} lines; recall reads it every time, keep it short`);
  }
}

function checkCache(root: string, r: Report): void {
  const tracked = git(root, "ls-files", "memory/.cache");
  if (tracked?.trim()) {
    r.warn("memory/.cache/ is committed; derived caches must stay out of git (rebuild them)");
  }
}

// ---------- working, session, prospective (notes/) ----------

function readSimpleFrontmatter(f: string): Frontmatter {
  return parseFrontmatter(readText(f), f, new Report());
}

function nowState(root: string, today: Day): { fm: Frontmatter; stale: boolean } | null {
  const f = join(root, "notes", "now.md");
  if (!existsSync(f)) return null;
  const fm = readSimpleFrontmatter(f);
  const updated = isPlaceholder(fm.updated) ? null : asDay(fm.updated);
  const stale =
    ["active", "blocked"].includes(fm.status ?? "") &&
    updated !== null &&
    daysBetween(updated, today) > NOW_STALE_DAYS;
  return { fm, stale };
}

function checkNow(root: string, r: Report, today: Day): void {
  const state = nowState(root, today);
  if (state === null) return;
  const status = state.fm.status ?? "";
  if (status && !isPlaceholder(status) && !NOW_STATUSES.includes(status)) {
    r.err(`notes/now.md: status '${status}' must be one of ${pyList(NOW_STATUSES)}`);
  }
  if (state.stale) {
    r.warn(
      `notes/now.md: status ${status} but not updated since ${state.fm.updated}; ` +
        "resume it, or run remember and set status: done",
    );
  }
}

function undistilledSessions(root: string, today: Day): { path: string; old: boolean }[] {
  const out: { path: string; old: boolean }[] = [];
  for (const f of mdFiles(join(root, "notes", "sessions"))) {
    const fm = readSimpleFrontmatter(f);
    if (["no", "false", ""].includes(String(fm.distilled ?? "no").toLowerCase())) {
      const started = asDay(fm.started) ?? asDay(basename(f).slice(0, 10));
      const old = started !== null && daysBetween(started, today) >= SESSION_STALE_DAYS;
      out.push({ path: f, old });
    }
  }
  return out;
}

function checkSessions(root: string, r: Report, today: Day): void {
  for (const s of undistilledSessions(root, today)) {
    if (s.old) {
      r.warn(`${relative(root, s.path)}: not distilled yet; run remember to turn it into an episode`);
    }
  }
}

/** Open items in notes/followups.md that are due now, as [item, reason]. */
export function followups(root: string, r: Report, today: Day): [string, string][] {
  const f = join(root, "notes", "followups.md");
  if (!existsSync(f)) return [];
  const due: [string, string][] = [];
  const changedCache = new Map<string, Set<string> | null>();
  readText(f)
    .split("\n")
    .forEach((line, idx) => {
      const m = FOLLOWUP.exec(line);
      if (!m?.groups || m.groups.done !== " " || isPlaceholder(m.groups.body)) return;
      const [task, ...fields] = (m.groups.body as string).split(" | ").map((p) => p.trim());
      const meta: Record<string, string> = {};
      for (const p of fields) {
        const at = p.indexOf(":");
        if (at >= 0) meta[p.slice(0, at).trim()] = p.slice(at + 1).trim();
      }
      const where = `notes/followups.md:${idx + 1}`;
      if ("when" in meta) {
        const when = asDay(meta.when);
        if (when === null) r.warn(`${where}: when '${meta.when}' is not a YYYY-MM-DD date`);
        else if (when <= today) {
          const late = daysBetween(when, today);
          due.push([task as string, `due ${when}` + (late ? `, ${late} days overdue` : "")]);
          if (late > OVERDUE_DAYS) {
            r.warn(`${where}: '${task}' is ${late} days overdue; do it, re-date it or drop it`);
          }
        }
      }
      if ("changed" in meta) {
        const added = asDay(meta.added ?? "");
        if (added === null) {
          r.warn(`${where}: 'changed:' needs 'added: YYYY-MM-DD' to know since when`);
          return;
        }
        if (!changedCache.has(added)) {
          // A bare date in --since means that date at the current time; pin it to midnight.
          const log = git(root, "log", `--since=${added} 00:00:00`, "--name-only", "--pretty=format:");
          changedCache.set(added, log === null ? null : new Set(log.split("\n").filter(Boolean)));
        }
        const files = changedCache.get(added);
        const hits = [...(files ?? [])].filter((p) => fnmatch(p, meta.changed as string)).sort();
        if (hits.length) due.push([task as string, `${meta.changed} changed since ${added} (${hits[0]}…)`]);
      }
    });
  return due;
}

// ---------- entry points ----------

export interface LintOptions {
  today?: Day;
  skills?: boolean;
}

export function lint(root: string, opts: LintOptions = {}): Report {
  const today = opts.today ?? localToday();
  const r = new Report();
  const found = checkMemoryFiles(root, r, today);
  checkIndex(root, r, found);
  checkFacts(root, r);
  checkCorrections(root, r);
  checkCache(root, r);
  checkAgentsMd(root, r);
  if (opts.skills ?? true) checkSkills(join(root, ".agents", "skills"), root, r);
  checkNow(root, r, today);
  checkSessions(root, r, today);
  followups(root, r, today);
  return r;
}

/** Short, plain text for the start of a session: what to pick up and what is due. */
export function dueReport(root: string, today: Day = localToday()): string {
  const out: string[] = [];
  const state = nowState(root, today);
  if (state && ["active", "blocked"].includes(state.fm.status ?? "")) {
    const lines = readText(join(root, "notes", "now.md")).split("\n");
    out.push(`WORKING MEMORY (notes/now.md, ${state.fm.status}):`);
    const text = lines.slice(0, 30).join("\n").replace(/<!--[\s\S]*?-->/g, "");
    for (const ln of text.split("\n")) {
      if (ln.trim() && ln.trim() !== "---") out.push("  " + ln);
    }
  }
  const items = followups(root, new Report(), today);
  if (items.length) {
    out.push("DUE FOLLOW-UPS (notes/followups.md):");
    for (const [task, why] of items.slice(0, 10)) out.push(`  - ${task} (${why})`);
  }
  const sessions = undistilledSessions(root, today).map((s) => s.path);
  if (sessions.length) {
    out.push("SESSION LOGS NOT YET DISTILLED (run remember):");
    for (const f of sessions.slice(0, 5)) out.push(`  - ${relative(root, f)}`);
  }
  return out.join("\n");
}
