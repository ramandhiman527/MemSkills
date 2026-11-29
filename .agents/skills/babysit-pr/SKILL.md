---
name: babysit-pr
description: Keep a pull request healthy. Fix failing CI, rebase on the base branch, and address review comments. Built to run on repeat, e.g. "/loop 15m /babysit-pr 123". Use when asked to watch, tend, babysit or land a PR.
argument-hint: "[PR number, or empty for the current branch's PR]"
allowed-tools: Bash(gh pr view *) Bash(gh pr checks *) Bash(gh run view *) Bash(gh run list *) Bash(git fetch *) Bash(git status *) Bash(git diff *) Bash(git log *)
---

# Babysit PR $ARGUMENTS

## Current state
!`gh pr view $ARGUMENTS --json number,title,state,mergeable,reviewDecision,headRefName,baseRefName 2>/dev/null || echo "no PR found"`

!`gh pr checks $ARGUMENTS 2>/dev/null || echo "no checks"`

## Each run, in this order (stop at the first item that needs work)
1. **Merged or closed?** Say so in one line and tell the user to cancel the loop.
2. **Merge conflict / behind base?** `git fetch`, rebase onto the base branch, resolve conflicts that are mechanical. If a conflict needs a product decision, stop and ask.
3. **CI red?** Pull the failing job log (`gh run view <id> --log-failed`), find the root cause, push a minimal fix. Flaky test → re-run once; if it fails again, treat it as real.
4. **New review comments?** Address each one in code, or reply with the reason you didn't. Never resolve a thread you didn't address.
5. **All green and quiet?** Reply with one line: `PR #N: green, no new comments`.

## Rules
- Pushing to the PR branch is fine. Force-push only after a rebase, with `--force-with-lease`. Never push to the base branch, never merge.
- Keep fixes scoped to the PR. Unrelated problems go in `notes/followups.md`.
- Keep the output short: this runs many times.
