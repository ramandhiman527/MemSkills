---
type: knowledge
topic: project
summary: What MemSkills is, its goals, and its design decisions so far
verified: 2026-11-29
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
- Research focus order: memory first, then orchestration, then self-improving loops. [src: research/README.md · 2026-11-29]
- Skill descriptions are capped at 1024 characters, the strictest limit among supported harnesses (OpenCode). Enforced by `scripts/validate.py`. [src: OpenCode skills docs · 2026-11-29]

## Branches
- `main` = released and stable (tagged `vX.Y.Z`). `develop` = integration. Feature work goes on `feat/*`, `research/*` or `memory/*` branches, merged into `develop` through PRs. [src: CONTRIBUTING.md · 2026-11-29]
- The future `memskills` CLI and `memskills-mcp` server will be written in **TypeScript** (Node 22+, npm). Owner decision. [src: owner · 2026-11-29]
