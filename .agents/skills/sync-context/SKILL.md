---
name: sync-context
description: Pull the last N days (default 7) of context from connected apps (GitHub plus any MCP connectors such as Slack, Linear, Notion, Google Drive) into one dated brief, so a session starts with current decisions, open threads and blockers. Use at the start of the week, before planning, or when returning to a project after time away.
argument-hint: "[days, default 7]"
---

# Sync context

Window: the last $ARGUMENTS days (use 7 if no number was given).

## 1. Sources
- **GitHub (always):** merged PRs, open PRs awaiting you, new issues, failed main-branch runs.
  `gh pr list --state merged --search "merged:>=<date>"`, `gh pr list --search "review-requested:@me"`, `gh issue list --search "created:>=<date>"`
- **Connectors:** for each connected MCP server that holds team communication or docs, search the same window for decisions, questions directed at the user, and changes to specs.
- Skip any source that isn't connected. List the skipped ones at the end.

## 2. Write `notes/context-<YYYY-MM-DD>.md`
```
## Decisions made
## Open questions waiting on me
## Shipped
## In flight
## Risks / blockers
## Sources skipped
```
Each line ends with a link to where it came from. Summarize; don't copy whole messages.

## 3. Reply
The 5 most important lines, then the file path.
