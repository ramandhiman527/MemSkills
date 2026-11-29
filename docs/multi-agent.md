# Using this kit with other coding agents

The kit is Claude Code-first, but the core is portable.

| Piece | Claude Code | Other agents (Codex, Cursor, Gemini CLI, Copilot…) |
|---|---|---|
| Rules | `CLAUDE.md` → imports `AGENTS.md` | `AGENTS.md` is the cross-tool convention most agents read. Check yours. |
| Skills | `.claude/skills/<name>/SKILL.md` | The SKILL.md format (folder + YAML frontmatter + markdown) is an open format that several tools now read. Point or symlink your tool's skills folder at `.claude/skills/`. |
| Subagents | `.claude/agents/*.md` | Tool-specific. Reuse the body text as role prompts. |
| Hooks / permissions | `.claude/settings.json` | Tool-specific. Keep `.claude/hooks/format.sh`; it's plain bash. |
| Notes | `notes/` | Plain markdown. Works everywhere. |

## Symlink pattern
Keep one source of truth and link other tools to it. Check each tool's docs for its exact rules file and skills folder, then:
```bash
# example: a tool that reads GEMINI.md instead of AGENTS.md
ln -s AGENTS.md GEMINI.md

# example: a tool that reads skills from its own folder (replace <tool-skills-dir>)
mkdir -p "$(dirname <tool-skills-dir>)" && ln -s ../.claude/skills <tool-skills-dir>
```

## Portability rules when writing skills
- Keep the steps in plain markdown. Claude-only frontmatter (`effort`, `context: fork`, `allowed-tools`) is ignored by tools that don't understand it.
- Refer to subagents by role ("delegate code reading to an explorer"). Tools without subagents just do the step inline.
- Put shell logic in `scripts/`, not in tool-specific syntax.
