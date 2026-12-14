---
name: remember
description: Write an episodic memory of this session (goal, what worked, what failed, lessons, follow-ups) to memory/episodes/, so future sessions in any coding agent can learn from it. Use at the end of a session, after merging a PR, after an incident or tricky bug, or when the user says "remember this session" or "log what we learned".
argument-hint: "[optional short title]"
---

# Remember this session

## 1. Gather
- The goal of the session, in one sentence.
- What changed: `git log --oneline` and `git diff --stat` for this session's commits.
- Attempts that failed, and why. These are the most valuable part.
- Corrections the user made.
- Facts discovered that weren't in `memory/knowledge/`.

## 2. Write `memory/episodes/<YYYY-MM-DD>-<slug>.md`
```markdown
---
type: episode
topic: <slug>
summary: <one line for the INDEX>
verified: <today>
sources: [<PR/commit/issue refs>]
agent: <which harness and model did the work>
---
## Goal
## Outcome            (shipped / partial / abandoned, plus a link)
## What worked
## What failed and why
## Lessons            (each one: a candidate rule or fact)
## Follow-ups
```
Keep it under 40 lines. Write facts, not narration.

## 3. Update the map
Add one line to the "Recent episodes" section of `memory/INDEX.md`: `- [episodes/<file>](episodes/<file>): <summary>`. Keep only the latest 15 there; older ones stay findable by search. Bump the episode and unconsolidated counts on the Stats line.

## 4. Promote right away if it's obvious
A lesson that is clearly a rule ("never X", "always Y") → run `/update-rules` now. Otherwise leave it for `/consolidate`.

## Never write
Secrets, tokens, customer data, or personal opinions about people.
