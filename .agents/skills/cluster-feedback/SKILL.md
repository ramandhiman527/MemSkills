---
name: cluster-feedback
description: Collect user feedback from a source (GitHub issues, a connected app via MCP, a support export, or a pasted feed) and cluster it into themes with counts, quotes and suggested actions. Built to run on repeat, e.g. "/loop 30m /cluster-feedback github". Use for product feedback triage, launch-day monitoring, or weekly user-signal reviews.
argument-hint: "[source: github | <mcp server name> | path/to/export.csv]"
---

# Cluster feedback from $ARGUMENTS

## 1. Collect only what's new
- Read `notes/feedback/state.md` for the last-seen timestamp or ID. Create it if missing.
- Pull items newer than that from the source:
  - `github` → `gh issue list --state open --limit 100 --json number,title,body,createdAt,labels`
  - an MCP server name → use that connector's search/list tools
  - a file path → read the file
- No new items → reply `no new feedback since <time>` and stop.

## 2. Cluster
- Group by the underlying user problem, not by the words used.
- Per cluster: a short name, a count, 1–2 representative quotes (short, with links), severity (blocker / pain / wish), and whether it's **new** or **growing**.
- Merge into the existing clusters in `notes/feedback/clusters.md` rather than starting over each run.

## 3. Output
- Update `notes/feedback/clusters.md` (ranked by count × severity) and the last-seen marker in `state.md`.
- Reply with only what changed: new clusters, clusters that grew, and any blocker. Five lines max.

## Rules
- Read-only towards the source: don't reply, label or close anything unless asked.
- Leave personal data (emails, handles) out of the notes files.
