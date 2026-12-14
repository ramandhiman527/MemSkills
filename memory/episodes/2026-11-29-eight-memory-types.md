---
type: episode
topic: eight-memory-types
summary: Memory Model v0.2, eight memory types with robustness checks; memory/lint.py in every project; Claude memory hooks; robotics coverage
verified: 2026-11-29
sources: [docs/memory-architecture.md, templates/project/memory/lint.py, .claude/hooks/memory.sh]
agent: Claude Code (Opus 5.5)
env: none
---
## Goal
Make working, session, semantic, episodic, procedural, prospective, parametric and cache memory robust, in every agent and for robotics.

## Outcome
Shipped on `feat/memory-types`, stacked on PR #3. One stdlib checker (`memory/lint.py`) is shipped to projects and used by `validate.py`, with 23 unit tests. Claude hooks for SessionStart, PreCompact and SessionEnd. Four memory skills and the robotics pack updated.

## What worked
- One mechanism per type, all of them plain files, so every agent gets the same behaviour; hooks only automate.
- Testing against a real installed project with the robotics pack: it exposed a false "bad check" from a `[check: …]` mentioned inside backticks.

## What failed and why
- A fresh install with the robotics pack failed the lint until checks inside `code` and fenced blocks were skipped. Always run the shipped lint on a fresh install.
- `$(touch pwned) exists` is rejected as a malformed check, never run. The test first expected a different message.
- docs.ros.org blocks fetches; the GitHub doc source says colcon "is an iteration on" catkin, not "replaced" it. Quote sources exactly.

## Lessons
- Anything installed into projects needs a CI step that runs it on a fresh install.
- Memory that can trigger actions (checks, hooks) must be declarative: memory can be poisoned.

## Follow-ups
- Draft the episode automatically from the session log at SessionEnd (Phase 2).
- Port `memory/lint.py` to the TypeScript `memskills lint`.
