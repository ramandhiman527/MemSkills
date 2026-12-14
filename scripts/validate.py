#!/usr/bin/env python3
"""MemSkills repo validator. Run before every commit; CI runs it on every PR.

Checks:
  1. Every skill in .agents/skills/<dir>/SKILL.md, and in each pack's
     templates/packs/<pack>/.agents/skills/<dir>/SKILL.md, has valid frontmatter:
     name == dir, kebab-case, description present and <= 1024 chars (portable limit).
  2. Dynamic `!` command lines in skills include a fallback (`||`) so they can't abort the skill.
  3. Every subagent in .claude/agents/*.md has name, description and model.
  4. .claude/skills is a symlink to ../.agents/skills.
  5. Every skill appears in the README skill table; no stale skills in the README.
  6. JSON files parse.
  7. Relative markdown links point to files that exist.
  8. Memory files (memory/knowledge, memory/episodes) have type/summary/verified frontmatter,
     `type` matches the folder, `verified` is a real date not in the future, and episodes are
     named YYYY-MM-DD-<slug>.md. Knowledge not re-verified in 60 days is a warning.
  9. memory/INDEX.md is a faithful map: it lists every knowledge file and the latest 15
     episodes, and its Stats line counts match the files. Over 60 lines is a warning.
Exit code 1 if any check fails. Standard library only (PyYAML used if available).
"""
from __future__ import annotations

import json
import os
import re
import sys
from datetime import date, datetime, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
errors: list[str] = []
warnings: list[str] = []


def err(msg: str) -> None:
    errors.append(msg)


def parse_frontmatter(text: str, where: str) -> dict:
    if not text.startswith("---\n"):
        err(f"{where}: missing frontmatter (file must start with ---)")
        return {}
    try:
        block = text.split("---\n", 2)[1]
    except IndexError:
        err(f"{where}: unterminated frontmatter")
        return {}
    try:
        import yaml  # type: ignore

        data = yaml.safe_load(block) or {}
        return data if isinstance(data, dict) else {}
    except ImportError:
        data = {}
        for line in block.splitlines():
            m = re.match(r"^([A-Za-z_-]+):\s*(.*)$", line)
            if m:
                data[m.group(1)] = m.group(2).strip().strip('"')
        return data
    except Exception as e:  # noqa: BLE001
        err(f"{where}: invalid YAML frontmatter: {e}")
        return {}


KEBAB = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")


def pack_skill_dirs() -> list[Path]:
    return sorted((ROOT / "templates" / "packs").glob("*/.agents/skills"))


def check_skills(sdir: Path = ROOT / ".agents" / "skills") -> list[str]:
    names = []
    if not sdir.is_dir():
        err(f"{sdir.relative_to(ROOT)}/ not found")
        return names
    for d in sorted(p for p in sdir.iterdir() if p.is_dir()):
        f = d / "SKILL.md"
        rel = f.relative_to(ROOT)
        if not f.exists():
            err(f"{d.relative_to(ROOT)}: missing SKILL.md")
            continue
        text = f.read_text(encoding="utf-8")
        fm = parse_frontmatter(text, str(rel))
        name = str(fm.get("name", ""))
        desc = str(fm.get("description", ""))
        if name != d.name:
            err(f"{rel}: name '{name}' must equal folder name '{d.name}'")
        if not KEBAB.match(d.name):
            err(f"{rel}: folder name must be kebab-case")
        if not desc:
            err(f"{rel}: description is required")
        elif len(desc) > 1024:
            err(f"{rel}: description is {len(desc)} chars (max 1024 for portability)")
        body_lines = text.split("---\n", 2)[-1].count("\n")
        if body_lines > 150:
            warnings.append(f"{rel}: body is {body_lines} lines (aim for < 100)")
        for i, line in enumerate(text.splitlines(), 1):
            if re.match(r"^\s*!`", line) and "||" not in line and "| tail" not in line:
                err(f"{rel}:{i}: dynamic !`cmd` without a `|| fallback` can abort the skill")
        names.append(d.name)
    return names


def check_agents() -> None:
    for f in sorted((ROOT / ".claude" / "agents").glob("*.md")):
        fm = parse_frontmatter(f.read_text(encoding="utf-8"), str(f.relative_to(ROOT)))
        for key in ("name", "description", "model"):
            if not fm.get(key):
                err(f"{f.relative_to(ROOT)}: missing '{key}'")


def check_symlink() -> None:
    link = ROOT / ".claude" / "skills"
    if not link.is_symlink():
        err(".claude/skills must be a symlink to ../.agents/skills")
    elif os.readlink(link) != "../.agents/skills":
        err(f".claude/skills points to {os.readlink(link)}, expected ../.agents/skills")


def check_readme(skills: list[str], pack_skills: list[str]) -> None:
    readme = (ROOT / "README.md").read_text(encoding="utf-8")
    listed = set(re.findall(r"^\|\s*`/([a-z0-9-]+)`", readme, flags=re.M))
    for s in skills + pack_skills:
        if s not in listed:
            err(f"README.md: skill '{s}' missing from the skills table (row starting with | `/{s}`)")
    for s in sorted(listed - set(skills) - set(pack_skills)):
        err(f"README.md: lists '/{s}' but no .agents/skills/{s}/ exists, in core or a pack")
    for s in sorted(set(skills) & set(pack_skills)):
        err(f"skill '{s}' exists in core and in a pack; the installer would skip one")


def check_json() -> None:
    for f in ROOT.rglob("*.json"):
        if ".git" in f.parts or "node_modules" in f.parts:
            continue
        try:
            json.loads(f.read_text(encoding="utf-8"))
        except Exception as e:  # noqa: BLE001
            err(f"{f.relative_to(ROOT)}: invalid JSON: {e}")


LINK = re.compile(r"\[[^\]]*\]\(([^)\s]+)\)")


def check_links() -> None:
    for f in ROOT.rglob("*.md"):
        if ".git" in f.parts or "node_modules" in f.parts:
            continue
        in_code = False
        for i, line in enumerate(f.read_text(encoding="utf-8").splitlines(), 1):
            if line.strip().startswith("```"):
                in_code = not in_code
                continue
            if in_code:
                continue
            for target in LINK.findall(line):
                if re.match(r"^(https?:|mailto:|#)", target) or "<" in target:
                    continue
                path = target.split("#", 1)[0]
                if not path:
                    continue
                if not (f.parent / path).exists():
                    err(f"{f.relative_to(ROOT)}:{i}: broken link -> {target}")


# Limits from docs/memory-architecture.md ("The INDEX", "Operations") and the remember skill.
STALE_DAYS = 60
INDEX_MAX_LINES = 60
RECENT_EPISODES = 15
EPISODE_NAME = re.compile(r"^\d{4}-\d{2}-\d{2}-[a-z0-9]+(-[a-z0-9]+)*\.md$")
# folder name -> [(file, frontmatter, verified date)]
Found = dict[str, list[tuple[Path, dict, "date | None"]]]


def as_date(value: object) -> date | None:
    """PyYAML parses `2026-11-29` to a date; the fallback parser leaves a string."""
    if isinstance(value, datetime):
        return value.date()
    if isinstance(value, date):
        return value
    try:
        return date.fromisoformat(str(value).strip())
    except ValueError:
        return None


def check_memory() -> None:
    today = date.today()
    found: Found = {}
    for sub, kind in (("knowledge", "knowledge"), ("episodes", "episode")):
        found[sub] = []
        for f in sorted((ROOT / "memory" / sub).glob("*.md")):
            if f.name == "README.md":
                continue
            rel = f.relative_to(ROOT)
            fm = parse_frontmatter(f.read_text(encoding="utf-8"), str(rel))
            for key in ("type", "summary", "verified"):
                if not fm.get(key):
                    err(f"{rel}: memory file missing '{key}'")
            if fm.get("type") and fm["type"] != kind:
                err(f"{rel}: type is '{fm['type']}' but files in memory/{sub}/ must be '{kind}'")
            verified = as_date(fm["verified"]) if fm.get("verified") else None
            if fm.get("verified") and verified is None:
                err(f"{rel}: verified '{fm['verified']}' is not a YYYY-MM-DD date")
            elif verified and verified > today + timedelta(days=1):  # 1 day: CI runs in UTC
                err(f"{rel}: verified {verified} is in the future")
            elif kind == "knowledge" and verified and (today - verified).days > STALE_DAYS:
                warnings.append(
                    f"{rel}: verified {verified} is over {STALE_DAYS} days old; "
                    "re-check it (/consolidate --verify)"
                )
            if kind == "episode" and not EPISODE_NAME.match(f.name):
                err(f"{rel}: episode files must be named YYYY-MM-DD-<slug>.md")
            found[sub].append((f, fm, verified))
    check_index(found)


def check_index(found: Found) -> None:
    """memory/INDEX.md is the only memory agents load up front, so it must match the files."""
    index = ROOT / "memory" / "INDEX.md"
    if not index.exists():
        err("memory/INDEX.md not found")
        return
    lines = index.read_text(encoding="utf-8").splitlines()
    if len(lines) > INDEX_MAX_LINES:
        warnings.append(f"memory/INDEX.md: {len(lines)} lines (keep it under {INDEX_MAX_LINES})")

    listed: dict[str, str] = {}
    for line in lines:
        for target in LINK.findall(line):
            listed[target.split("#", 1)[0]] = line

    for f, _, verified in found["knowledge"]:
        key = f"knowledge/{f.name}"
        if key not in listed:
            err(f"memory/INDEX.md: missing {key} (agents only find memory through the INDEX)")
            continue
        m = re.search(r"\(verified (\d{4}-\d{2}-\d{2})\)", listed[key])
        if m and verified and m.group(1) != verified.isoformat():
            warnings.append(
                f"memory/INDEX.md: {key} listed as verified {m.group(1)}, file says {verified}"
            )

    newest = sorted(found["episodes"], key=lambda e: e[0].name, reverse=True)[:RECENT_EPISODES]
    for f, _, _ in newest:
        if f"episodes/{f.name}" not in listed:
            err(f"memory/INDEX.md: missing episodes/{f.name} (list the latest {RECENT_EPISODES})")

    stats = next((ln for ln in lines if re.search(r"\d+ knowledge files?\b", ln)), None)
    if stats is None:
        warnings.append("memory/INDEX.md: no Stats line ('<n> knowledge files · <n> episodes')")
        return
    episodes = found["episodes"]
    unconsolidated = [e for e in episodes if str(e[1].get("consolidated", "")).lower() != "true"]
    for label, pattern, count in (
        ("knowledge files", r"(\d+) knowledge files?\b", len(found["knowledge"])),
        ("episodes", r"(\d+) episodes?\b", len(episodes)),
        ("unconsolidated", r"(\d+) unconsolidated\b", len(unconsolidated)),
    ):
        m = re.search(pattern, stats)
        if m and int(m.group(1)) != count:
            err(f"memory/INDEX.md: Stats says {m.group(1)} {label}, found {count}")


def main() -> int:
    skills = check_skills()
    pack_skills = [s for d in pack_skill_dirs() for s in check_skills(d)]
    check_agents()
    check_symlink()
    check_readme(skills, pack_skills)
    check_json()
    check_links()
    check_memory()
    for w in warnings:
        print(f"warn  {w}")
    for e in errors:
        print(f"FAIL  {e}")
    packs = f" (+{len(pack_skills)} in packs)" if pack_skills else ""
    print(f"\n{len(skills)} skills{packs} · {len(errors)} errors · {len(warnings)} warnings")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
