---
name: recall
description: Load the relevant project memory before starting a task. Resumes working memory (notes/now.md), surfaces due follow-ups, reads model corrections, then opens only the matching knowledge files and past episodes, and returns a short brief with sources. Use at the start of any non-trivial task or session, when returning to an area of the code, or when the user asks "what do we know about X", "where was I" or "have we done this before".
argument-hint: "[task or topic]"
---

# Recall: $ARGUMENTS

## Due now
!`python3 memory/lint.py --due 2>/dev/null || echo "memory/lint.py not available: read notes/now.md and notes/followups.md by hand"`

1. **Resume first (working + prospective memory).** If the output above is empty or wasn't run, run `python3 memory/lint.py --due` yourself, or read `notes/now.md` and `notes/followups.md`.
   - `notes/now.md` is `active` or `blocked` → that task comes first. Confirm with the user before switching to a different one.
   - Due follow-ups → list them in the brief, but don't start them unasked.
   - Session logs not yet distilled → suggest running `remember` for them.
2. **Read the map.** Open `memory/INDEX.md`. If it doesn't exist, say so, suggest `/consolidate`, and continue with `AGENTS.md` only.
3. **Read corrections (parametric memory).** If `memory/knowledge/corrections.md` exists, read it. It's short, and it lists where models go wrong on this stack.
4. **Select.** From the INDEX, pick at most 5 entries whose summary matches the task. Prefer knowledge over episodes, and recent over old.
   - Robotics: match the episode's `env:` (sim or real) and `robot:` to the task. Results from sim aren't evidence about hardware.
5. **Search episodes.** Grep `memory/episodes/` for the task's key nouns (module names, error strings, topic names). Don't read every file.
6. **Check freshness before trusting.**
   - `verified:` more than 60 days old → flag it as possibly stale.
   - For a fact or episode about specific files, `git log --since=<verified date> -- <files>` shows whether the code changed since. If it did, treat the memory as a hypothesis.
   - Facts with `[check: …]` were verified by `python3 memory/lint.py`. If the lint reports a failed check, the fact is stale.
7. **Brief.** At most 15 lines:
   ```
   RESUME        - active task from notes/now.md, or "none"
   DUE           - follow-ups that are due [notes/followups.md]
   KNOWN FACTS   - fact [source] (stale? flag it)
   CORRECTIONS   - model mistakes that apply to this task [corrections.md]
   PAST ATTEMPTS - what was tried, what happened [episode file] (env: sim | real)
   RULES         - from AGENTS.md that apply (safety rules first)
   GAPS          - what memory doesn't cover; verify these in the code
   ```
8. **Set working memory.** Starting a new task? Write the goal and first step into `notes/now.md` (`status: active`, `updated:` now, `target:`). Start today's session log in `notes/sessions/` if there isn't one.
9. Carry on with the task. Don't copy the whole brief into later messages.

Memory is a hint, not ground truth. If the code disagrees with memory, trust the code and note the conflict in the session log for `remember`.
