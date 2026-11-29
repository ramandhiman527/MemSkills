# Memory and context

Claude Code starts every session fresh. Durable knowledge lives in files. This kit uses four layers.

| Layer | File | Shared? | Holds |
|---|---|---|---|
| Team rules | `AGENTS.md` (imported by `CLAUDE.md` via `@AGENTS.md`) | Yes, in git | Commands, conventions, "never" list. Read by every agent. |
| Claude-only rules | `CLAUDE.md` | Yes | Model team, skills table, hooks |
| Personal | `CLAUDE.local.md`, `~/.claude/CLAUDE.md` | No (git-ignored / user-level) | Your preferences, local paths |
| Working notes | `notes/` | Yes | Plans, context briefs, follow-ups, parked tasks |
| Agent memory | `.claude/agent-memory/<agent>/` | Yes (`memory: project`) | What `researcher` and `plan-reviewer` learned on earlier runs |

## The correction loop
1. Claude gets something wrong → you correct it.
2. Run `/update-rules` (or say "add that to the rules").
3. A one-line rule lands in `AGENTS.md`, and the reason in `notes/rules-changelog.md`.
4. The mistake doesn't repeat, for any agent.

## Keep context clean
- **Delegate reading.** `explorer` and `researcher` burn their own context and return summaries.
- **One task per session.** `/clear` between unrelated tasks; resume with `claude --continue`.
- **Write state down.** Long tasks keep their plan in `notes/plan-*.md` so a fresh session or a teammate can resume.
- **Watch the meter.** `/statusline` can show context usage; `/compact` when it's getting full.
- **Keep memory files lean.** They load into every session. Over ~200 lines, move detail into `docs/` and link it.
