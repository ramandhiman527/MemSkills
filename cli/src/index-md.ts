// `memskills index`: rebuild memory/INDEX.md from the files in memory/.
//
// Only three sections are generated: "## Knowledge", "## Recent episodes" and "## Stats".
// Everything else in INDEX.md (the title, intro text, other sections, <!-- comments -->)
// is kept as written, so a human can still edit the map by hand.

import { existsSync } from "node:fs";
import { join } from "node:path";
import { LINK, RECENT_EPISODES, checkMemoryFiles, isConsolidated, type Found, type MemoryFile } from "./lint.js";
import { Report, readText, today as localToday, type Day } from "./util.js";

const DEFAULT_HEADER = "# Memory index. Read this first; open only what you need.";

interface Section {
  heading: string; // "" for the part before the first "## "
  lines: string[];
}

function sections(text: string): Section[] {
  const out: Section[] = [{ heading: "", lines: [] }];
  for (const line of text.replace(/\n+$/, "").split("\n")) {
    if (line.startsWith("## ")) out.push({ heading: line, lines: [] });
    else (out.at(-1) as Section).lines.push(line);
  }
  return out;
}

const kind = (heading: string) =>
  /^## Knowledge\b/.test(heading)
    ? "knowledge"
    : /^## Recent episodes\b/.test(heading)
      ? "episodes"
      : /^## Stats\b/.test(heading)
        ? "stats"
        : null;

/** The text after "): " on an existing INDEX line for `target`, minus any "(verified …)". */
function existingDescriptions(text: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const line of text.split("\n")) {
    if (!/^\s*- \[/.test(line)) continue;
    const m = [...line.matchAll(LINK)][0];
    if (!m) continue;
    const target = (m[1] as string).split("#")[0] as string;
    const rest = line.slice((m.index ?? 0) + m[0].length).replace(/^:\s*/, "");
    out.set(target, rest.replace(/\s*\(verified \d{4}-\d{2}-\d{2}\)\s*$/, "").trim());
  }
  return out;
}

function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

/** Keep the order of entries already in the INDEX; add new ones after, sorted by name. */
function linkPositions(text: string): Map<string, number> {
  const pos = new Map<string, number>();
  [...text.matchAll(LINK)].forEach((m, i) => {
    const t = (m[1] as string).split("#")[0] as string;
    if (!pos.has(t)) pos.set(t, i);
  });
  return pos;
}

function ordered(files: MemoryFile[], prefix: string, oldText: string): MemoryFile[] {
  const pos = linkPositions(oldText);
  const at = (f: MemoryFile) => pos.get(`${prefix}/${f.name}`) ?? Number.MAX_SAFE_INTEGER;
  return [...files].sort((a, b) => at(a) - at(b) || (a.name < b.name ? -1 : 1));
}

export interface IndexResult {
  text: string;
  changed: boolean;
  report: Report;
}

export function buildIndex(root: string, today: Day = localToday()): IndexResult {
  const path = join(root, "memory", "INDEX.md");
  const oldText = existsSync(path) ? readText(path) : `${DEFAULT_HEADER}\n`;
  const report = new Report();
  const found: Found = checkMemoryFiles(root, report, today);
  const desc = existingDescriptions(oldText);

  const knowledge = ordered(found.knowledge, "knowledge", oldText).map((k) => {
    const key = `knowledge/${k.name}`;
    const what = desc.get(key) || k.fm.summary || k.name;
    const when = k.verified ? ` (verified ${k.verified})` : "";
    return `- [${key}](${key}): ${what}${when}`;
  });
  // Newest first by the date in the file name. Same-day episodes keep their INDEX order,
  // and ones not listed yet go first, since they were written after the last rebuild.
  const pos = linkPositions(oldText);
  const at = (e: MemoryFile) => pos.get(`episodes/${e.name}`) ?? -1;
  const episodes = [...found.episodes]
    .sort(
      (a, b) =>
        b.name.slice(0, 10).localeCompare(a.name.slice(0, 10)) ||
        at(a) - at(b) ||
        b.name.localeCompare(a.name),
    )
    .slice(0, RECENT_EPISODES)
    .map((e) => {
      const key = `episodes/${e.name}`;
      return `- [${key}](${key}): ${desc.get(key) || e.fm.summary || e.name}`;
    });

  const oldStats = oldText.split("\n").find((ln) => /\d+ knowledge files?\b/.test(ln)) ?? "";
  const last = /last consolidated:\s*([^·]+?)\s*$/.exec(oldStats)?.[1] ?? "never";
  const n = found.episodes.length;
  const open = found.episodes.filter((e) => !isConsolidated(e)).length;
  const stats =
    `${plural(found.knowledge.length, "knowledge file")} · ${plural(n, "episode")}` +
    (n ? ` (${open} unconsolidated)` : "") +
    ` · last consolidated: ${last}`;

  // Keep comment lines (templates use them as examples) and drop the generated entries.
  const keep = (lines: string[]) => lines.filter((l) => /^\s*<!--/.test(l));
  const generated: Record<string, string[]> = { knowledge, episodes };

  const parts = sections(oldText);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const s of parts) {
    const k = kind(s.heading);
    if (k === "stats") continue; // always written last
    if (s.heading) out.push(s.heading);
    if (k === "knowledge" || k === "episodes") {
      seen.add(k);
      out.push(...(generated[k] as string[]), ...keep(s.lines), "");
    } else out.push(...s.lines);
  }
  if (!seen.has("knowledge")) out.push("## Knowledge", ...knowledge, "");
  if (!seen.has("episodes")) out.push(`## Recent episodes (latest ${RECENT_EPISODES})`, ...episodes, "");
  while (out.at(-1) === "") out.pop();
  out.push("", "## Stats", stats);

  const text = out.join("\n") + "\n";
  return { text, changed: text !== oldText, report };
}
