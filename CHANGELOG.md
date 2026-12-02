# Changelog

Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) · Versioning: [SemVer](https://semver.org/). Every PR adds a line under **Unreleased**.

## [Unreleased]
### Added
- `docs/security-review.md`: security surface of the repo (it has no authentication code), a register of open PRs #2-#4 with review findings and merge status, and a prioritised task list. `docs/reviews/0001-hook-newline-fix.patch`: tested fix for a Low finding in PR #4.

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
