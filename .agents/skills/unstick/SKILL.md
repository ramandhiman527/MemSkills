---
name: unstick
description: Triage when the agent keeps failing at a task (huge codebase, unusual language, flaky environment, repeated wrong fixes) and decide whether to narrow the scope, add scaffolding, escalate the model, or park it for the next model. Use after 2–3 failed attempts or when the user says "it's going in circles".
argument-hint: "[what keeps failing]"
effort: high
---

# Unstick: $ARGUMENTS

Stop retrying. Diagnose first.

## 1. Name the failure (pick one)
- **Context:** the codebase is too big, so the agent misses the relevant code
- **Knowledge:** an unusual language, an internal DSL, or a library newer than the model's training
- **Feedback:** there's no fast way to tell whether a change worked
- **Spec:** the goal itself is ambiguous or contradictory
- **Capability:** the task really is beyond the current model

## 2. Apply the matching fix
| Failure | Fix |
|---|---|
| Context | Have `explorer` map just the relevant slice; save the map as `memory/knowledge/map-<area>.md` so future sessions can reuse it; work in a smaller sub-directory |
| Knowledge | Have `researcher` pull the docs into `docs/vendor/`; add examples of correct code to AGENTS.md |
| Feedback | Build the check first (test, script, screenshot), then `/hill-climb` |
| Spec | Ask the user 3 sharp questions; write the answers into the plan |
| Capability | Raise effort (`/effort xhigh`), switch to a stronger model (`/model`), or consult the advisor |

## 3. Still stuck? Park it, on purpose
Sometimes the answer is to wait for the next model. Write `notes/parked/<slug>.md` with the goal, what was tried, where it broke, and the test that would prove success. When a new model ships, rerun it.
