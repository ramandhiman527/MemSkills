#!/usr/bin/env python3
"""MemSkills repo validator. Run before every commit; CI runs it on every PR.

Checks:
  1. Every skill in .agents/skills/<dir>/SKILL.md has valid frontmatter:
     name == dir, kebab-case, description present and <= 1024 chars (portable limit).
  2. Dynamic `!` command lines in skills include a fallback (`||`) so they can't abort the skill.
  3. Every subagent in .claude/agents/*.md has name, description and model.
  4. .claude/skills is a symlink to ../.agents/skills.
  5. Every skill appears in the README skill table; no stale skills in the README.
  6. JSON files parse.
  7. Relative markdown links point to files that exist.
  8. Memory files (memory/knowledge, memory/episodes) have type/summary/verified frontmatter.
Exit code 1 if any check fails. Standard library only (PyYAML used if available).
"""
from __future__ import annotations

import json
import os
import re
import sys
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


def check_skills() -> list[str]:
    names = []
    sdir = ROOT / ".agents" / "skills"
    if not sdir.is_dir():
        err(".agents/skills/ not found")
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


def check_readme(skills: list[str]) -> None:
    readme = (ROOT / "README.md").read_text(encoding="utf-8")
    listed = set(re.findall(r"^\|\s*`/([a-z0-9-]+)`", readme, flags=re.M))
    for s in skills:
        if s not in listed:
            err(f"README.md: skill '{s}' missing from the skills table (row starting with | `/{s}`)")
    for s in sorted(listed - set(skills)):
        err(f"README.md: lists '/{s}' but .agents/skills/{s}/ does not exist")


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


def check_memory() -> None:
    for sub in ("knowledge", "episodes"):
        for f in sorted((ROOT / "memory" / sub).glob("*.md")):
            if f.name == "README.md":
                continue
            fm = parse_frontmatter(f.read_text(encoding="utf-8"), str(f.relative_to(ROOT)))
            for key in ("type", "summary", "verified"):
                if not fm.get(key):
                    err(f"{f.relative_to(ROOT)}: memory file missing '{key}'")


def main() -> int:
    skills = check_skills()
    check_agents()
    check_symlink()
    check_readme(skills)
    check_json()
    check_links()
    check_memory()
    for w in warnings:
        print(f"warn  {w}")
    for e in errors:
        print(f"FAIL  {e}")
    print(f"\n{len(skills)} skills · {len(errors)} errors · {len(warnings)} warnings")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
