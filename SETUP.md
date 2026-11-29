# Setup

About 15 minutes from zero to skills, memory and the model team in your project. Claude Code is the reference agent; [docs/agents/](docs/agents/README.md) covers the other 9.

## 0. Check prerequisites
```bash
git clone https://github.com/ramandhiman527/MemSkills.git ~/MemSkills
cd ~/MemSkills && chmod +x install.sh scripts/*.sh .claude/hooks/*.sh
./scripts/doctor.sh
```
Anything marked ✗ is required: see [PREREQUISITES.md](PREREQUISITES.md).

## 1. Install into a project (recommended)
```bash
./install.sh --project ~/code/my-startup --agents all
# or pick agents:  --agents claude,codex,gemini
```
This adds, without overwriting anything:
| Path | For |
|---|---|
| `.agents/skills/` (19 skills) | every agent |
| `AGENTS.md` | every agent: rules + memory protocol (fill in the `<placeholders>`) |
| `memory/INDEX.md`, `memory/knowledge/`, `memory/episodes/` | every agent: project memory |
| `notes/` | working scratch: plans, follow-ups |
| `CLAUDE.md`, `.claude/` (skills link, agents, settings, hooks, loop.md) | Claude Code |
| `.gemini/settings.json` | Gemini CLI loads `AGENTS.md` |
| `.agents/rules/memskills.md` | Antigravity |

Commit it so teammates, CI and cloud sessions get the same setup:
```bash
cd ~/code/my-startup
git add .agents AGENTS.md CLAUDE.md memory notes .claude .gemini .gitignore
git commit -m "Add MemSkills: skills, memory, agent setup"
```

## 2. Or install personal skills for all projects
```bash
./install.sh --global --agents all
```
Skills go to `~/.agents/skills/` and are linked into `~/.claude/skills/` and `~/.gemini/config/skills/`. Subagents go to `~/.claude/agents/`.

## 3. Turn on the model team (Claude Code)
`--project` already writes this into `.claude/settings.json` (`model: opus`, `effortLevel: high`, `advisorModel: fable`). Per session, or after a global install:
```text
/model opus
/effort high
/advisor fable        # needs Fable access; use /advisor off if unavailable
/agents               # explorer, worker, researcher, plan-reviewer, verifier, simplifier
/statusline           # show model, context usage and branch
```
Why and how: [docs/agent-team.md](docs/agent-team.md).

## 4. Daily rhythm (any agent)
```
start    recall <task>                   load what memory knows
build    orchestrate <task>  or  plan-first → approve → build
stuck    unstick        measurable goal → hill-climb
done?    ship-check → PR → (Claude Code) /loop 15m /babysit-pr <n>
finish   remember       write the episode
fixed    update-rules   a correction becomes a rule
weekly   consolidate    episodes → knowledge, rules, skills
```

## 5. Loops and scheduled tasks (Claude Code)
```text
/loop 15m /babysit-pr 42
/schedule every Monday at 9:13am, run /consolidate and open a PR with the changes
/schedule every weekday at 8:40am, run /sync-context 1 and open a PR with the notes
```
More recipes: [docs/loops-and-routines.md](docs/loops-and-routines.md).

## 6. Connect your tools (MCP)
```bash
claude mcp add --transport http <name> <server-url>
claude mcp list
```
Other agents have their own MCP config. MCP servers are portable across agents even though the config files aren't.

## 7. Run from your phone
claude.ai → **Code** → connect GitHub → pick a repo that has MemSkills committed → run `/recall` and then the task. Each session runs in the cloud and opens a branch or PR.

## 8. Parallel work with worktrees
```bash
git worktree add ../app-checkout -b feat/checkout
git worktree add ../app-bugfix  -b fix/login-timeout
```
One agent session per worktree. Memory is shared through git once branches merge.

## 9. Verify the install
- [ ] Your agent lists `recall`, `remember`, `orchestrate`… (`/` in Claude Code, `/skills` in Codex and Gemini, `/skill:` in Kimi)
- [ ] Asking "what does memory/INDEX.md say?" works
- [ ] Claude Code: `/agents` shows 6 agents; `/hooks` shows the formatter
- [ ] Smoke test: `recall add a /health endpoint` → plan → `remember` creates `memory/episodes/<date>-health.md`

## 10. Update MemSkills later
```bash
cd ~/MemSkills && git pull
./install.sh --project ~/code/my-startup --agents all   # adds new files only, never overwrites
```
For changed skills, compare and copy on purpose: `diff -ru ~/MemSkills/.agents/skills ~/code/my-startup/.agents/skills`.
