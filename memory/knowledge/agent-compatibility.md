---
type: knowledge
topic: agent-compatibility
summary: Where each of the 10 target agents reads rules, skills and memory, with sources
verified: 2026-11-29
sources: [code.claude.com/docs, developers.openai.com/codex, geminicli.com/docs, antigravity.google/docs, cursor.com/docs, kimi.com/code/docs, opencode.ai/docs, hermes-agent.nousresearch.com/docs]
---

Re-verify every 60 days. These tools change fast.

## Shared conventions
- `.agents/skills/<name>/SKILL.md` is scanned by Codex, Gemini CLI (alias), Antigravity, Cursor, Kimi Code and OpenCode. [src: each tool's skills docs · 2026-11-29]
- `~/.agents/skills/` is a cross-tool user-level location for Kimi Code, OpenCode and Gemini CLI (alias), and can be added to Hermes via `external_dirs`. [src: same · 2026-11-29]
- OpenCode limits `description` to 1–1024 characters and recognises only `name`, `description` and `license` in v1. Other harnesses ignore unknown frontmatter. [src: opencode.ai/docs/skills · 2026-11-29]

## Per agent
- **Claude Code**: rules `CLAUDE.md` (supports `@file` imports); skills `.claude/skills/`, `~/.claude/skills/`; subagents `.claude/agents/`; settings `.claude/settings.json`. [src: code.claude.com/docs/en/skills · 2026-11-29]
- **Codex**: rules `AGENTS.md` (+ `AGENTS.override.md`, `~/.codex/AGENTS.md`); skills `.agents/skills` from the cwd up to the repo root, user `$HOME/.agents/skills`, admin `/etc/codex/skills`; invoke with `/skills` or `$name`. [src: developers.openai.com/codex/skills · 2026-11-29]
- **Gemini CLI**: rules `GEMINI.md` by default, configurable via `context.fileName` in `.gemini/settings.json`; skills `.gemini/skills/` or `.agents/skills/`; user `~/.gemini/skills/` or `~/.agents/skills/`; `/skills list`, `/skills reload`. [src: geminicli.com/docs/cli/skills, gemini-md · 2026-11-29]
- **Antigravity**: workspace rules `.agents/rules/` (legacy `.agent/rules`); global rules `~/.gemini/GEMINI.md`; skills `.agents/skills/`; global `~/.gemini/config/skills/` (legacy `~/.gemini/antigravity/skills/`). [src: antigravity.google/docs/skills, rules · 2026-11-29]
- **Cursor**: reads `AGENTS.md`; rules `.cursor/rules/*.mdc`; skills `.cursor/skills/` or `.agents/skills/` anywhere in the repo. Also auto-imports `~/.claude/skills` and `~/.codex/skills`, so expect duplicate names. [src: cursor.com/docs/skills; forum.cursor.com · 2026-11-29]
- **Kimi Code CLI**: project `.kimi-code/skills/` or `.agents/skills/`; user `~/.kimi-code/skills/` or `~/.agents/skills/`; invoke `/skill:<name>`; `/init` writes `AGENTS.md`. [src: kimi.com/code/docs · 2026-11-29]
- **OpenCode**: skills `.opencode/skills/`, `.claude/skills/`, `.agents/skills/` (+ global equivalents); reads `AGENTS.md`. [src: opencode.ai/docs/skills · 2026-11-29]
- **Hermes Agent (Nous Research)**: skills `~/.hermes/skills/`; add shared dirs via `skills.external_dirs` in `~/.hermes/config.yaml`; own memory in MEMORY.md / USER.md plus SQLite FTS5 session search. [src: hermes-agent.nousresearch.com/docs/user-guide/features/skills · 2026-11-29]
- **DeepSeek Harness (`dsh`)**: reads `AGENTS.md` and `CLAUDE.md`; supports skills and MCP. Exact skills path **not yet verified**. [src: thenewstack.io, Aug 2026 · 2026-11-29]
- **Prime Agent (Prime Intellect)**: reads `AGENTS.md` (and `CLAUDE.md`), global `~/.prime/agent/AGENTS.md`; implements the Agent Skills standard. Exact skills path **not yet verified**. [src: developersdigest.tech; pyshine.com · 2026-11-29]
