#!/usr/bin/env node
// memskills: check, index and lint a repo's agent memory.

import { existsSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { doctor } from "./doctor.js";
import { buildIndex } from "./index-md.js";
import { dueReport, lint } from "./lint.js";

export const VERSION = "0.2.0-dev.0";

const HELP = `memskills ${VERSION}: check, index and lint a repo's agent memory

Usage: memskills <command> [options]

Commands:
  doctor            check tools on this machine and the project's memory setup
  index             rebuild memory/INDEX.md from memory/knowledge and memory/episodes
  lint              check all memory types; exit 1 on errors

Options:
  --root <dir>      project root (default: nearest folder with memory/ or .git, upward)
  --check           index: change nothing, exit 1 if INDEX.md is out of date
  --stdout          index: print the new INDEX.md instead of writing it
  --due             lint: print what needs attention now (for session start)
  --json            lint: machine-readable output
  --no-tools        doctor: skip the machine checks, only check the project
  -h, --help        show this help
  -v, --version     show the version
`;

/** Walk up from `start` to the first folder holding memory/ or .git. */
export function findRoot(start: string): string {
  let dir = resolve(start);
  for (;;) {
    if (existsSync(join(dir, "memory")) || existsSync(join(dir, ".git"))) return dir;
    const up = dirname(dir);
    if (up === dir) return resolve(start);
    dir = up;
  }
}

export function main(argv: string[], out = console.log, errOut = console.error): number {
  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        root: { type: "string" },
        check: { type: "boolean" },
        stdout: { type: "boolean" },
        due: { type: "boolean" },
        json: { type: "boolean" },
        "no-tools": { type: "boolean" },
        help: { type: "boolean", short: "h" },
        version: { type: "boolean", short: "v" },
      },
    });
  } catch (e) {
    errOut(`memskills: ${(e as Error).message}\n\n${HELP}`);
    return 2;
  }
  const { values: o, positionals } = parsed;
  if (o.version) {
    out(VERSION);
    return 0;
  }
  const cmd = positionals[0];
  if (o.help || !cmd) {
    out(HELP);
    return cmd || o.help ? 0 : 2;
  }
  const root = o.root ? resolve(o.root) : findRoot(process.cwd());

  switch (cmd) {
    case "lint": {
      if (o.due) {
        const text = dueReport(root);
        if (text) out(text);
        return 0;
      }
      const r = lint(root);
      if (o.json) out(JSON.stringify({ errors: r.errors, warnings: r.warnings }, null, 2));
      else {
        for (const w of r.warnings) out(`warn  ${w}`);
        for (const e of r.errors) out(`FAIL  ${e}`);
        out(`\nmemory · ${r.errors.length} errors · ${r.warnings.length} warnings`);
      }
      return r.errors.length ? 1 : 0;
    }
    case "index": {
      const { text, changed } = buildIndex(root);
      if (o.stdout) {
        out(text.replace(/\n$/, ""));
        return 0;
      }
      if (o.check) {
        out(changed ? "memory/INDEX.md is out of date: run memskills index" : "memory/INDEX.md is up to date");
        return changed ? 1 : 0;
      }
      if (!existsSync(join(root, "memory"))) {
        errOut(`memskills: no memory/ folder in ${root} (run install.sh --project first)`);
        return 1;
      }
      if (changed) writeFileSync(join(root, "memory", "INDEX.md"), text);
      out(changed ? "memory/INDEX.md rebuilt" : "memory/INDEX.md already up to date");
      return 0;
    }
    case "doctor": {
      const d = doctor(root, { tools: !o["no-tools"] });
      for (const line of d.lines) out(line);
      return d.missing || d.problems ? 1 : 0;
    }
    default:
      errOut(`memskills: unknown command '${cmd}'\n\n${HELP}`);
      return 2;
  }
}

// Run only when executed, not when imported by the tests.
// npm links the bin through a symlink, so compare real paths.
const self = process.argv[1] && existsSync(process.argv[1]) ? realpathSync(process.argv[1]) : "";
if (self && self === import.meta.filename) {
  process.exitCode = main(process.argv.slice(2));
}
