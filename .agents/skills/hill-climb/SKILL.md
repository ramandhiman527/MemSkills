---
name: hill-climb
description: Give the model a measurable target and iterate until it is hit. Use when there is a score, test suite, benchmark, bundle size, latency budget, lint count, or eval to drive toward, e.g. "make all tests pass", "get p95 under 200ms", "Lighthouse above 95".
argument-hint: "[target, e.g. 'npm test passes' or 'bundle < 200kb']"
effort: high
---

# Hill-climb to a target

Target: $ARGUMENTS

## Setup (once)
1. Turn the target into **one command that prints a number or pass/fail**. If none exists, write a small script in `scripts/` first.
2. Run it and record the baseline in `notes/climb-<slug>.md`.
3. State the stop conditions: target met, OR 3 iterations in a row with no improvement, OR the next step needs an irreversible action.

## Loop
For each iteration:
1. Form one hypothesis ("the slow part is X because Y").
2. Make the smallest change that tests it.
3. Re-run the measure command. Append a line to the log: `iteration | change | before → after`.
4. Better → keep it. Same or worse → revert it (`git checkout -- <files>`) and try a different hypothesis.

## Rules
- Never game the metric: no deleting tests, skipping cases, hardcoding outputs, or loosening thresholds. If the target itself looks wrong, stop and say so.
- Commit locally after each kept improvement so any step can be rolled back.
- Plateau → switch strategy (profile, read the docs, ask the advisor) rather than repeating small tweaks.

## Report
Baseline → final, the iteration log, and what you would try next.
