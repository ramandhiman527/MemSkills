---
name: update-rules
description: Turn a correction or a lesson from this session into a durable rule in AGENTS.md / CLAUDE.md, so the same mistake never repeats. Use right after the user corrects you, after a PR review comment, or when the user says "remember this", "add that to the rules", or "don't do that again".
argument-hint: "[the lesson, or empty to extract it from this session]"
---

# Update the rules

Lesson: $ARGUMENTS (if empty, find the corrections the user made in this session)

1. **Phrase it as a rule**: one line, imperative, specific, checkable.
   - Bad: "be careful with dates"
   - Good: "Store timestamps as UTC `timestamptz`; convert to local time only in the UI layer."
2. **Pick the right file** (MemSkills memory layers):
   - A **rule** ("always/never…") for every agent (Claude, Codex, Gemini, Cursor…) → `AGENTS.md` (M3 procedural)
   - A **fact** ("X works like Y") rather than a rule → `memory/knowledge/<topic>.md` with a source and `verified:` date (M2 semantic), plus a line in `memory/INDEX.md` if the file is new. Add `[check: <path> contains "<text>"]` if the code can confirm it.
   - A **model mistake** (outdated API, wrong version, flag or command) → `memory/knowledge/corrections.md` (M7 parametric corrections), as "models assume X; here it's Y [src]"
   - A **later task** ("we should X once Y") → `notes/followups.md` with a `when:` or `changed:` trigger (M6 prospective)
   - Claude Code-specific (skills, subagents, hooks) → `CLAUDE.md`
   - Personal preference, not for the team → `CLAUDE.local.md` (git-ignored) (M4 personal)
   - Only one folder → `<folder>/AGENTS.md`
3. **Deduplicate.** If a similar rule exists, sharpen it instead of adding a second one. If the new rule contradicts an old one, replace the old one.
   - **Safety rules** (marked `[safety]`: hardware limits, who may run code on a real robot, destructive operations): you may tighten one. Loosen or remove one only when a human explicitly asks, and quote their request in the log.
4. **Keep the file lean.** Memory files load into every session. If `AGENTS.md` passes ~200 lines, move detail into `docs/` and leave a one-line pointer.
5. **Log it.** Append to `notes/rules-changelog.md`: date, rule, what triggered it.
6. Show the diff of the rules file in your reply.
