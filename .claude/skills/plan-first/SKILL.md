---
name: plan-first
description: Write an implementation plan and have it reviewed by a staff-engineer subagent before any code is written. Use for complex tasks, anything touching more than 3 files, schema or API changes, or when a previous attempt went sideways and needs a re-plan.
argument-hint: "[what to build or fix]"
effort: high
---

# Plan first, then build

Goal: $ARGUMENTS

Do not edit any source file during this skill.

1. **Understand.** Delegate code reading to the `explorer` subagent. Ask it for entry points, call sites, existing tests and conventions, as `file:line` references.
2. **Draft the plan** in `notes/plan-<slug>.md`:
   - Problem and the user-visible outcome
   - Approach, plus one alternative you rejected and why
   - Ordered steps, each with the files it touches
   - **Verification per step** (exact commands or observable behaviour)
   - Risks, rollbacks, and anything irreversible (migrations, deletes, pushes)
3. **Review.** Hand the plan to the `plan-reviewer` subagent. Address every blocking comment in the file.
4. **Present** the final plan in 10 lines or fewer and stop. Implementation starts only after the user approves (or runs `/orchestrate` with the plan).

## When to re-plan
If implementation hits two unexpected failures, or the diff grows past what the plan described: stop, come back to this skill, and update the plan file with what you learned. Never patch around a broken plan.
