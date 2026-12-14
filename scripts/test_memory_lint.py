"""Tests for templates/project/memory/lint.py, the memory lint MemSkills installs into projects.

Run: python3 -m unittest discover -s scripts -p "test_*.py"
"""

from __future__ import annotations

import importlib.util
import shutil
import subprocess
import sys
import tempfile
import unittest
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TEMPLATE = ROOT / "templates" / "project"
spec = importlib.util.spec_from_file_location("memlint", TEMPLATE / "memory" / "lint.py")
memlint = importlib.util.module_from_spec(spec)
spec.loader.exec_module(memlint)  # type: ignore[union-attr]

TODAY = date(2026, 11, 29)
EPISODE_LINE = "- [episodes/2026-11-29-a.md](episodes/2026-11-29-a.md): s\n"


def knowledge(name: str, verified: str = "2026-11-29", body: str = "") -> str:
    return (
        f"---\ntype: knowledge\ntopic: {name}\nsummary: {name}\nverified: {verified}\n---\n{body}"
    )


def episode(env: str = "", body: str | None = None) -> str:
    extra = f"env: {env}\n" if env else ""
    if body is None:
        body = "## Goal\ng\n## Outcome\no\n## What failed and why\nf\n"
    return f"---\ntype: episode\ntopic: t\nsummary: s\nverified: 2026-11-29\n{extra}---\n{body}"


class Repo(unittest.TestCase):
    """Each test gets a fresh copy of the project template."""

    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name) / "proj"
        shutil.copytree(TEMPLATE, self.root)

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def write(self, rel: str, text: str) -> Path:
        p = self.root / rel
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(text, encoding="utf-8")
        return p

    def lint(self, today: date = TODAY):
        return memlint.lint(self.root, today=today)

    def add_knowledge(self, name: str, body: str = "") -> None:
        """A knowledge file, properly listed in INDEX.md with the Stats count bumped."""
        self.write(f"memory/knowledge/{name}.md", knowledge(name, body=body))
        idx = self.root / "memory" / "INDEX.md"
        n = len([p for p in (self.root / "memory/knowledge").glob("*.md") if p.name != "README.md"])
        text = idx.read_text().replace(
            "## Knowledge\n",
            f"## Knowledge\n- [knowledge/{name}.md](knowledge/{name}.md): {name}\n",
        )
        lines = [ln for ln in text.splitlines() if "knowledge file" not in ln]
        idx.write_text("\n".join(lines) + f"\n{n} knowledge files · 0 episodes\n")

    def assertClean(self, r) -> None:
        self.assertEqual(r.errors, [], r.errors)


class Template(Repo):
    def test_fresh_template_has_no_errors(self):
        r = self.lint()
        self.assertClean(r)
        self.assertTrue(any("template not filled in" in w for w in r.warnings))

    def test_fresh_template_has_nothing_due(self):
        self.assertEqual(memlint.due_report(self.root, TODAY), "")


class Semantic(Repo):
    def test_unlisted_knowledge_file_fails(self):
        self.write("memory/knowledge/auth.md", knowledge("auth"))
        r = self.lint()
        self.assertTrue(any("missing knowledge/auth.md" in e for e in r.errors))
        self.assertTrue(any("Stats says 1 knowledge files, found 2" in e for e in r.errors))

    def test_stale_and_future_dates(self):
        self.add_knowledge("old")
        self.write("memory/knowledge/old.md", knowledge("old", verified="2026-01-01"))
        self.assertTrue(any("over 60 days old" in w for w in self.lint().warnings))
        self.write("memory/knowledge/old.md", knowledge("old", verified="2099-01-01"))
        self.assertTrue(any("in the future" in e for e in self.lint().errors))
        self.write("memory/knowledge/old.md", knowledge("old", verified="soon"))
        self.assertTrue(any("not a YYYY-MM-DD date" in e for e in self.lint().errors))

    def test_fact_checks(self):
        self.write("src/auth.ts", "export const TTL = 30 * DAY;\n")
        self.add_knowledge(
            "auth",
            '- TTL is 30 days. [check: src/auth.ts contains "30 * DAY"]\n'
            "- Auth lives in src. [check: src/auth.ts exists]\n"
            '- Example. [check: <path> contains "<text>"]\n',
        )
        self.assertClean(self.lint())
        self.write("src/auth.ts", "export const TTL = 7 * DAY;\n")
        r = self.lint()
        self.assertTrue(any("no longer contains" in e for e in r.errors), r.errors)

    def test_fact_check_cannot_escape_repo_or_run_commands(self):
        self.add_knowledge(
            "x",
            '- a [check: ../../etc/passwd contains "root"]\n- b [check: $(touch pwned) exists]\n',
        )
        errors = self.lint().errors
        self.assertTrue(any("outside the repo" in e for e in errors), errors)
        self.assertTrue(any("$(touch pwned)" in e for e in errors), errors)  # rejected, not run
        self.assertFalse((self.root / "pwned").exists())

    def test_checks_in_code_are_documentation(self):
        self.add_knowledge(
            "x", "Use a `[check: …]` per fact.\n```\n- a [check: nope exists]\n```\n"
        )
        self.assertClean(self.lint())

    def test_bad_check_form(self):
        self.add_knowledge("x", "- a [check: rm -rf /]\n")
        self.assertTrue(any("bad check" in e for e in self.lint().errors))


class Episodic(Repo):
    def setUp(self) -> None:
        super().setUp()
        idx = self.root / "memory" / "INDEX.md"
        idx.write_text(
            idx.read_text()
            .replace(
                "## Recent episodes (latest 15)\n",
                "## Recent episodes (latest 15)\n" + EPISODE_LINE,
            )
            .replace("0 episodes", "1 episodes (1 unconsolidated)")
        )

    def test_valid_episode(self):
        self.write("memory/episodes/2026-11-29-a.md", episode(env="sim"))
        self.assertClean(self.lint())

    def test_bad_env_and_missing_sections(self):
        self.write("memory/episodes/2026-11-29-a.md", episode(env="gazebo", body="## Goal\nx\n"))
        r = self.lint()
        self.assertTrue(any("env 'gazebo'" in e for e in r.errors))
        self.assertTrue(any("missing '## Outcome'" in w for w in r.warnings))

    def test_long_episode_warns(self):
        body = "## Goal\n## Outcome\n## What failed\n" + "- line\n" * 50
        self.write("memory/episodes/2026-11-29-a.md", episode(body=body))
        self.assertTrue(any("keep episodes under" in w for w in self.lint().warnings))

    def test_consolidated_changes_stats(self):
        self.write(
            "memory/episodes/2026-11-29-a.md",
            episode().replace("verified:", "consolidated: true\nverified:"),
        )
        self.assertTrue(any("1 unconsolidated, found 0" in e for e in self.lint().errors))


class Working(Repo):
    def now(self, status: str, updated: str) -> None:
        text = (self.root / "notes/now.md").read_text()
        text = text.replace("status: idle", f"status: {status}")
        self.write(
            "notes/now.md", text.replace("updated: <YYYY-MM-DD HH:MM>", f"updated: {updated}")
        )

    def test_active_now_is_shown_at_session_start(self):
        self.now("active", "2026-11-29 10:00")
        self.assertClean(self.lint())
        self.assertIn("WORKING MEMORY", memlint.due_report(self.root, TODAY))

    def test_abandoned_now_warns(self):
        self.now("active", "2026-11-20 10:00")
        self.assertTrue(any("not updated since" in w for w in self.lint().warnings))

    def test_bad_status_fails(self):
        self.now("busy", "2026-11-29 10:00")
        self.assertTrue(any("status 'busy'" in e for e in self.lint().errors))


class Session(Repo):
    def test_undistilled_old_log_warns_and_is_due(self):
        log = "---\ntype: session\nstarted: 2026-11-27\ndistilled: no\n---\n- 10:00 [goal] x\n"
        self.write("notes/sessions/2026-11-27-x.md", log)
        self.assertTrue(any("not distilled" in w for w in self.lint().warnings))
        self.assertIn("NOT YET DISTILLED", memlint.due_report(self.root, TODAY))

    def test_distilled_log_is_quiet(self):
        log = "---\ntype: session\nstarted: 2026-11-27\ndistilled: episodes/a.md\n---\n"
        self.write("notes/sessions/2026-11-27-x.md", log)
        self.assertFalse(any("not distilled" in w for w in self.lint().warnings))


class Prospective(Repo):
    def followups(self, *items: str) -> None:
        self.write("notes/followups.md", "# Follow-ups\n\n" + "\n".join(items) + "\n")

    def test_date_triggers(self):
        self.followups(
            "- [ ] due today | when: 2026-11-29 | owner: me",
            "- [ ] not yet | when: 2026-12-25",
            "- [x] done | when: 2026-01-01",
            "- [ ] very late | when: 2026-10-01",
            "- [ ] bad | when: someday",
        )
        due = [t for t, _ in memlint.followups(self.root, memlint.Report(), TODAY)]
        self.assertEqual(due, ["due today", "very late"])
        r = self.lint()
        self.assertTrue(any("overdue" in w for w in r.warnings))
        self.assertTrue(any("'someday' is not" in w for w in r.warnings))

    def test_changed_trigger_uses_git(self):
        if shutil.which("git") is None:
            self.skipTest("git not installed")
        run = {"cwd": self.root, "check": True, "capture_output": True}
        subprocess.run(["git", "init", "-q"], **run)
        self.write("config/calibration/cam.yaml", "fx: 1\n")
        subprocess.run(["git", "add", "-A"], **run)
        subprocess.run(
            ["git", "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-qm", "c"], **run
        )
        yesterday = (date.today() - timedelta(days=1)).isoformat()
        self.followups(
            f"- [ ] recalibrate | changed: config/calibration/** | added: {yesterday}",
            f"- [ ] other | changed: docs/** | added: {yesterday}",
            "- [ ] no date | changed: src/**",
        )
        due = memlint.followups(self.root, memlint.Report(), date.today())
        self.assertEqual([t for t, _ in due], ["recalibrate"])
        self.assertTrue(any("needs 'added:" in w for w in self.lint(date.today()).warnings))


class Procedural(Repo):
    def test_long_agents_md_warns(self):
        self.write("AGENTS.md", "x\n" * 200)
        self.assertTrue(any("AGENTS.md: 200 lines" in w for w in self.lint().warnings))

    def test_project_skill_is_checked(self):
        self.write(
            ".agents/skills/my-skill/SKILL.md", "---\nname: other\ndescription: d\n---\n!`ls`\n"
        )
        errors = self.lint().errors
        self.assertTrue(any("must equal folder name" in e for e in errors))
        self.assertTrue(any("without a `|| fallback`" in e for e in errors))


class Cache(Repo):
    def test_committed_cache_warns(self):
        if shutil.which("git") is None:
            self.skipTest("git not installed")
        subprocess.run(["git", "init", "-q"], cwd=self.root, check=True)
        self.write("memory/.cache/index.db", "x")
        subprocess.run(["git", "add", "-f", "memory/.cache/index.db"], cwd=self.root, check=True)
        self.assertTrue(any("memory/.cache/ is committed" in w for w in self.lint().warnings))


class NoYaml(Repo):
    """The lint must work without PyYAML (stdlib only)."""

    def test_fallback_parser(self):
        saved = sys.modules.get("yaml")
        sys.modules["yaml"] = None  # type: ignore[assignment]
        try:
            text = (
                (self.root / "notes/now.md").read_text().replace("status: idle", "status: active")
            )
            self.write("notes/now.md", text.replace("<YYYY-MM-DD HH:MM>", "2026-11-29 09:00"))
            self.assertClean(self.lint())
            self.assertIn("WORKING MEMORY", memlint.due_report(self.root, TODAY))
        finally:
            if saved is None:
                sys.modules.pop("yaml", None)
            else:
                sys.modules["yaml"] = saved


if __name__ == "__main__":
    unittest.main()
