# Changelog

Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) · Versioning: [SemVer](https://semver.org/). Every PR adds a line under **Unreleased**.

## [Unreleased]
### Added
- **Research and development tracker** (`research/MemSkills-Research-Tracker.xlsx`): eight sheets (overview, codebase audit, roadmap, papers, novelty and gaps, GitHub baselines, experiments, CoRL 2027 plan) plus a legend, status counts and a recheck log. Every status was checked against the code at pinned commits; unconfirmed items are marked Not Verified.
- **P30 ROSWorld** (arXiv:2611.27467): prior art for robot computer use. README, `deskworld.md` and the landscape and workshop studies no longer imply the benchmark idea is unclaimed.
- **DeskWorld is the primary embodied testbed** (ADR 0002, accepted): `docs/embodied/deskworld.md` (why DeskWorld, gaps, seams, core logic mapping, hazard definitions, experiments EXP-D01–D08); roadmap E1–E5 re-targeted; contracts gain a `dataset` block; hypotheses H14–H15.
- **Pure research** (`research/pure-research/`): DeskWorld audit (CXR @ 072aa58, 89 tests passing on CPU), ASPIRE and EmbodiedSWE codebase gap analyses, CoRL 2026 memory workshop survey, benchmark landscape. P29 MemoHarness added and noted; codebases and resources added to `papers.md` and `references.bib`.
- **Embodied agent team**: ten subagents in `.claude/agents/` (product-architect, robotics-researcher, memory-engineer, skill-engineer, decision-engineer, integration-engineer, safety-reviewer, test-engineer, benchmark-engineer, code-reviewer); `docs/agent-team.md#embodied-team`; AGENTS.md rules 14–15.
- **Embodied direction (proposed, design only):** `docs/embodied/` with an architecture assessment (audit of MemSkills and PULSE, research comparison separating demonstrated results from proposals, architecture, routing tiers R0–R4, safety invariants S1–S8, smallest end-to-end prototype), `contracts.md` (`SkillSpec`, `Experience` record, MemSkills ↔ PULSE integration contract) and `roadmap.md` (phases E0–E5, metrics, EXP-E01–E06). `docs/adr/0001` proposes an SDK beside PULSE, not a framework or harness.
- **Six embodied reference papers** P16–P21 (ASPIRE, EmbodiedSWE, RoboMemory, SkillMemo, FORTRESS, LYRA), each verified and noted, plus related work P22–P28; `research/references.bib`; new tracks `EMB` and `SAFE`; RQ4.1–RQ4.4; hypotheses H8–H13. Flags: LYRA's IEEE volume/DOI unconfirmed; ASPIRE's author list differs between arXiv and its project page.
- `AGENTS.md` rules 11–13: embodied work never bypasses runtime safety; separate evidence from proposals; integrate with PULSE without redesigning it. The robotics pack's `AGENTS.md` section gets the same runtime-safety rule.
- **Memory Model v0.2: eight memory types**, each with a mechanism that keeps it honest (`docs/memory-architecture.md`):
  - working (`notes/now.md`)
  - session (`notes/sessions/`, git-ignored)
  - episodic (sections, `env:`/`robot:`)
  - semantic (self-checking `[check: …]` facts)
  - procedural (`[safety]` rules agents can only tighten)
  - prospective (`notes/followups.md` with `when:`/`changed:` triggers)
  - parametric (`memory/knowledge/corrections.md`)
  - cache (`memory/.cache/`, derived only)
- **`memory/lint.py`**, installed into every project (Python 3, stdlib only): checks all memory types; `--due` lists what to pick up at session start. `scripts/validate.py` uses the same checker, so the rules live in one place. 23 unit tests in `scripts/test_memory_lint.py`, run in CI.
- **Claude Code memory hooks** (`.claude/hooks/memory.sh`): `SessionStart` shows active working memory, due follow-ups and session logs not yet distilled, including after compaction; `PreCompact` keeps `notes/now.md` in the summary; `SessionEnd` logs how the session ended. Other agents follow the same steps from `AGENTS.md`.
- Robotics pack covers every memory type: `target:` in working memory, `[hw]` session lines, `env:` on episodes, `[check: config/…]` hardware limits, `[safety]` rules, calibration follow-ups, ROS 1 → ROS 2 "model mix-ups".
- `ruff.toml` (line length 100), so the format hook matches the code style.
- **Packs**: opt-in, domain-specific skills and memory templates in `templates/packs/<name>/`, installed with `install.sh --project <path> --pack <name>`. A pack adds skills, knowledge templates (also listed in `memory/INDEX.md`), an `AGENTS.md` section and `.gitignore` lines, and never overwrites a file. `validate.py` checks pack skills like core skills.
- **Robotics pack**: the `launch-sim` skill (build a ROS 2 workspace, launch the sim, health-check nodes and topic rates, run a scenario, record a bag, report), the `ros2.md`, `hardware.md` and `sim-to-real.md` knowledge templates, and robotics rules for `AGENTS.md`. Commands checked against the ROS 2 Jazzy docs.
- `scripts/validate.py` checks that `memory/INDEX.md` matches the memory files: every knowledge file and the latest 15 episodes are listed, and the Stats counts are right. It also checks that `type` matches the folder, `verified` is a real date, and episodes are named `YYYY-MM-DD-<slug>.md`. Knowledge older than 60 days and an INDEX over 60 lines are warnings.

### Changed
- `remember` now also bumps the Stats line in `memory/INDEX.md`.
- `recall`, `remember`, `consolidate` and `update-rules` cover the new memory types. The project `AGENTS.md` Memory section now spells out the loop for every agent.

### Decided
- DeskWorld (ComputerXRobot-Bench) is the primary testbed for embodied experiments and core logic (ADR 0002, 2026-12-14).
- Embodied MemSkills is an SDK beside PULSE: JSON Schema contracts, a Python adapter for PULSE, TypeScript CLI unchanged (ADR 0001, 2026-12-14).
- `memskills` CLI (Phase 2) will be written in TypeScript.

## [0.1.0] - 2026-11-29
First public release: the foundation.

### Added
- **Memory Model v0.1** (`docs/memory-architecture.md`): 5 layers (working, episodic, semantic, procedural, personal), an always-loaded INDEX, a promotion ladder, entry format, operations, and evaluation metrics.
- Memory skills: `recall`, `remember`, `consolidate`. Research skill: `add-paper`.
- MemSkills' own memory in `memory/` (INDEX, 2 knowledge files, a bootstrap episode).
- Multi-agent support for Claude Code, Codex, Gemini CLI, Antigravity, Cursor, Kimi Code, OpenCode, Hermes Agent, DeepSeek Harness and Prime Agent (`docs/agents/README.md`).
- `install.sh --project|--global --agents <list>`, which never overwrites files.
- Research track: `research/` with 3 tracks, 15 verified seed papers, hypotheses H1–H7, experiment protocol and templates.
- `scripts/validate.py` (skills, agents, symlink, README table, JSON, links, memory frontmatter) and `scripts/doctor.sh` (prerequisites).
- CI workflow: validation, shellcheck, installer smoke test, gitleaks.
- Docs: README, ROADMAP, PREREQUISITES, CONTRIBUTING, SECURITY; issue and PR templates.

### Changed
- Skills moved from `.claude/skills/` to the shared `.agents/skills/`; `.claude/skills` is now a symlink.
- Project templates moved to `templates/project/` (AGENTS.md now carries a Memory section; CLAUDE.md imports `memory/INDEX.md`).
- `update-rules` routes facts to `memory/knowledge/` and rules to `AGENTS.md`; `skillify` writes to `.agents/skills/`; `unstick` saves code maps to memory.

## [0.0.1] - 2026-11-29
### Added
- Imported agentic-build-kit: 16 skills, 6 subagents, settings and hooks, setup and publishing guides.
