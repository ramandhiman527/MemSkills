// Port of scripts/test_memory_lint.py (PR #4). Same cases, same expectations, so the
// TypeScript lint and templates/project/memory/lint.py stay in step.

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { dueReport, followups } from "../src/lint.js";
import { Report, addDays, today } from "../src/util.js";
import { EPISODE_LINE, Repo, TODAY, episode, has, knowledge } from "./helpers.js";

const hasGit = spawnSync("git", ["--version"]).status === 0;

describe("template", () => {
  const repo = new Repo();
  it("fresh template has no errors", () => {
    const r = repo.lint();
    assert.deepEqual(r.errors, []);
    assert.ok(has(r.warnings, "template not filled in"));
  });
  it("fresh template has nothing due", () => {
    assert.equal(dueReport(repo.root, TODAY), "");
  });
});

describe("semantic", () => {
  const repo = new Repo();
  it("unlisted knowledge file fails", () => {
    repo.write("memory/knowledge/auth.md", knowledge("auth"));
    const r = repo.lint();
    assert.ok(has(r.errors, "missing knowledge/auth.md"));
    assert.ok(has(r.errors, "Stats says 1 knowledge files, found 2"));
  });
  it("stale, future and invalid dates", () => {
    repo.addKnowledge("old");
    repo.write("memory/knowledge/old.md", knowledge("old", "2026-01-01"));
    assert.ok(has(repo.lint().warnings, "over 60 days old"));
    repo.write("memory/knowledge/old.md", knowledge("old", "2099-01-01"));
    assert.ok(has(repo.lint().errors, "in the future"));
    repo.write("memory/knowledge/old.md", knowledge("old", "soon"));
    assert.ok(has(repo.lint().errors, "not a YYYY-MM-DD date"));
    repo.write("memory/knowledge/old.md", knowledge("old", "2026-02-30"));
    assert.ok(has(repo.lint().errors, "not a YYYY-MM-DD date"));
  });
  it("fact checks", () => {
    repo.write("src/auth.ts", "export const TTL = 30 * DAY;\n");
    repo.addKnowledge(
      "auth",
      '- TTL is 30 days. [check: src/auth.ts contains "30 * DAY"]\n' +
        "- Auth lives in src. [check: src/auth.ts exists]\n" +
        '- Example. [check: <path> contains "<text>"]\n',
    );
    assert.deepEqual(repo.lint().errors, []);
    repo.write("src/auth.ts", "export const TTL = 7 * DAY;\n");
    assert.ok(has(repo.lint().errors, "no longer contains"));
  });
  it("fact check cannot escape the repo or run commands", () => {
    repo.addKnowledge("x", '- a [check: ../../etc/passwd contains "root"]\n- b [check: $(touch pwned) exists]\n');
    const errors = repo.lint().errors;
    assert.ok(has(errors, "outside the repo"), errors.join("\n"));
    assert.ok(has(errors, "$(touch pwned)"), errors.join("\n")); // rejected, not run
    assert.ok(!existsSync(join(repo.root, "pwned")));
  });
  it("checks in code are documentation", () => {
    repo.addKnowledge("x", "Use a `[check: …]` per fact.\n```\n- a [check: nope exists]\n```\n");
    assert.deepEqual(repo.lint().errors, []);
  });
  it("bad check form", () => {
    repo.addKnowledge("x", "- a [check: rm -rf /]\n");
    assert.ok(has(repo.lint().errors, "bad check"));
  });
});

describe("episodic", () => {
  const repo = new Repo();
  const withEpisodeListed = () => {
    const idx = repo.read("memory/INDEX.md");
    repo.write(
      "memory/INDEX.md",
      idx
        .replace("## Recent episodes (latest 15)\n", "## Recent episodes (latest 15)\n" + EPISODE_LINE)
        .replace("0 episodes", "1 episodes (1 unconsolidated)"),
    );
  };
  it("valid episode", () => {
    withEpisodeListed();
    repo.write("memory/episodes/2026-11-29-a.md", episode("sim"));
    assert.deepEqual(repo.lint().errors, []);
  });
  it("bad env and missing sections", () => {
    withEpisodeListed();
    repo.write("memory/episodes/2026-11-29-a.md", episode("gazebo", "## Goal\nx\n"));
    const r = repo.lint();
    assert.ok(has(r.errors, "env 'gazebo'"));
    assert.ok(has(r.warnings, "missing '## Outcome'"));
  });
  it("long episode warns", () => {
    withEpisodeListed();
    const body = "## Goal\n## Outcome\n## What failed\n" + "- line\n".repeat(50);
    repo.write("memory/episodes/2026-11-29-a.md", episode("", body));
    assert.ok(has(repo.lint().warnings, "keep episodes under"));
  });
  it("consolidated changes stats", () => {
    withEpisodeListed();
    repo.write("memory/episodes/2026-11-29-a.md", episode().replace("verified:", "consolidated: true\nverified:"));
    assert.ok(has(repo.lint().errors, "1 unconsolidated, found 0"));
  });
  it("bad file name", () => {
    repo.write("memory/episodes/notes.md", episode());
    assert.ok(has(repo.lint().errors, "must be named YYYY-MM-DD-<slug>.md"));
  });
});

describe("working", () => {
  const repo = new Repo();
  const now = (status: string, updated: string) => {
    const text = repo.read("notes/now.md").replace("status: idle", `status: ${status}`);
    repo.write("notes/now.md", text.replace("updated: <YYYY-MM-DD HH:MM>", `updated: ${updated}`));
  };
  it("active now.md is shown at session start", () => {
    now("active", "2026-11-29 10:00");
    assert.deepEqual(repo.lint().errors, []);
    assert.match(dueReport(repo.root, TODAY), /WORKING MEMORY/);
  });
  it("abandoned now.md warns", () => {
    now("active", "2026-11-20 10:00");
    assert.ok(has(repo.lint().warnings, "not updated since"));
  });
  it("bad status fails", () => {
    now("busy", "2026-11-29 10:00");
    assert.ok(has(repo.lint().errors, "status 'busy'"));
  });
});

describe("session", () => {
  const repo = new Repo();
  it("undistilled old log warns and is due", () => {
    const log = "---\ntype: session\nstarted: 2026-11-27\ndistilled: no\n---\n- 10:00 [goal] x\n";
    repo.write("notes/sessions/2026-11-27-x.md", log);
    assert.ok(has(repo.lint().warnings, "not distilled"));
    assert.match(dueReport(repo.root, TODAY), /NOT YET DISTILLED/);
  });
  it("distilled log is quiet", () => {
    const log = "---\ntype: session\nstarted: 2026-11-27\ndistilled: episodes/a.md\n---\n";
    repo.write("notes/sessions/2026-11-27-x.md", log);
    assert.ok(!has(repo.lint().warnings, "not distilled"));
  });
});

describe("prospective", () => {
  const repo = new Repo();
  const items = (...lines: string[]) => repo.write("notes/followups.md", "# Follow-ups\n\n" + lines.join("\n") + "\n");
  it("date triggers", () => {
    items(
      "- [ ] due today | when: 2026-11-29 | owner: me",
      "- [ ] not yet | when: 2026-12-25",
      "- [x] done | when: 2026-01-01",
      "- [ ] very late | when: 2026-10-01",
      "- [ ] bad | when: someday",
    );
    const due = followups(repo.root, new Report(), TODAY).map(([t]) => t);
    assert.deepEqual(due, ["due today", "very late"]);
    const r = repo.lint();
    assert.ok(has(r.warnings, "overdue"));
    assert.ok(has(r.warnings, "'someday' is not"));
  });
  it("changed trigger uses git", { skip: !hasGit && "git not installed" }, () => {
    const run = (...args: string[]) => {
      const out = spawnSync("git", args, { cwd: repo.root });
      assert.equal(out.status, 0, String(out.stderr));
    };
    run("init", "-q");
    repo.write("config/calibration/cam.yaml", "fx: 1\n");
    run("add", "-A");
    run("-c", "user.name=t", "-c", "user.email=t@t", "commit", "-qm", "c");
    const yesterday = addDays(today(), -1);
    items(
      `- [ ] recalibrate | changed: config/calibration/** | added: ${yesterday}`,
      `- [ ] other | changed: docs/** | added: ${yesterday}`,
      "- [ ] no date | changed: src/**",
    );
    const due = followups(repo.root, new Report(), today());
    assert.deepEqual(
      due.map(([t]) => t),
      ["recalibrate"],
    );
    assert.ok(has(repo.lint(today()).warnings, "needs 'added:"));
  });
});

describe("procedural", () => {
  const repo = new Repo();
  it("long AGENTS.md warns", () => {
    repo.write("AGENTS.md", "x\n".repeat(200));
    assert.ok(has(repo.lint().warnings, "AGENTS.md: 200 lines"));
  });
  it("project skill is checked", () => {
    repo.write(".agents/skills/my-skill/SKILL.md", "---\nname: other\ndescription: d\n---\n!`ls`\n");
    const errors = repo.lint().errors;
    assert.ok(has(errors, "must equal folder name"));
    assert.ok(has(errors, "without a `|| fallback`"));
  });
});

describe("cache", () => {
  const repo = new Repo();
  it("committed cache warns", { skip: !hasGit && "git not installed" }, () => {
    spawnSync("git", ["init", "-q"], { cwd: repo.root });
    repo.write("memory/.cache/index.db", "x");
    spawnSync("git", ["add", "-f", "memory/.cache/index.db"], { cwd: repo.root });
    assert.ok(has(repo.lint().warnings, "memory/.cache/ is committed"));
  });
});

describe("parity with the Python lint", () => {
  // Runs templates/project/memory/lint.py on the same tree when it exists (after PR #4),
  // or the file named by MEMSKILLS_PY_LINT.
  const repo = new Repo();
  const py = process.env.MEMSKILLS_PY_LINT ?? join(import.meta.dirname, "..", "..", "..", "templates", "project", "memory", "lint.py");
  const hasPy = existsSync(py) && spawnSync("python3", ["--version"]).status === 0;
  it("same errors and warnings on a messy repo", { skip: !hasPy && "lint.py or python3 not available" }, () => {
    repo.write("memory/knowledge/auth.md", knowledge("auth", "2099-01-01", "- [check: gone.ts exists]\n"));
    repo.write("memory/episodes/2026-11-29-a.md", episode("gazebo", "## Goal\n"));
    repo.write("notes/followups.md", "- [ ] bad | when: someday\n");
    writeFileSync(join(repo.root, "AGENTS.md"), "x\n".repeat(200));
    const out = spawnSync("python3", ["-I", py, "--root", repo.root], { encoding: "utf-8" });
    const pyLines = out.stdout.split("\n").filter((l) => /^(warn|FAIL) {2}/.test(l));
    const r = repo.lint(today());
    const tsLines = [...r.warnings.map((w) => `warn  ${w}`), ...r.errors.map((e) => `FAIL  ${e}`)];
    assert.ok(pyLines.length >= 5, out.stdout + out.stderr);
    assert.deepEqual(tsLines, pyLines);
  });
});
