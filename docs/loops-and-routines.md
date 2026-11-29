# Loops and scheduled tasks: give every chore a loop

Three ways to repeat work in Claude Code. Pick by where it must run.

| | `/loop` | Desktop scheduled task | Cloud scheduled task (`/schedule`, formerly routines) |
|---|---|---|---|
| Runs on | Your machine, inside the open session | Your machine | Anthropic cloud |
| Laptop can be closed | No | No | **Yes** |
| Local files | Yes | Yes | No (fresh clone of your repo) |
| Minimum interval | 1 minute | 1 minute | 1 hour |
| Lifetime | Recurring loops expire after 7 days | Persistent | Persistent |
| Best for | Polling a deploy, babysitting a PR right now | Local chores | Nightly / weekly jobs, GitHub-event jobs |

Cloud scheduled tasks need a claude.ai subscription login (Pro, Max, Team or Enterprise) and GitHub access to the repo.

## `/loop` recipes (in a session)
```text
/loop 15m /babysit-pr 123          # fix CI, rebase, answer review comments
/loop 30m /cluster-feedback github # re-cluster new issues every 30 min
/loop 5m check if the deploy finished and tell me what happened
/loop check CI and address review comments   # no interval: Claude picks the pace
/loop                                         # runs .claude/loop.md
```
- A skill only runs inside `/loop` if Claude may invoke it itself. Skills with `disable-model-invocation: true` (like `/techdebt`) arrive as plain text instead.
- Stop a self-paced loop with `Esc`. Ask "what scheduled tasks do I have?" to list them, and "cancel the deploy check" to remove one.
- Pick odd minutes for exact timing (for example `3 9 * * *`). Fire times on `:00` and `:30` get jitter.

## Cloud recipes (run while you sleep)
Run these inside any `claude` session in the repo:
```text
/schedule every weekday at 8:40am, run /sync-context 1 and open a PR with the notes file
/schedule nightly at 2:17am, run /techdebt on main's last 24h of merges and open a PR if anything changed
/schedule every Monday 9:13am, run /cluster-feedback github and post the top 5 clusters as an issue
/schedule add a GitHub trigger to my nightly review for pull requests opened in <owner>/<repo>
```
Manage them with `/schedule list`, `/schedule update`, `/schedule run`, or on the web at claude.ai/code/routines.

Cloud tasks run on their own without permission prompts. Give them narrow prompts, have them open PRs rather than push to `main`, and review what they produce.
