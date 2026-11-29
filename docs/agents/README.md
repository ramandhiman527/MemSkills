# Setting up MemSkills in each coding agent

One source of truth, read by every agent:
- **Rules:** `AGENTS.md`
- **Skills:** `.agents/skills/<name>/SKILL.md`
- **Memory:** `memory/INDEX.md` → `memory/knowledge/`, `memory/episodes/`

`./install.sh --project <repo> --agents all` creates the per-agent glue below. Paths were checked against each tool's docs on **2026-11-29**. These tools move fast; if something doesn't load, check the tool's docs and open an issue.

## Compatibility matrix

| Agent | Reads `AGENTS.md` | Reads `.agents/skills/` | Extra glue MemSkills adds | Status |
|---|---|---|---|---|
| [Claude Code](#claude-code) | via `CLAUDE.md` → `@AGENTS.md` | via `.claude/skills` → symlink | `CLAUDE.md`, `.claude/` (agents, hooks, settings) | ✅ tested |
| [OpenAI Codex](#openai-codex) | ✅ native | ✅ native | none | ✅ documented |
| [Gemini CLI](#gemini-cli) | via `.gemini/settings.json` | ✅ native (alias) | `.gemini/settings.json` | ✅ documented |
| [Google Antigravity](#google-antigravity) | via rule file | ✅ native | `.agents/rules/memskills.md` | ✅ documented |
| [Cursor](#cursor) | ✅ native | ✅ native | none | ✅ documented |
| [Kimi Code CLI](#kimi-code-cli) | ✅ (`/init` writes it) | ✅ native | none | ✅ documented |
| [OpenCode](#opencode) | ✅ native | ✅ native | none | ✅ documented |
| [Hermes Agent](#hermes-agent) | point it at the file | via `external_dirs` | one line in `~/.hermes/config.yaml` | 🔶 partly documented |
| [DeepSeek Harness](#deepseek-harness-dsh) | ✅ native | ❓ path to verify | `CLAUDE.md` also read | ❓ to verify |
| [Prime Agent](#prime-agent) | ✅ native | ❓ path to verify | `CLAUDE.md` also read | ❓ to verify |

✅ tested = run end to end in this repo · ✅ documented = the vendor's docs confirm the paths · 🔶 = partly documented · ❓ = open issue, help wanted

### What carries over, and what doesn't
| Feature | Portable? |
|---|---|
| Skill body (markdown steps) | ✅ everywhere |
| `name`, `description` frontmatter | ✅ everywhere (keep `description` ≤ 1024 chars) |
| `argument-hint`, `effort`, `model`, `allowed-tools`, `context: fork` | Claude Code only; ignored elsewhere |
| `` !`cmd` `` dynamic context lines | Claude Code runs them before the model sees the skill. Other agents see the command as text and usually run it themselves. |
| `$ARGUMENTS` | Claude Code; Kimi Code has its own named args. Other agents read it as "the user's input". |
| Subagents (`.claude/agents/`) | Claude Code format. Other agents: reuse the body as a role prompt. |
| Hooks, permissions (`.claude/settings.json`) | Claude Code only. `.claude/hooks/format.sh` is plain bash you can reuse. |
| `memory/` and `notes/` files (all memory types) | ✅ everywhere (plain markdown) |
| `memory/lint.py` (memory checks, `--due`) | ✅ everywhere with Python 3; stdlib only |
| Memory hooks (`.claude/hooks/memory.sh`: `SessionStart`, `PreCompact`, `SessionEnd`) | Claude Code only. Other agents do the same steps from `AGENTS.md`: run `lint.py --due` at the start, keep `notes/now.md` current, log the session. The script is plain bash you can wire into another agent's hooks. |

---

## Claude Code
```bash
./install.sh --project ~/code/app --agents claude
```
- `CLAUDE.md` contains `@AGENTS.md`, so the rules are shared.
- `.claude/skills` is a symlink to `../.agents/skills`.
- `.claude/agents/` holds the 6 subagents; `.claude/settings.json` sets the model team, permissions and the format hook.
- Check: `/agents`, then type `/` and look for `recall`, `remember`, `orchestrate`.
- Full guide: [SETUP.md](../../SETUP.md).

## OpenAI Codex
- Reads `AGENTS.md` and scans `.agents/skills` from your working directory up to the repo root. No glue needed.
- Invoke a skill: `$recall` or pick it from `/skills`.
- Personal skills across projects: `./install.sh --global --agents codex` (installs to `~/.agents/skills`).

## Gemini CLI
- By default it loads `GEMINI.md`. MemSkills adds `.gemini/settings.json`:
  ```json
  { "context": { "fileName": ["AGENTS.md", "GEMINI.md"] } }
  ```
- Skills load from `.agents/skills` (alias of `.gemini/skills`). Check with `/skills list`; `/skills reload` after edits.

## Google Antigravity
- Skills load from `.agents/skills/`. Global skills: `~/.gemini/config/skills/` (`--global` links them there).
- Rules load from `.agents/rules/`. MemSkills adds `.agents/rules/memskills.md` (always on), which points the agent at `AGENTS.md` and `memory/INDEX.md`.

## Cursor
- Reads `AGENTS.md` and loads skills from `.agents/skills/` (and `.cursor/skills/`). No glue needed.
- **Known issue:** Cursor also auto-imports `~/.claude/skills` and `~/.codex/skills`, so with a global install you may see a skill listed twice. Keep personal skills in one place, or install per-project only.

## Kimi Code CLI
- Project skills: `.agents/skills/` (or `.kimi-code/skills/`). User skills: `~/.agents/skills/`.
- Invoke with `/skill:recall`, `/skill:orchestrate <task>`, and so on.
- `AGENTS.md` is its project context file (`/init` generates one; keep MemSkills' version).

## OpenCode
- Reads `AGENTS.md`; skills load from `.opencode/skills/`, `.claude/skills/` and `.agents/skills/`.
- Because `.claude/skills` is a symlink to `.agents/skills`, OpenCode sees each skill twice with the same content. Higher precedence wins, so this is harmless. To silence it, remove the symlink if you don't use Claude Code.

## Hermes Agent
Hermes keeps its own skills in `~/.hermes/skills/`. Point it at the shared folders:
```yaml
# ~/.hermes/config.yaml
skills:
  external_dirs:
    - ~/.agents/skills              # global MemSkills install
    - ~/code/app/.agents/skills     # a specific project
```
Hermes has its own long-term memory (MEMORY.md, USER.md, session search). Tell it once: *"In this repo, project memory lives in `memory/INDEX.md`. Use the recall and remember skills."*

## DeepSeek Harness (`dsh`)
- Reads `AGENTS.md` and `CLAUDE.md`, so the rules and the memory pointer work without changes.
- Skills are supported, but the project skills path isn't confirmed yet. Try `.agents/skills` first, then `.claude/skills`, and report what works in an issue.

## Prime Agent
- Reads `AGENTS.md` (and `CLAUDE.md`) by walking up the directory tree, plus `~/.prime/agent/AGENTS.md` globally. Run `/reload` after edits.
- Implements the Agent Skills standard, but the skills path isn't confirmed yet. Same request as above: tell us what works.

---

## One-time global setup (optional)
```bash
./install.sh --global --agents all
```
Copies skills to `~/.agents/skills/`, links them into `~/.claude/skills/` and `~/.gemini/config/skills/`, copies subagents to `~/.claude/agents/`, and prints the Hermes snippet. It never overwrites existing files.

## Keeping it in sync
Edit skills **only** in `.agents/skills/`. Run `python3 scripts/validate.py` before committing; CI runs it on every PR.
