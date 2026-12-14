---
type: knowledge
topic: project
summary: What MemSkills is, its goals, and its design decisions so far
verified: 2026-12-14
sources: [README.md, docs/memory-architecture.md, ROADMAP.md]
---

## Identity
- MemSkills = portable skills + a repo-native memory architecture + a research track for coding agents. [src: README.md · 2026-11-29]
- Owner: Raman Kumar (GitHub `ramandhiman527`). MIT licence. Public repo. [src: LICENSE · 2026-11-29]
- Started from `agentic-build-kit` v0, which grew out of Boris Cherny's lessons and the Claude Code team tips. [src: git history · 2026-11-29]

## Design decisions
- Canonical skills live in `.agents/skills/`, because Codex, Gemini CLI, Antigravity, Cursor, Kimi Code and OpenCode all scan it. `.claude/skills` is a symlink to it for Claude Code. [src: knowledge/agent-compatibility.md · 2026-11-29]
- `AGENTS.md` is the single source of rules. `CLAUDE.md` imports it with `@AGENTS.md`; Gemini CLI loads it through `.gemini/settings.json` → `context.fileName`. [src: docs/agents/README.md · 2026-11-29]
- Memory has 5 layers (M0 working … M4 personal); only `AGENTS.md` and `memory/INDEX.md` load every session. [src: docs/memory-architecture.md · 2026-11-29]
- Agents propose promotions (episode → rule/skill); humans approve them through PRs. [src: docs/memory-architecture.md · 2026-11-29]
- Memory Model v0.2 has eight types (working, session, episodic, semantic, procedural, prospective, parametric, cache) plus personal. Each one works through plain files + `AGENTS.md` + skills; Claude Code hooks only automate the same steps. [src: docs/memory-architecture.md · 2026-11-29] [check: docs/memory-architecture.md contains "v0.2 draft"]
- `memory/lint.py` is a stdlib-Python stopgap until the TypeScript `memskills lint`. There is one copy (`templates/project/memory/lint.py`); `scripts/validate.py` imports it and `memory/lint.py` here is a symlink to it. [src: scripts/validate.py · 2026-11-29] [check: scripts/validate.py contains "memory/lint.py"]
- `[check: …]` facts are declarative (`exists`, `contains`) and confined to the repo, never shell commands, because memory can be written from untrusted input. [src: templates/project/memory/lint.py · 2026-11-29]
- Domain-specific skills go in opt-in packs (`templates/packs/<name>/`, `install.sh --pack`), never in core `.agents/skills/`. [src: CONTRIBUTING.md · 2026-11-29]
- Research focus order: memory first, then orchestration, then self-improving loops. [src: research/README.md · 2026-11-29]
- Skill descriptions are capped at 1024 characters, the strictest limit among supported harnesses (OpenCode). Enforced by `scripts/validate.py`. [src: OpenCode skills docs · 2026-11-29]

- Proposed 2026-12-14: extend MemSkills into an experience and skill layer for robot-use agents beside the PULSE runtime, as an SDK (ADR 0001 accepted 2026-12-14: JSON Schema + Python PULSE adapter; TS CLI unchanged); memory and model confidence never bypass runtime safety. Details in `knowledge/embodied.md`. [src: docs/embodied/architecture-assessment.md · 2026-12-14] [check: docs/embodied/architecture-assessment.md exists]

## Branches
- `main` = released and stable (tagged `vX.Y.Z`). `develop` = integration. Feature work goes on `feat/*`, `research/*` or `memory/*` branches, merged into `develop` through PRs. [src: CONTRIBUTING.md · 2026-11-29]
- The future `memskills` CLI and `memskills-mcp` server will be written in **TypeScript** (Node 22+, npm). Owner decision. [src: owner · 2026-11-29]
