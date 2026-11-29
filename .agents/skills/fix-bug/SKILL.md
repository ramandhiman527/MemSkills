---
name: fix-bug
description: Fix a bug end to end from a report. Takes a pasted bug thread, issue number, stack trace, log file, or failing CI run, then reproduces it, finds the root cause, fixes it, and proves it with a regression test. Use when the user reports something broken, throwing, failing or slow.
argument-hint: "[issue #, error message, or paste the thread]"
effort: high
---

# Fix bug: $ARGUMENTS

You own the outcome, not just the patch.

1. **Gather.** If it's an issue number, `gh issue view`. If it's a CI run, pull the failed log. If it's a distributed system, read the container logs (`docker compose logs --since 30m <svc>`). If a connected app (Slack, Linear, Sentry…) holds the thread, read it there.
2. **Reproduce** before changing anything. Write a failing test, or a script in `scripts/repro-<slug>.sh`, that shows the bug. Can't reproduce? Say what you tried and what you need. Don't guess-fix.
3. **Root cause.** Trace from the symptom to the first wrong value. Write one sentence: "X happens because Y." Delegate wide code searches to `explorer`.
4. **Fix** at the root cause, not at the symptom. Keep the diff minimal.
5. **Prove it.** The repro now passes; the full test suite still passes; check nearby call sites for the same bug.
6. **Report:** cause (1 sentence), fix (1–3 bullets), the test that guards it, and any related bugs you found but didn't fix.

If the fix would touch an API contract, a migration or a security boundary, stop after step 3 and propose a plan instead.
