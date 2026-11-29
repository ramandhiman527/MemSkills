---
name: recall
description: Load the relevant project memory before starting a task. Reads memory/INDEX.md, opens only the matching knowledge files and past episodes, and returns a short brief with sources. Use at the start of any non-trivial task, when returning to an area of the code, or when the user asks "what do we know about X" or "have we done this before".
argument-hint: "[task or topic]"
---

# Recall: $ARGUMENTS

1. **Read the map.** Open `memory/INDEX.md`. If it doesn't exist, say so, suggest running `/consolidate` to create it, and continue with `AGENTS.md` only.
2. **Select.** From the INDEX, pick at most 5 entries whose summary matches the task. Prefer knowledge over episodes, and recent over old.
3. **Search episodes.** Search `memory/episodes/` for the task's key nouns (module names, error strings, feature names). Grep is fine; don't read every file.
4. **Read only what you selected.** Skip any file whose `verified:` date is more than 90 days old unless nothing else covers the topic; if you use one, flag it as possibly stale.
5. **Brief.** Reply with at most 15 lines:
   ```
   KNOWN FACTS   - fact [source]
   PAST ATTEMPTS - what was tried, what happened [episode file]
   RULES THAT APPLY - from AGENTS.md
   GAPS          - what memory doesn't cover; verify these in the code
   ```
6. Carry on with the task. Don't copy the whole brief into later messages.

Memory is a hint, not ground truth. If the code disagrees with memory, trust the code and note the conflict for `/remember`.
