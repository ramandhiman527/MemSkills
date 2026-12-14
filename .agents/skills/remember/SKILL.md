---
name: remember
description: Write an episodic memory of this session (goal, what worked, what failed, lessons, follow-ups) to memory/episodes/, distilled from the session log, so future sessions in any coding agent can learn from it. Also files follow-ups with triggers, model corrections, and resets working memory. Use at the end of a session, after merging a PR, after an incident, a tricky bug or a hardware test, or when the user says "remember this session" or "log what we learned".
argument-hint: "[optional short title]"
---

# Remember this session

## 1. Gather
- The session log: today's `notes/sessions/<date>-*.md`, plus any older log with `distilled: no`. It's the raw record; prefer it over your recollection.
- Working memory: `notes/now.md` (goal, what was verified).
- What changed: `git log --oneline` and `git diff --stat` for this session's commits.
- Attempts that failed, and why. These are the most valuable part.
- Corrections the user made, and any API, version or command a model got wrong.
- Facts discovered that weren't in `memory/knowledge/`.
- Robotics: where it ran (`sim`, `real` or both), on which robot, and every `[hw]` event.

## 2. Write `memory/episodes/<YYYY-MM-DD>-<slug>.md`
```markdown
---
type: episode
topic: <slug>
summary: <one line for the INDEX>
verified: <today>
sources: [<PR/commit/issue refs, bag or log paths>]
agent: <which harness and model did the work>
env: <sim | real | both | none>      # optional; use it for robotics
robot: <name>                         # optional
---
## Goal
## Outcome            (shipped / partial / abandoned, plus a link)
## What worked
## What failed and why
## Lessons            (each one: a candidate rule or fact)
## Follow-ups
```
Keep it under 40 lines. Write facts, not narration. Results from sim and from the real robot go in separate bullets, never merged.

## 3. File what belongs elsewhere
- **Follow-ups** → `notes/followups.md`, each with a trigger: `| when: <date>` or `| changed: <glob> | added: <today>`, plus `owner:` and `why:`. An item without a trigger is a wish, not a follow-up.
- **A model got something wrong** (outdated API, wrong version or flag) → add a line to `memory/knowledge/corrections.md` with a source.
- **A stable fact the code can confirm** → add `[check: <path> contains "<text>"]` to it in the knowledge file.

## 4. Update the map
Add one line to the "Recent episodes" section of `memory/INDEX.md`: `- [episodes/<file>](episodes/<file>): <summary>`. Keep only the latest 15 there; older ones stay findable by search. Bump the episode and unconsolidated counts on the Stats line.

## 5. Close the session
- Set `distilled: <episode file>` in each session log you used.
- Reset `notes/now.md`: `status: done` (or `idle`), `updated:` now. If the task continues, leave it `active` with the next step written down.
- Run `python3 memory/lint.py`. It must pass.

## 6. Promote right away if it's obvious
A lesson that is clearly a rule ("never X", "always Y") → run `/update-rules` now. Otherwise leave it for `/consolidate`.

## Never write
Secrets, tokens, customer data, or personal opinions about people.
