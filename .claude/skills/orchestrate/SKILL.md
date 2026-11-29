---
name: orchestrate
description: Run a task as a model team. The main session plans and reviews on high effort, delegates reading and editing to Sonnet subagents on medium effort, and consults the advisor before the plan, on repeated failure, and before declaring done. Use for multi-file features, migrations, refactors, or any task big enough to split.
argument-hint: "[task description]"
effort: high
---

# Orchestrate: plan high, delegate medium, advisor on call

Task: $ARGUMENTS

## 1. Plan (main session, high effort)
- Restate the goal and write "done" as checks that can actually run: test commands, a curl, a screenshot, a query.
- If the approach is uncertain (architecture, migration order, data model), consult the advisor **before** committing to a plan.
- Write the plan to `notes/plan-<slug>.md`: steps, files touched, owner per step (explorer / worker / researcher), and the verification for each step.

## 2. Fan out the reading (parallel, one message)
- `explorer`: map the code paths, entry points and tests involved. Return `file:line` findings, never file dumps.
- `researcher`: pull current docs for every library, API or version the task touches.

Wait for both, then update the plan with what they found.

## 3. Delegate the work
- Split into independent units. One `worker` per unit. Units that touch the same files go to the same worker, one after another.
- Every brief contains: goal, files in scope, constraints, the exact check command, and the report format (diff summary + check output).
- Workers never push, never commit to `main`, never touch files outside their scope.

## 4. Merge and review (main session, high effort)
- Read every diff yourself. Run the full check suite yourself; don't trust a worker's "passed".
- Same error twice in a row → stop retrying. Consult the advisor: is this the wrong place to fix it?
- Before done: ask the advisor "what did I miss?" and add at least one test for the gap it names.
- Optional: `simplifier` on the final diff, `verifier` for an end-to-end run.

## 5. Ship
Report: what changed, which checks ran and their results, open risks. No edits after review unless the checks are re-run.

## Cost rules
- Never do grep/read sweeps in the main session. That's the explorer's job and it keeps your context clean.
- Routine edits go to a worker (Sonnet, medium). Opus is for planning, judgment and review.
- The advisor is for a few key moments, not every turn.
