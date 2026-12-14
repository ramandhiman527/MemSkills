# AGENTS.md: working on the MemSkills repo itself

Rules for any coding agent contributing to **this** repository. (The template that MemSkills installs into *other* projects is `templates/project/AGENTS.md`.)

## What this repo is
Portable skills + a repo-native memory architecture + a research track for coding agents, now extending (proposed) into an experience and skill layer for robot-use agents beside the PULSE runtime. Read `README.md` for the overview, `memory/INDEX.md` for project memory, and `docs/embodied/README.md` before any embodied or robotics work. Embodied experiments and core logic target **DeskWorld** (ComputerXRobot-Bench, `docs/embodied/deskworld.md`).

## Layout
- `.agents/skills/<name>/SKILL.md`: **canonical skills**. Edit skills only here. `.claude/skills` is a symlink.
- `.claude/`: Claude Code subagents (core team + the ten-agent embodied team, see `docs/agent-team.md#embodied-team`), settings, hooks, `loop.md`
- `templates/project/`: what `install.sh --project` copies into a user's repo
- `docs/`: specs and guides (`memory-architecture.md` is the core spec; `embodied/` is the proposed robotics direction; `adr/` holds decisions)
- `memory/`: this repo's own memory (we use what we build)
- `research/`: papers, notes, hypotheses, experiments, `pure-research/` (codebase and landscape studies), `references.bib`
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
11. `[safety]` **Embodied work never bypasses runtime safety.** Memory, retrieved skills and model confidence may make a robot system more conservative, never less. MemSkills code must not execute robot actions (the one exception is a DeskWorld harness agent, which is simulation-only and must refuse any non-simulator env), construct safety decisions, act as a human-approval callback, change safety profiles or register capabilities at runtime. PULSE (or the host runtime's safety layer) decides. See `docs/embodied/architecture-assessment.md#6-safety-boundaries`.
12. **Separate evidence from proposals.** In research and design docs, label what a paper or experiment demonstrated (with its setting) apart from what MemSkills proposes. Never quote a number you did not see in the source; flag unverifiable metadata instead of filling it in.
13. **Do not redesign PULSE or DeskWorld.** Integrate through their existing extension points (PULSE: `Planner`, `DecisionEngine`, `TelemetryLogger`, verifiers; DeskWorld: the harness `Agent` interface and an env wrapper). Suggestions go to their maintainers, not into this repo's code. MemSkills-defined splits and metrics on DeskWorld are labelled as such.
14. **DeskWorld ground truth is host-only.** Desktop state, UI events, `is_success` and expert actions verify and label experiences; they are never agent inputs. Pin the ComputerXRobot commit in every result.
15. **Embodied work uses the embodied team.** Changes to embodied code or designs get a `safety-reviewer` and `code-reviewer` pass before merge; experiments go through `benchmark-engineer`.
