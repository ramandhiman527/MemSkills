# Setup

About 15 minutes from zero to a working model team, loops and skills.

## 1. Install Claude Code
```bash
# macOS / Linux / WSL
curl -fsSL https://claude.ai/install.sh | bash
# or, with Node 18+
npm install -g @anthropic-ai/claude-code

claude          # first run: log in with your claude.ai account (needed for /schedule)
```
Also install the GitHub CLI and log in: `gh auth login`. The PR and issue skills use it.

## 2. Install the kit
```bash
git clone https://github.com/<you>/agentic-build-kit.git ~/agentic-build-kit
cd ~/agentic-build-kit && chmod +x install.sh .claude/hooks/format.sh
```

**Option A: everywhere (personal).** Skills and agents in `~/.claude`, available in every project:
```bash
./install.sh --global
```

**Option B: per product repo (team).** The full kit committed into a project, so collaborators and cloud sessions get it too:
```bash
./install.sh --project ~/code/my-startup
cd ~/code/my-startup
# edit AGENTS.md: fill in every <placeholder> (stack, commands, style)
git add .claude AGENTS.md CLAUDE.md notes .gitignore && git commit -m "Add agent kit"
```
Use B for anything you ship; cloud sessions and scheduled tasks only see what's in the repo.

## 3. Turn on the model team
Option B already sets this in `.claude/settings.json`. For Option A, run once inside `claude`:
```text
/model opus
/effort high
/advisor fable        # needs Fable access; skip or use /advisor off if unavailable
/agents               # confirm explorer, worker, researcher, plan-reviewer, verifier, simplifier
/statusline           # show model, context usage and git branch
```
Details and trade-offs: [docs/agent-team.md](docs/agent-team.md).

## 4. Connect your tools (MCP)
```bash
claude mcp add --transport http <name> <server-url>   # remote MCP server
claude mcp list                                       # check what's connected
```
Inside a session, `/mcp` shows status and handles sign-in. Connectors you add on claude.ai can also be attached to cloud scheduled tasks. Good first connections: your issue tracker, team chat, docs and database. `/sync-context`, `/fix-bug` and `/cluster-feedback` use whatever is connected.

## 5. Run from your phone
1. On claude.ai (or in the Claude mobile app), open **Code** and connect GitHub.
2. Pick a repo that has the kit committed (Option B) and start a task: `/orchestrate add Stripe checkout to the pricing page`.
3. Start several sessions at once, one per task. Each runs in the cloud and opens a branch or PR you review from your phone.

## 6. Parallel sessions with worktrees
One checkout per task, so sessions never step on each other:
```bash
git worktree add ../app-checkout -b feat/checkout
git worktree add ../app-bugfix  -b fix/login-timeout
# one terminal tab per worktree, named after the task, each running `claude`
git worktree remove ../app-checkout   # when merged
```

## 7. Loops and scheduled tasks
```text
/loop 15m /babysit-pr 42
/schedule every weekday at 8:40am, run /sync-context 1 and open a PR with the notes
```
More recipes: [docs/loops-and-routines.md](docs/loops-and-routines.md).

## 8. Optional: Claude in GitHub PRs
Inside `claude`: `/install-github-action`. Then mention `@claude` on PRs and issues to have it fix things, or to add review feedback to `AGENTS.md`.

## 9. Verify the install
- [ ] Typing `/` lists `orchestrate`, `plan-first`, `ship-check`, …
- [ ] `/agents` lists the 6 agents
- [ ] `/hooks` shows the PostToolUse formatter (Option B)
- [ ] `/permissions` shows the allow / ask / deny lists (Option B)
- [ ] Smoke test: `/plan-first add a /health endpoint` produces `notes/plan-health.md` and a reviewer verdict

## Daily rhythm
```
morning   /sync-context 1
build     /orchestrate <task>   or   /plan-first → approve → build
stuck     /unstick              measurable goal → /hill-climb
done?     /ship-check  → PR  →  /loop 15m /babysit-pr <n>
corrected /update-rules
evening   /techdebt
```
