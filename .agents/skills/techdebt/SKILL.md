---
name: techdebt
description: End-of-session cleanup of the code touched today. Finds and removes duplication, dead code, leftover debug output, stale TODOs and needless complexity, without changing behaviour. Use at the end of a session, before opening a PR, or when asked to clean up or simplify.
argument-hint: "[optional: path or 'branch' to limit scope]"
disable-model-invocation: true
---

# Tech-debt sweep

## Scope
!`git diff --stat $(git merge-base HEAD origin/main 2>/dev/null || echo HEAD~5)...HEAD 2>/dev/null | tail -20`

Limit to files changed on this branch (or `$ARGUMENTS` if given).

## Look for
1. Duplicated logic introduced this session. Extract it only if it appears 3+ times or is clearly the same concept.
2. Dead code: unused exports, params, branches, feature flags that are fully rolled out.
3. Debug leftovers: `console.log`, `print`, commented-out blocks, temporary files.
4. TODOs added this session: fix them now, or move them to `notes/followups.md` with context.
5. Over-engineering: abstractions with one caller, config nobody sets.

## Rules
- Behaviour must not change. Run the tests before and after; both runs must match.
- One concern per commit, so each change is easy to review or revert.
- Report: what you removed, what you deliberately left, and the test results.
