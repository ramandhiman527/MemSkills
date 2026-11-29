---
name: consolidate
description: Consolidate project memory. Merges recent episodes into knowledge files, proposes new rules and skills from repeated lessons, archives stale or superseded entries, re-verifies old facts, and rebuilds memory/INDEX.md. Use weekly, when memory/episodes has 10+ unconsolidated files, before a release, or when the user asks to clean up or organise memory.
argument-hint: "[--verify to also re-check facts older than 60 days]"
effort: high
---

# Consolidate memory $ARGUMENTS

Work on a branch: `git switch -c memory/consolidate-<date>`. Every change lands as a reviewable PR.

## 1. Inventory
- List the episodes that aren't marked `consolidated: true`.
- List the knowledge files and their `verified:` dates.

## 2. Merge episodes into knowledge
For each lesson or fact in the unconsolidated episodes:
- It already exists in knowledge → confirm it, bump `verified:`, and add the episode as a source.
- It's new and durable → add it to the right `memory/knowledge/<topic>.md`. Create the file if needed, with frontmatter.
- It contradicts knowledge → check the code to see which is true, fix the file, and note the correction in the PR description.

Then mark the episode `consolidated: true` in its frontmatter.

## 3. Propose promotions (don't apply silently)
- A lesson that appears in **2 or more** episodes and is a do/don't → propose a rule for `AGENTS.md` (via `/update-rules`).
- A multi-step procedure repeated 2+ times → propose a new skill (via `/skillify`).

List the proposals in the PR description with the episodes that support them.

## 4. Forget
- Episodes older than 90 days and consolidated → move to `memory/archive/episodes/`.
- Knowledge contradicted by the code, or about deleted features → delete it, giving the reason in the commit message.

## 5. Verify (with `--verify`)
For each knowledge file with `verified:` older than 60 days, spot-check 3 facts against the code. Correct them or bump the date.

## 6. Rebuild `memory/INDEX.md`
```markdown
# Memory index. Read this first; open only what you need.
## Knowledge
- [knowledge/<topic>.md](knowledge/<topic>.md): <summary> (verified <date>)
## Recent episodes (latest 15)
- [episodes/<file>](episodes/<file>): <summary>
## Stats
<n> knowledge files · <n> episodes (<n> unconsolidated) · last consolidated <date>
```
Keep it under 60 lines.

## 7. Report
Counts (merged / promoted-proposed / archived / corrected) and the PR link.
