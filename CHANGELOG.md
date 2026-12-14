# Changelog

Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) · Versioning: [SemVer](https://semver.org/). Every PR adds a line under **Unreleased**.

## [Unreleased]
### Added
- `scripts/validate.py` checks that `memory/INDEX.md` matches the memory files: every knowledge file and the latest 15 episodes are listed, and the Stats counts are right. It also checks that `type` matches the folder, `verified` is a real date, and episodes are named `YYYY-MM-DD-<slug>.md`. Knowledge older than 60 days and an INDEX over 60 lines are warnings.

### Changed
- `remember` now also bumps the Stats line in `memory/INDEX.md`.

### Decided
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
