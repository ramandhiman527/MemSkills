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
  8. This repo's memory passes the memory lint (templates/project/memory/lint.py, the same
     checker MemSkills installs into projects): frontmatter, dates, INDEX map and Stats,
     episode format, [check: ...] facts, notes/ working, session and prospective memory.
  9. The project template itself passes the memory lint with no errors.
Exit code 1 if any check fails. Standard library only (PyYAML used if available).
"""

from __future__ import annotations

import importlib.util
import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TEMPLATE = ROOT / "templates" / "project"
errors: list[str] = []
warnings: list[str] = []


def load_lint():
    spec = importlib.util.spec_from_file_location("memlint", TEMPLATE / "memory" / "lint.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)  # type: ignore[union-attr]
    return mod


memlint = load_lint()


def err(msg: str) -> None:
    errors.append(msg)


def absorb(report) -> None:
    errors.extend(report.errors)
    warnings.extend(report.warnings)


def check_skills(sdir: Path) -> list[str]:
    if not sdir.is_dir():
        err(f"{sdir.relative_to(ROOT)}/ not found")
        return []
    r = memlint.Report()
    names = memlint.check_skills(sdir, ROOT, r)
    absorb(r)
    return names


def pack_skill_dirs() -> list[Path]:
    return sorted((ROOT / "templates" / "packs").glob("*/.agents/skills"))


def check_agents() -> None:
    for f in sorted((ROOT / ".claude" / "agents").glob("*.md")):
        r = memlint.Report()
        fm = memlint.parse_frontmatter(f.read_text(encoding="utf-8"), str(f.relative_to(ROOT)), r)
        absorb(r)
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
            err(f"README.md: skill '{s}' missing from the skills table (a row starting | `/{s}`)")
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
            for target in memlint.LINK.findall(line):
                if re.match(r"^(https?:|mailto:|#)", target) or "<" in target:
                    continue
                path = target.split("#", 1)[0]
                if path and not (f.parent / path).exists():
                    err(f"{f.relative_to(ROOT)}:{i}: broken link -> {target}")


def check_memory() -> None:
    absorb(memlint.lint(ROOT, skills=False))  # skills are checked above, with the packs


def check_template() -> None:
    """What install.sh copies must pass the lint it ships; template warnings are expected."""
    r = memlint.lint(TEMPLATE, skills=False)
    errors.extend(f"templates/project: {e}" for e in r.errors)


def main() -> int:
    skills = check_skills(ROOT / ".agents" / "skills")
    pack_skills = [s for d in pack_skill_dirs() for s in check_skills(d)]
    check_agents()
    check_symlink()
    check_readme(skills, pack_skills)
    check_json()
    check_links()
    check_memory()
    check_template()
    for w in warnings:
        print(f"warn  {w}")
    for e in errors:
        print(f"FAIL  {e}")
    packs = f" (+{len(pack_skills)} in packs)" if pack_skills else ""
    print(f"\n{len(skills)} skills{packs} · {len(errors)} errors · {len(warnings)} warnings")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
