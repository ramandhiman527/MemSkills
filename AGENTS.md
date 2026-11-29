# AGENTS.md: working on the MemSkills repo itself

Rules for any coding agent contributing to **this** repository. (The template that MemSkills installs into *other* projects is `templates/project/AGENTS.md`.)

## What this repo is
Portable skills + a repo-native memory architecture + a research track for coding agents. Read `README.md` for the overview and `memory/INDEX.md` for project memory.

## Layout
- `.agents/skills/<name>/SKILL.md`: **canonical skills**. Edit skills only here. `.claude/skills` is a symlink.
- `.claude/`: Claude Code subagents, settings, hooks, `loop.md`
- `templates/project/`: what `install.sh --project` copies into a user's repo
- `docs/`: specs and guides (`memory-architecture.md` is the core spec)
- `memory/`: this repo's own memory (we use what we build)
- `research/`: papers, notes, hypotheses, experiments
- `scripts/validate.py`: structure and consistency checks (CI runs it)

## Commands
```bash
python3 scripts/validate.py          # must pass before every commit
bash -n install.sh                   # syntax check
./install.sh --project /tmp/t --agents all   # smoke test into a scratch repo
```

## Rules
1. **Every PR that adds, renames or removes a skill updates** the README skill table, `CHANGELOG.md` (Unreleased), and `templates/project/AGENTS.md` if the skill is user-facing. `validate.py` enforces the README table.
2. **Skill format:** folder name = `name` (kebab-case, verb-noun); `description` ≤ 1024 characters, use case first, then triggers; body under ~100 lines; must work without Claude-only features. Claude-only frontmatter is allowed as an extra.
3. **Dynamic `` !`cmd` `` lines must never fail.** End each with `|| echo "<fallback>"`.
4. **Verify claims.** Tool behaviour gets a link to official docs; papers get a verified arXiv/DOI link. Never cite from memory.
5. **Agent compatibility facts** go in `memory/knowledge/agent-compatibility.md`, with a source and date.
6. **Research:** add papers with the `add-paper` skill; hypotheses must stay falsifiable.
7. **Branches:** work on `feat/*`, `research/*`, `memory/*` or `docs/*`; PR into `develop`. `main` only receives releases.
8. **Commits:** imperative subject ≤ 72 characters. Explain why in the body.
9. **Before finishing:** run `remember` and keep `memory/INDEX.md` current.
10. **Never** commit secrets or personal data. This repo is public.
