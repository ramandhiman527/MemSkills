---
name: ship-check
description: Final review before declaring work done or opening a PR. Diffs the branch against main, justifies every change, hunts for what was missed, and adds at least one test for the biggest gap. Use when about to say "done", before a PR, or when asked to review a branch.
argument-hint: "[base branch, default main]"
effort: high
---

# Ship check

## The diff
!`git diff --stat $(git merge-base HEAD origin/main 2>/dev/null || git merge-base HEAD main 2>/dev/null || echo HEAD~1)...HEAD 2>/dev/null || echo "no diff available"`

If a base branch was given ($ARGUMENTS), re-run the diff against that branch instead of `main`.

## 1. Justify every hunk
For each changed file, one line: why this change is needed for the goal. Anything you can't justify → revert it or move it to `notes/followups.md`.

## 2. What did I miss?
Check each item and write down what you found:
- Edge cases: empty, null, huge, unicode, concurrent, offline, slow network
- Error paths: what does the user see when this fails?
- Security: authz on new endpoints, input validation, secrets in code or logs
- Data: migrations reversible? backfill needed?
- Call sites and docs that still describe the old behaviour
- Was the advisor consulted? If one is configured, ask it "what did I miss?" now.

## 3. Add a test
Write **at least one** new test for the biggest gap found in step 2. Run the full suite.

## 4. Verdict
`SHIP` or `NOT YET`, plus the checks you ran and their results, and the risks left open. If the diff needs an end-to-end run, hand it to the `verifier` subagent.
