# The lessons → where they live in this kit

Lessons paraphrased from Boris Cherny (creator of Claude Code): his talk notes on building with AI, and his team-sourced Claude Code tips. Each one is mapped to the file that puts it into practice.

## Part 1: How to build with AI

| # | Lesson | In this kit |
|---|---|---|
| 1 | **The model writes the code.** Your job is to direct, check and ship. | `AGENTS.md` "How we work", `/orchestrate` |
| 2 | **Work from your phone.** Run several sessions at once from the Claude app's Code tab. | [SETUP.md §5](../SETUP.md#5-run-from-your-phone) |
| 3 | **Loops are the future.** `/loop` repeats a job on an interval. | `.claude/loop.md`, [loops-and-routines.md](loops-and-routines.md) |
| 4 | **Give every chore a loop.** Babysit PRs; cluster feedback. | `/babysit-pr`, `/cluster-feedback` |
| 5 | **Let it run while you sleep.** Cloud scheduled tasks (formerly routines) keep going after the laptop closes. | `/schedule` recipes in [loops-and-routines.md](loops-and-routines.md) |
| 6 | **Build for the next model.** Ship what barely works now; it'll work soon. | `/moat-check` §4, `/unstick` "park it" |
| 7 | **Pick boring tech.** TypeScript and React are well represented in training data. | `/stack-decide` |
| 8 | **Stuck? Wait.** Huge codebases and rare languages still struggle; sometimes the next model is the fix. | `/unstick` |
| 9 | **Give it a target.** Tell it to iterate until done; it can hill-climb anything measurable. | `/hill-climb` |
| 10 | **Everyone codes now.** PMs, designers, data and finance people stay specialists who also code. | `AGENTS.md` is readable by non-engineers; `/query-data` |
| 11 | **Be a cross-discipline generalist.** Engineering + design, product + data. | `/domain-brief`, `/query-data` |
| 12 | **Domain beats code.** The best accounting software comes from a great accountant. | `/domain-brief` → `docs/domain.md` |
| 13 | **Some moats die, some stay.** Switching costs and process power weaken; network effects and scale hold. | `/moat-check` |
| 14 | **Small teams win.** Incumbents must retrain everyone first. | `/moat-check` §3 |
| 15 | **Connect everything with MCP.** The same connectors work across Claude's apps. | [SETUP.md §4](../SETUP.md#4-connect-your-tools-mcp), `/sync-context` |
| 16 | **Still build something people love.** | `/moat-check` verdict, `/cluster-feedback` |

## Part 2: Team tips for Claude Code

| Tip | In this kit |
|---|---|
| Run 3–5 sessions in parallel with `git worktree` | [SETUP.md §6](../SETUP.md#6-parallel-sessions-with-worktrees) |
| Start complex tasks in plan mode; have a second Claude review the plan as a staff engineer | `/plan-first` + `plan-reviewer` agent |
| Invest in CLAUDE.md; update it after every correction | `CLAUDE.md` → `@AGENTS.md`, `/update-rules` |
| Keep a per-project notes directory, updated after each PR | `notes/` |
| Anything done more than once a day becomes a skill, committed to git | `/skillify`, `.claude/skills/` |
| `/techdebt` at the end of a session | `/techdebt` |
| Sync the last 7 days of context from your tools | `/sync-context` |
| Let Claude fix bugs end to end (Slack thread, CI, Docker logs) | `/fix-bug` |
| Make Claude justify changes and review against `main` | `/ship-check` |
| Write detailed specs | `/plan-first` |
| Use subagents to keep the main context clean | `.claude/agents/` |
| Subagent to simplify the final diff, and one for end-to-end verification | `simplifier`, `verifier` |
| PostToolUse hook to auto-format | `.claude/hooks/format.sh` |
| Pre-allow safe permissions in a shared `.claude/settings.json`; don't skip permissions | `.claude/settings.json` |
| Use database CLIs for analytics | `/query-data` |
| Use `/statusline` to show context usage and branch | [SETUP.md §3](../SETUP.md#3-turn-on-the-model-team) |
