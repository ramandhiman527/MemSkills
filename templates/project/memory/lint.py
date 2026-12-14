#!/usr/bin/env python3
"""MemSkills memory lint. Standard library only, so it runs in any repo and under any agent.

    python3 memory/lint.py           check all memory types; exit 1 on errors
    python3 memory/lint.py --due     print what needs attention now (run at session start)

It checks the eight memory types in MemSkills' docs/memory-architecture.md:
working (notes/now.md), session (notes/sessions/), semantic (memory/knowledge/ and its
[check: ...] facts), episodic (memory/episodes/), procedural (AGENTS.md, .agents/skills/),
prospective (notes/followups.md), parametric (memory/knowledge/corrections.md) and cache
(memory/.cache/). A stopgap until the TypeScript `memskills lint`; keep the two in sync.
"""

from __future__ import annotations

import argparse
import fnmatch
import re
import subprocess
import sys
from datetime import date, datetime, timedelta
from pathlib import Path

STALE_DAYS = 60  # knowledge not re-verified for this long is suspect
INDEX_MAX_LINES = 60
RECENT_EPISODES = 15  # INDEX lists at least this many of the newest episodes
EPISODE_MAX_LINES = 40
AGENTS_MAX_LINES = 150
CORRECTIONS_MAX_LINES = 80
NOW_STALE_DAYS = 2  # an "active" notes/now.md untouched for this long is probably abandoned
SESSION_STALE_DAYS = 1  # a session log not distilled by then should go through `remember`
OVERDUE_DAYS = 14
ENVS = {"sim", "real", "both", "none"}
EPISODE_SECTIONS = ("## Goal", "## Outcome", "## What failed")
NOW_STATUSES = {"idle", "active", "blocked", "done"}

EPISODE_NAME = re.compile(r"^\d{4}-\d{2}-\d{2}-[a-z0-9]+(-[a-z0-9]+)*\.md$")
KEBAB = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
LINK = re.compile(r"\[[^\]]*\]\(([^)\s]+)\)")
CHECK = re.compile(r"\[check:\s*([^\]]+?)\s*\]")
CHECK_FORM = re.compile(r'^(?P<path>\S+)\s+(?:(?P<exists>exists)|contains\s+"(?P<text>[^"]+)")$')
FOLLOWUP = re.compile(r"^\s*- \[(?P<done>[ xX])\]\s+(?P<body>.+)$")


def is_placeholder(value: object) -> bool:
    return "<" in str(value) and ">" in str(value)


def as_date(value: object) -> date | None:
    """PyYAML parses `2026-11-29` to a date; the fallback parser leaves a string."""
    if isinstance(value, datetime):
        return value.date()
    if isinstance(value, date):
        return value
    try:
        return date.fromisoformat(str(value).strip()[:10])
    except ValueError:
        return None


class Report:
    def __init__(self) -> None:
        self.errors: list[str] = []
        self.warnings: list[str] = []

    def err(self, msg: str) -> None:
        self.errors.append(msg)

    def warn(self, msg: str) -> None:
        self.warnings.append(msg)


def parse_frontmatter(text: str, where: str, r: Report) -> dict:
    if not text.startswith("---\n"):
        r.err(f"{where}: missing frontmatter (file must start with ---)")
        return {}
    parts = text.split("---\n", 2)
    if len(parts) < 3:
        r.err(f"{where}: unterminated frontmatter")
        return {}
    try:
        import yaml  # type: ignore

        data = yaml.safe_load(parts[1]) or {}
        return data if isinstance(data, dict) else {}
    except ImportError:
        data = {}
        for line in parts[1].splitlines():
            m = re.match(r"^([A-Za-z_-]+):\s*(.*?)\s*(#.*)?$", line)
            if m:
                data[m.group(1)] = m.group(2).strip().strip('"')
        return data
    except Exception as e:  # noqa: BLE001
        r.err(f"{where}: invalid YAML frontmatter: {e}")
        return {}


def git(root: Path, *args: str) -> str | None:
    try:
        out = subprocess.run(
            ["git", "-C", str(root), *args], capture_output=True, text=True, timeout=10
        )
    except (OSError, subprocess.SubprocessError):
        return None
    return out.stdout if out.returncode == 0 else None


# ---------- semantic + episodic (memory/knowledge, memory/episodes) ----------

Found = dict  # folder -> [(file, frontmatter, verified date | None)]


def check_memory_files(root: Path, r: Report, today: date) -> Found:
    found: Found = {}
    for sub, kind in (("knowledge", "knowledge"), ("episodes", "episode")):
        found[sub] = []
        for f in sorted((root / "memory" / sub).glob("*.md")):
            if f.name == "README.md":
                continue
            rel = f.relative_to(root)
            text = f.read_text(encoding="utf-8")
            fm = parse_frontmatter(text, str(rel), r)
            for key in ("type", "summary", "verified"):
                if not fm.get(key):
                    r.err(f"{rel}: memory file missing '{key}'")
            if fm.get("type") and fm["type"] != kind:
                r.err(f"{rel}: type is '{fm['type']}' but files in memory/{sub}/ must be '{kind}'")
            verified = None
            raw = fm.get("verified")
            if raw and is_placeholder(raw):
                r.warn(f"{rel}: template not filled in yet (verified: {raw})")
            elif raw:
                verified = as_date(raw)
                if verified is None:
                    r.err(f"{rel}: verified '{raw}' is not a YYYY-MM-DD date")
                elif verified > today + timedelta(days=1):  # 1 day of slack: CI runs in UTC
                    r.err(f"{rel}: verified {verified} is in the future")
                elif kind == "knowledge" and (today - verified).days > STALE_DAYS:
                    r.warn(
                        f"{rel}: verified {verified} is over {STALE_DAYS} days old; "
                        "re-check it (consolidate --verify)"
                    )
            if kind == "episode":
                check_episode(f, rel, text, fm, r)
            found[sub].append((f, fm, verified))
    return found


def check_episode(f: Path, rel: Path, text: str, fm: dict, r: Report) -> None:
    if not EPISODE_NAME.match(f.name):
        r.err(f"{rel}: episode files must be named YYYY-MM-DD-<slug>.md")
    env = fm.get("env")
    if env and str(env) not in ENVS:
        r.err(f"{rel}: env '{env}' must be one of {sorted(ENVS)}")
    body = text.split("---\n", 2)[-1]
    for section in EPISODE_SECTIONS:
        if section not in body:
            r.warn(f"{rel}: missing '{section}' section")
    lines = body.strip().count("\n") + 1
    if lines > EPISODE_MAX_LINES:
        r.warn(
            f"{rel}: {lines} lines (keep episodes under {EPISODE_MAX_LINES}; facts, not narration)"
        )


def check_index(root: Path, r: Report, found: Found) -> None:
    """memory/INDEX.md is the only memory agents load up front, so it must match the files."""
    index = root / "memory" / "INDEX.md"
    if not index.exists():
        r.err("memory/INDEX.md not found")
        return
    lines = index.read_text(encoding="utf-8").splitlines()
    if len(lines) > INDEX_MAX_LINES:
        r.warn(f"memory/INDEX.md: {len(lines)} lines (keep it under {INDEX_MAX_LINES})")

    listed: dict[str, str] = {}
    for line in lines:
        for target in LINK.findall(line):
            listed[target.split("#", 1)[0]] = line

    for f, _, verified in found["knowledge"]:
        key = f"knowledge/{f.name}"
        if key not in listed:
            r.err(f"memory/INDEX.md: missing {key} (agents only find memory through the INDEX)")
            continue
        m = re.search(r"\(verified (\d{4}-\d{2}-\d{2})\)", listed[key])
        if m and verified and m.group(1) != verified.isoformat():
            r.warn(f"memory/INDEX.md: {key} listed as verified {m.group(1)}, file says {verified}")

    newest = sorted(found["episodes"], key=lambda e: e[0].name, reverse=True)[:RECENT_EPISODES]
    for f, _, _ in newest:
        if f"episodes/{f.name}" not in listed:
            r.err(f"memory/INDEX.md: missing episodes/{f.name} (list the latest {RECENT_EPISODES})")

    stats = next((ln for ln in lines if re.search(r"\d+ knowledge files?\b", ln)), None)
    if stats is None:
        r.warn("memory/INDEX.md: no Stats line ('<n> knowledge files · <n> episodes')")
        return
    if lines and stats != next(ln for ln in reversed(lines) if ln.strip()):
        r.warn("memory/INDEX.md: keep the Stats line last; it changes often (prompt-cache churn)")
    episodes = found["episodes"]
    unconsolidated = [e for e in episodes if str(e[1].get("consolidated", "")).lower() != "true"]
    for label, pattern, count in (
        ("knowledge files", r"(\d+) knowledge files?\b", len(found["knowledge"])),
        ("episodes", r"(\d+) episodes?\b", len(episodes)),
        ("unconsolidated", r"(\d+) unconsolidated\b", len(unconsolidated)),
    ):
        m = re.search(pattern, stats)
        if m and int(m.group(1)) != count:
            r.err(f"memory/INDEX.md: Stats says {m.group(1)} {label}, found {count}")


def check_facts(root: Path, r: Report) -> None:
    """Run `[check: <path> exists]` and `[check: <path> contains "<text>"]` facts.

    Declarative only, never a shell command: memory can be written from untrusted input,
    so a check must not be able to execute anything.
    """
    base = root.resolve()
    for f in sorted((root / "memory" / "knowledge").glob("*.md")):
        if f.name == "README.md":
            continue
        rel = f.relative_to(root)
        in_code = False
        for i, line in enumerate(f.read_text(encoding="utf-8").splitlines(), 1):
            if line.lstrip().startswith("```"):
                in_code = not in_code
            if in_code:
                continue
            # A check inside `code` is documentation about checks, not a check.
            for spec in CHECK.findall(re.sub(r"`[^`]*`", "", line)):
                if is_placeholder(spec):
                    continue
                m = CHECK_FORM.match(spec)
                if not m:
                    usage = '<path> exists | <path> contains "<text>"'
                    r.err(f'{rel}:{i}: bad check "{spec}" (use: {usage})')
                    continue
                target = (base / m.group("path")).resolve()
                if base != target and base not in target.parents:
                    r.err(f"{rel}:{i}: check path {m.group('path')} is outside the repo")
                elif not target.exists():
                    r.err(f"{rel}:{i}: fact check failed, {m.group('path')} is gone (stale fact?)")
                elif m.group("text"):
                    try:
                        content = target.read_text(encoding="utf-8", errors="replace")
                    except (IsADirectoryError, PermissionError):
                        content = ""
                    if m.group("text") not in content:
                        r.err(
                            f"{rel}:{i}: fact check failed, {m.group('path')} no longer contains "
                            f'"{m.group("text")}" (stale fact?)'
                        )


# ---------- procedural (AGENTS.md, skills) ----------


def check_skills(sdir: Path, root: Path, r: Report) -> list[str]:
    names: list[str] = []
    if not sdir.is_dir():
        return names
    for d in sorted(p for p in sdir.iterdir() if p.is_dir()):
        f = d / "SKILL.md"
        if not f.exists():
            r.err(f"{d.relative_to(root)}: missing SKILL.md")
            continue
        rel = f.relative_to(root)
        text = f.read_text(encoding="utf-8")
        fm = parse_frontmatter(text, str(rel), r)
        name, desc = str(fm.get("name", "")), str(fm.get("description", ""))
        if name != d.name:
            r.err(f"{rel}: name '{name}' must equal folder name '{d.name}'")
        if not KEBAB.match(d.name):
            r.err(f"{rel}: folder name must be kebab-case")
        if not desc:
            r.err(f"{rel}: description is required")
        elif len(desc) > 1024:
            r.err(f"{rel}: description is {len(desc)} chars (max 1024 for portability)")
        body_lines = text.split("---\n", 2)[-1].count("\n")
        if body_lines > 150:
            r.warn(f"{rel}: body is {body_lines} lines (aim for < 100)")
        for i, line in enumerate(text.splitlines(), 1):
            if re.match(r"^\s*!`", line) and "||" not in line and "| tail" not in line:
                r.err(f"{rel}:{i}: dynamic !`cmd` without a `|| fallback` can abort the skill")
        names.append(d.name)
    return names


def check_agents_md(root: Path, r: Report) -> None:
    f = root / "AGENTS.md"
    if f.exists():
        n = len(f.read_text(encoding="utf-8").splitlines())
        if n > AGENTS_MAX_LINES:
            r.warn(f"AGENTS.md: {n} lines (keep it under {AGENTS_MAX_LINES}; move detail to docs/)")


# ---------- parametric (corrections.md) and cache ----------


def check_corrections(root: Path, r: Report) -> None:
    f = root / "memory" / "knowledge" / "corrections.md"
    if f.exists():
        n = len(f.read_text(encoding="utf-8").splitlines())
        if n > CORRECTIONS_MAX_LINES:
            r.warn(f"{f.relative_to(root)}: {n} lines; recall reads it every time, keep it short")


def check_cache(root: Path, r: Report) -> None:
    tracked = git(root, "ls-files", "memory/.cache")
    if tracked and tracked.strip():
        r.warn("memory/.cache/ is committed; derived caches must stay out of git (rebuild them)")


# ---------- working, session, prospective (notes/) ----------


def read_simple_frontmatter(f: Path) -> dict:
    return parse_frontmatter(f.read_text(encoding="utf-8"), str(f), Report())


def now_state(root: Path, today: date) -> tuple[dict, bool] | None:
    f = root / "notes" / "now.md"
    if not f.exists():
        return None
    fm = read_simple_frontmatter(f)
    updated = as_date(fm.get("updated", "")) if not is_placeholder(fm.get("updated", "")) else None
    stale = (
        str(fm.get("status", "")) in ("active", "blocked")
        and updated is not None
        and (today - updated).days > NOW_STALE_DAYS
    )
    return fm, stale


def check_now(root: Path, r: Report, today: date) -> None:
    state = now_state(root, today)
    if state is None:
        return
    fm, stale = state
    status = str(fm.get("status", ""))
    if status and not is_placeholder(status) and status not in NOW_STATUSES:
        r.err(f"notes/now.md: status '{status}' must be one of {sorted(NOW_STATUSES)}")
    if stale:
        r.warn(
            f"notes/now.md: status {status} but not updated since {fm.get('updated')}; "
            "resume it, or run remember and set status: done"
        )


def undistilled_sessions(root: Path, today: date) -> list[tuple[Path, bool]]:
    out = []
    for f in sorted((root / "notes" / "sessions").glob("*.md")):
        if f.name == "README.md":
            continue
        fm = read_simple_frontmatter(f)
        if str(fm.get("distilled", "no")).lower() in ("no", "false", ""):
            started = as_date(fm.get("started", "")) or as_date(f.name[:10])
            old = started is not None and (today - started).days >= SESSION_STALE_DAYS
            out.append((f, old))
    return out


def check_sessions(root: Path, r: Report, today: date) -> None:
    for f, old in undistilled_sessions(root, today):
        if old:
            r.warn(
                f"{f.relative_to(root)}: not distilled yet; run remember to turn it into an episode"
            )


def followups(root: Path, r: Report, today: date) -> list[tuple[str, str]]:
    """Open items in notes/followups.md that are due now, as (item, reason)."""
    f = root / "notes" / "followups.md"
    if not f.exists():
        return []
    due: list[tuple[str, str]] = []
    changed_cache: dict[str, set[str] | None] = {}
    for i, line in enumerate(f.read_text(encoding="utf-8").splitlines(), 1):
        m = FOLLOWUP.match(line)
        if not m or m.group("done") != " " or is_placeholder(m.group("body")):
            continue
        task, *fields = [p.strip() for p in m.group("body").split(" | ")]
        meta = dict(p.split(":", 1) for p in fields if ":" in p)
        meta = {k.strip(): v.strip() for k, v in meta.items()}
        where = f"notes/followups.md:{i}"
        if "when" in meta:
            when = as_date(meta["when"])
            if when is None:
                r.warn(f"{where}: when '{meta['when']}' is not a YYYY-MM-DD date")
            elif when <= today:
                late = (today - when).days
                due.append((task, f"due {when}" + (f", {late} days overdue" if late else "")))
                if late > OVERDUE_DAYS:
                    r.warn(
                        f"{where}: '{task}' is {late} days overdue; do it, re-date it or drop it"
                    )
        if "changed" in meta:
            added = as_date(meta.get("added", ""))
            if added is None:
                r.warn(f"{where}: 'changed:' needs 'added: YYYY-MM-DD' to know since when")
                continue
            key = added.isoformat()
            if key not in changed_cache:
                # A bare date in --since means that date at the current time; pin it to midnight.
                since = f"--since={key} 00:00:00"
                log = git(root, "log", since, "--name-only", "--pretty=format:")
                changed_cache[key] = None if log is None else {p for p in log.splitlines() if p}
            files = changed_cache[key]
            hits = sorted(p for p in (files or ()) if fnmatch.fnmatch(p, meta["changed"]))
            if hits:
                due.append((task, f"{meta['changed']} changed since {key} ({hits[0]}…)"))
    return due


# ---------- entry points ----------


def lint(root: Path, today: date | None = None, skills: bool = True) -> Report:
    today = today or date.today()
    r = Report()
    found = check_memory_files(root, r, today)
    check_index(root, r, found)
    check_facts(root, r)
    check_corrections(root, r)
    check_cache(root, r)
    check_agents_md(root, r)
    if skills:
        check_skills(root / ".agents" / "skills", root, r)
    check_now(root, r, today)
    check_sessions(root, r, today)
    followups(root, r, today)
    return r


def due_report(root: Path, today: date | None = None) -> str:
    """Short, plain text for the start of a session: what to pick up and what is due."""
    today = today or date.today()
    out: list[str] = []
    state = now_state(root, today)
    if state and str(state[0].get("status", "")) in ("active", "blocked"):
        lines = (root / "notes" / "now.md").read_text(encoding="utf-8").splitlines()
        out.append(f"WORKING MEMORY (notes/now.md, {state[0].get('status')}):")
        text = re.sub(r"<!--.*?-->", "", "\n".join(lines[:30]), flags=re.S)
        out += ["  " + ln for ln in text.splitlines() if ln.strip() and ln.strip() != "---"]
    items = followups(root, Report(), today)
    if items:
        out.append("DUE FOLLOW-UPS (notes/followups.md):")
        out += [f"  - {task} ({why})" for task, why in items[:10]]
    sessions = [f for f, _ in undistilled_sessions(root, today)]
    if sessions:
        out.append("SESSION LOGS NOT YET DISTILLED (run remember):")
        out += [f"  - {f.relative_to(root)}" for f in sessions[:5]]
    return "\n".join(out)


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--due", action="store_true", help="print what needs attention now")
    ap.add_argument("--root", type=Path, default=Path(__file__).absolute().parent.parent)
    args = ap.parse_args(argv)
    if args.due:
        text = due_report(args.root)
        if text:
            print(text)
        return 0
    r = lint(args.root)
    for w in r.warnings:
        print(f"warn  {w}")
    for e in r.errors:
        print(f"FAIL  {e}")
    print(f"\nmemory · {len(r.errors)} errors · {len(r.warnings)} warnings")
    return 1 if r.errors else 0


if __name__ == "__main__":
    sys.exit(main())
