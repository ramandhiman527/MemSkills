# CLAUDE.md

@AGENTS.md
@memory/INDEX.md

## Claude Code specifics

### Model team
- Main session: Opus, high effort. It plans, decides and reviews.
- Subagents (Sonnet, medium): `explorer` reads code, `worker` edits and runs checks, `researcher` pulls docs.
- Reviewers: `plan-reviewer` (Opus, high) for plans; `verifier` and `simplifier` before a PR.
- Advisor (`advisorModel` in `.claude/settings.json`): consult it before the plan, when the same error repeats, and before declaring done.

### Context hygiene
- Delegate broad searches and doc lookups to subagents; keep the main context for decisions.
- One task per session; `/clear` between unrelated tasks.
- Long work: keep state in `notes/` so a new session can pick it up.

### Skills to reach for
| Situation | Skill |
|---|---|
| Starting a task | `/recall <task>` |
| Big task | `/orchestrate` or `/plan-first` |
| Measurable goal | `/hill-climb` |
| Bug report | `/fix-bug` |
| About to say "done" | `/ship-check` |
| End of session | `/remember`, then `/techdebt` |
| User corrected you | `/update-rules` |
| PR open | `/loop 15m /babysit-pr <n>` |
| Weekly | `/consolidate` (or schedule it with `/schedule`) |

### Hooks
- `PostToolUse` runs `.claude/hooks/format.sh` after every edit. Don't hand-format.
- `.claude/hooks/memory.sh` automates the memory steps in AGENTS.md (other agents do them by hand):
  - `SessionStart` shows `notes/now.md` if it's active, plus due follow-ups and session logs not yet distilled, including after `/clear`, a resume or compaction.
  - `PreCompact` asks the compaction summary to keep `notes/now.md`, and logs `[compact]`.
  - `SessionEnd` appends an `[end]` line, with the files changed, to today's session log.
