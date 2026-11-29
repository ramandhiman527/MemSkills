# agentic-build-kit

Claude Code skills, subagents, loops and memory files for building products with AI. Opus plans, Sonnet does the routine work, an advisor is on call for the hard moments, and chores run on loops.

Built from Boris Cherny's lessons on building with AI and his team's Claude Code tips. Every lesson is mapped to a file in [docs/lessons.md](docs/lessons.md).

```bash
git clone https://github.com/<you>/agentic-build-kit && cd agentic-build-kit
./install.sh --global                  # skills + agents for all your projects
./install.sh --project ~/code/my-app   # full kit committed into one repo
```
Full guide: **[SETUP.md](SETUP.md)** · Publishing your repos: **[PUBLISHING.md](PUBLISHING.md)**

## Skills (`/name` in Claude Code)

| Skill | Use it when | Lesson |
|---|---|---|
| `/orchestrate` | A big task: plan on high, delegate to Sonnet subagents on medium, advisor on call | Model writes the code |
| `/plan-first` | Complex change: plan + staff-engineer review before any code | Start in plan mode |
| `/hill-climb` | There's a number to hit: tests, latency, bundle size, score | Give it a target |
| `/babysit-pr` | A PR is open: fix CI, rebase, answer reviews. Pair with `/loop 15m` | Give every chore a loop |
| `/cluster-feedback` | Turn issues and feedback into ranked themes. Pair with `/loop 30m` | Give every chore a loop |
| `/fix-bug` | A bug report, stack trace, CI failure or log | Let Claude fix bugs end to end |
| `/ship-check` | Before saying "done": justify every change, "what did I miss?", add a test | Review against main |
| `/techdebt` | End of session: remove duplication and dead code, no behaviour change | `/techdebt` |
| `/sync-context` | Start of week: last N days from GitHub and connectors into one brief | Connect everything with MCP |
| `/update-rules` | You corrected the agent: make it a permanent rule | Invest in CLAUDE.md |
| `/skillify` | You've done it twice: make it a skill | Skills in git |
| `/unstick` | The agent is going in circles | Stuck? Wait |
| `/domain-brief` | New product in a specialised field | Domain beats code |
| `/stack-decide` | Picking a framework, database or service | Pick boring tech |
| `/moat-check` | Evaluating a startup idea | Some moats die, some stay |
| `/query-data` | A metrics question, answered from your DB or analytics | Everyone codes now |

## Subagents (`.claude/agents/`)

| Agent | Model · effort | Job |
|---|---|---|
| `explorer` | Sonnet · medium | Reads code, returns `file:line` findings. Read-only. |
| `worker` | Sonnet · medium | Scoped edits + runs checks. Never pushes. |
| `researcher` | Sonnet · medium | Current docs for your versions, with sources. Remembers past lookups. |
| `plan-reviewer` | Opus · high | Staff-engineer review of plans. Read-only. |
| `verifier` | Sonnet · high | Runs it end to end and reports evidence. Never edits. |
| `simplifier` | Sonnet · medium | Simplifies the final diff with behaviour unchanged. |

## What's in the box
```
.
├── AGENTS.md                 # rules for every agent (template: fill the <placeholders>)
├── CLAUDE.md                 # imports AGENTS.md + Claude-specific setup
├── .claude/
│   ├── settings.json         # opus · high effort · fable advisor · permissions · format hook
│   ├── loop.md               # what a bare /loop does in this repo
│   ├── hooks/format.sh       # auto-format after every edit
│   ├── agents/               # 6 subagents
│   └── skills/               # 16 skills
├── notes/                    # working memory: plans, briefs, follow-ups
├── docs/
│   ├── lessons.md            # every lesson → the file that implements it
│   ├── agent-team.md         # model routing, advisor, costs
│   ├── loops-and-routines.md # /loop vs desktop vs cloud /schedule, recipes
│   ├── memory-and-context.md # memory layers and context hygiene
│   └── multi-agent.md        # using the kit with Codex, Cursor, Gemini CLI…
├── install.sh
├── SETUP.md
└── PUBLISHING.md
```

## Credits
Lessons paraphrased from talks and posts by Boris Cherny, creator of Claude Code, and from the community gist of his team's tips. This is an independent community kit, not affiliated with Anthropic. Claude Code features change quickly; check [code.claude.com/docs](https://code.claude.com/docs) when something doesn't work as described.

MIT licensed.
