import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildIndex } from "../src/index-md.js";
import { main } from "../src/cli.js";
import { Repo, TODAY, episode, knowledge } from "./helpers.js";

describe("index", () => {
  const repo = new Repo();

  it("the fresh template is already up to date", () => {
    assert.equal(buildIndex(repo.root, TODAY).changed, false);
  });

  it("adds new files, keeps hand-written text, and passes the lint", () => {
    const idx = repo.read("memory/INDEX.md").replace("## Knowledge", "Intro written by a human.\n\n## Knowledge");
    repo.write("memory/INDEX.md", idx);
    repo.write("memory/knowledge/auth.md", knowledge("auth", "2026-11-20"));
    repo.write("memory/episodes/2026-11-28-first.md", episode());
    repo.write(
      "memory/episodes/2026-11-29-second.md",
      episode().replace("verified:", "consolidated: true\nverified:"),
    );
    assert.equal(repo.lint().errors.length > 0, true);

    const { text, changed } = buildIndex(repo.root, TODAY);
    assert.equal(changed, true);
    repo.write("memory/INDEX.md", text);
    assert.deepEqual(repo.lint().errors, []);
    assert.match(text, /Intro written by a human\./);
    assert.match(text, /<!-- - \[knowledge\/<topic>\.md\]/); // template comments survive
    assert.match(text, /- \[knowledge\/auth\.md\]\(knowledge\/auth\.md\): auth \(verified 2026-11-20\)/);
    // Hand-written descriptions win over the frontmatter summary.
    assert.match(text, /corrections\.md\): What models tend to get wrong/);
    // Newest episode first.
    assert.ok(text.indexOf("2026-11-29-second") < text.indexOf("2026-11-28-first"));
    assert.ok(text.trimEnd().endsWith("2 knowledge files · 2 episodes (1 unconsolidated) · last consolidated: never"));
    assert.equal(buildIndex(repo.root, TODAY).changed, false); // idempotent
  });

  it("drops deleted files and keeps 'last consolidated'", () => {
    repo.write(
      "memory/INDEX.md",
      repo
        .read("memory/INDEX.md")
        .replace("## Knowledge\n", "## Knowledge\n- [knowledge/gone.md](knowledge/gone.md): gone\n")
        .replace("last consolidated: never", "last consolidated: 2026-11-01"),
    );
    const { text } = buildIndex(repo.root, TODAY);
    assert.doesNotMatch(text, /gone\.md/);
    assert.match(text, /last consolidated: 2026-11-01\n$/);
  });

  it("lists only the latest 15 episodes", () => {
    for (let d = 1; d <= 20; d++) {
      repo.write(`memory/episodes/2026-11-${String(d).padStart(2, "0")}-e.md`, episode());
    }
    const { text } = buildIndex(repo.root, TODAY);
    assert.equal((text.match(/^- \[episodes\//gm) ?? []).length, 15);
    assert.doesNotMatch(text, /2026-11-05-e/);
    assert.match(text, /2026-11-06-e/);
  });
});

describe("cli", () => {
  const repo = new Repo();
  const run = (...args: string[]) => {
    const out: string[] = [];
    const code = main(args, (s) => out.push(s), (s) => out.push(s));
    return { code, out: out.join("\n") };
  };

  it("index --check fails when stale, index fixes it", () => {
    repo.write("memory/knowledge/auth.md", knowledge("auth"));
    assert.equal(run("index", "--check", "--root", repo.root).code, 1);
    assert.equal(run("index", "--root", repo.root).code, 0);
    assert.equal(run("index", "--check", "--root", repo.root).code, 0);
  });

  it("lint exit codes and --json", () => {
    assert.equal(run("lint", "--root", repo.root).code, 0);
    repo.write("memory/knowledge/auth.md", knowledge("auth"));
    const r = run("lint", "--json", "--root", repo.root);
    assert.equal(r.code, 1);
    assert.ok(JSON.parse(r.out).errors.length > 0);
  });

  it("doctor --no-tools checks the project only", () => {
    const r = run("doctor", "--no-tools", "--root", repo.root);
    assert.equal(r.code, 0, r.out);
    assert.doesNotMatch(r.out, /Core tools/);
    assert.match(r.out, /memory lint/);
  });

  it("unknown commands and flags exit 2", () => {
    assert.equal(run("nope").code, 2);
    assert.equal(run("lint", "--bogus").code, 2);
    assert.equal(run().code, 2);
    assert.equal(run("--help").code, 0);
  });
});
