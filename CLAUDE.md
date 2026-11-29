# CLAUDE.md

@AGENTS.md

## Claude Code specifics

### Model team
- Main session: Opus, high effort. It plans, decides and reviews.
- Subagents: Sonnet, medium effort. `explorer` reads code, `worker` edits and runs checks, `researcher` pulls docs.
- Reviewers: `plan-reviewer` (Opus, high) for plans; `verifier` and `simplifier` before a PR.
- Advisor: set in `.claude/settings.json` (`advisorModel`). Consult it before a plan, when the same error repeats, and before declaring done.

### Context hygiene
- Delegate broad searches and doc lookups to subagents; keep the main context for decisions.
- One task per session. Start a fresh session (`/clear`) between unrelated tasks.
- For long work, write state to `notes/` so a new session can pick it up.

### Skills to reach for
| Situation | Skill |
|---|---|
| Big task | `/orchestrate` or `/plan-first` |
| Measurable goal | `/hill-climb` |
| Bug report | `/fix-bug` |
| About to say "done" | `/ship-check` |
| User corrected you | `/update-rules` |
| Agent going in circles | `/unstick` |
| PR open | `/loop 15m /babysit-pr <n>` |
| End of session | `/techdebt` |

### Hooks
`PostToolUse` runs `.claude/hooks/format.sh` after every edit. Don't hand-format.
