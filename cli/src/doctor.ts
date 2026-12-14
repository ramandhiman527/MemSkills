// `memskills doctor`: a port of scripts/doctor.sh plus checks on the project itself.
// Read-only: it installs nothing and changes nothing.

import { spawnSync } from "node:child_process";
import { accessSync, constants, existsSync, lstatSync, readdirSync, readlinkSync } from "node:fs";
import { delimiter, join } from "node:path";
import { buildIndex } from "./index-md.js";
import { lint } from "./lint.js";

type Need = "required" | "optional";
interface Tool {
  label: string;
  cmd: string;
  need: Need;
}

const GROUPS: [string, Tool[]][] = [
  [
    "Core tools",
    [
      { label: "git", cmd: "git", need: "required" },
      { label: "GitHub CLI", cmd: "gh", need: "required" },
      { label: "Python 3.10+", cmd: "python3", need: "required" },
      { label: "jq", cmd: "jq", need: "optional" },
      { label: "ripgrep", cmd: "rg", need: "optional" },
      { label: "gitleaks", cmd: "gitleaks", need: "optional" },
      { label: "shellcheck", cmd: "shellcheck", need: "optional" },
    ],
  ],
  [
    "Formatters (used by the edit hook)",
    [
      { label: "prettier (npx)", cmd: "npx", need: "optional" },
      { label: "ruff", cmd: "ruff", need: "optional" },
    ],
  ],
  [
    "Coding agents (install the ones you use)",
    [
      { label: "Claude Code", cmd: "claude", need: "optional" },
      { label: "Codex CLI", cmd: "codex", need: "optional" },
      { label: "Gemini CLI", cmd: "gemini", need: "optional" },
      { label: "Kimi Code CLI", cmd: "kimi", need: "optional" },
      { label: "OpenCode", cmd: "opencode", need: "optional" },
      { label: "Hermes Agent", cmd: "hermes", need: "optional" },
      { label: "DeepSeek Harness", cmd: "dsh", need: "optional" },
      { label: "Prime Agent", cmd: "prime-agent", need: "optional" },
      { label: "Cursor CLI", cmd: "cursor-agent", need: "optional" },
    ],
  ],
];

const NODE_MIN = 22;

/** Find `cmd` on PATH without running it. */
export function which(cmd: string, path = process.env.PATH ?? ""): string | null {
  const exts = process.platform === "win32" ? (process.env.PATHEXT ?? ".EXE;.CMD").split(";") : [""];
  for (const dir of path.split(delimiter).filter(Boolean)) {
    for (const ext of exts) {
      const p = join(dir, cmd + ext);
      try {
        accessSync(p, constants.X_OK);
        return p;
      } catch {
        // keep looking
      }
    }
  }
  return null;
}

function version(cmd: string): string {
  const out = spawnSync(cmd, ["--version"], { encoding: "utf-8", timeout: 5_000 });
  return (out.stdout || out.stderr || "").split("\n")[0]?.trim() ?? "";
}

export interface DoctorResult {
  lines: string[];
  missing: number;
  problems: number;
}

export function doctor(root: string, opts: { tools?: boolean } = {}): DoctorResult {
  const lines: string[] = [];
  let missing = 0;
  let problems = 0;
  const row = (mark: string, label: string, note: string) =>
    lines.push(`  ${mark} ${label.padEnd(22)} ${note}`.trimEnd());

  if (opts.tools ?? true) {
    lines.push("Runtime");
    const major = Number(process.versions.node.split(".")[0]);
    if (major >= NODE_MIN) row("✓", `Node.js ${NODE_MIN}+`, process.version);
    else {
      row("✗", `Node.js ${NODE_MIN}+`, `${process.version} is too old`);
      missing++;
    }
    for (const [group, tools] of GROUPS) {
      lines.push(group);
      for (const t of tools) {
        if (which(t.cmd)) row("✓", t.label, version(t.cmd));
        else {
          row(t.need === "required" ? "✗" : "·", t.label, `not found (${t.need})`);
          if (t.need === "required") missing++;
        }
      }
    }
    if (which("gh")) {
      const auth = spawnSync("gh", ["auth", "status"], { encoding: "utf-8", timeout: 10_000 });
      lines.push(auth.status === 0 ? "  ✓ gh is logged in" : "  ✗ gh is not logged in: run 'gh auth login'");
    }
    lines.push("");
  }

  lines.push(`Project (${root})`);
  const bad = (label: string, note: string) => {
    row("✗", label, note);
    problems++;
  };
  existsSync(join(root, "AGENTS.md")) ? row("✓", "AGENTS.md", "") : bad("AGENTS.md", "missing: run install.sh --project");
  if (!existsSync(join(root, "memory", "INDEX.md"))) bad("memory/INDEX.md", "missing: run install.sh --project");
  else {
    const idx = buildIndex(root);
    idx.changed ? bad("memory/INDEX.md", "out of date: run memskills index") : row("✓", "memory/INDEX.md", "up to date");
  }
  const skills = join(root, ".agents", "skills");
  if (existsSync(skills)) {
    const n = readdirSync(skills, { withFileTypes: true }).filter((d) => d.isDirectory()).length;
    row("✓", ".agents/skills", `${n} skills`);
  } else row("·", ".agents/skills", "none (optional)");
  const link = join(root, ".claude", "skills");
  if (existsSync(join(root, ".claude"))) {
    let target: string | null = null;
    try {
      if (lstatSync(link).isSymbolicLink()) target = readlinkSync(link);
    } catch {
      // missing
    }
    target === "../.agents/skills"
      ? row("✓", ".claude/skills", "-> ../.agents/skills")
      : bad(".claude/skills", "should be a symlink to ../.agents/skills");
  }
  const r = lint(root);
  r.errors.length
    ? bad("memory lint", `${r.errors.length} errors, ${r.warnings.length} warnings: run memskills lint`)
    : row("✓", "memory lint", `0 errors, ${r.warnings.length} warnings`);

  lines.push("");
  if (missing) lines.push(`${missing} required tool(s) missing: see PREREQUISITES.md`);
  if (problems) lines.push(`${problems} project problem(s) found.`);
  if (!missing && !problems) lines.push("All required tools present and the project looks healthy.");
  return { lines, missing, problems };
}
