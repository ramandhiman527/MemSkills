# Prerequisites

What to have on your laptop before using MemSkills. Run `./scripts/doctor.sh` to check everything at once (it only reads; it installs nothing).

## 1. Required
| Tool | Why | Install (macOS · Linux/WSL) |
|---|---|---|
| **git** 2.30+ | Memory lives in git; skills use git commands | `xcode-select --install` · `sudo apt install git` |
| **GitHub CLI** (`gh`) | PR, issue and CI skills (`babysit-pr`, `fix-bug`, `sync-context`) | `brew install gh` · [cli.github.com](https://cli.github.com) → then `gh auth login` |
| **Python** 3.10+ | `scripts/validate.py`, future `memskills` CLI | `brew install python` · `sudo apt install python3` |
| **Node.js** 18+ (22 LTS recommended) | Most agent CLIs and the prettier formatter | `brew install node` · [nodejs.org](https://nodejs.org) or `nvm` |
| **bash** + standard Unix tools | `install.sh`, hooks | Built in. Windows: use **WSL2** (native Windows lacks symlinks by default) |

## 2. Recommended
| Tool | Why |
|---|---|
| `jq` | The format hook parses JSON with it (falls back to Python) |
| `ripgrep` (`rg`) | Fast search for agents and for `recall` |
| `gitleaks` | Secret scanning before you make a repo public |
| `shellcheck` | Lints the shell scripts (CI runs it too) |
| `prettier` / `ruff` / `gofmt` | Auto-format after every edit (Claude Code hook) |
| `uv` | Fast Python environments for research scripts |

## 3. At least one coding agent
Install the ones you use; setup for each is in [docs/agents/](docs/agents/README.md).

| Agent | Install | Login |
|---|---|---|
| Claude Code | `curl -fsSL https://claude.ai/install.sh \| bash` | claude.ai subscription (needed for `/schedule`) or API key |
| OpenAI Codex CLI | see [developers.openai.com/codex](https://developers.openai.com/codex) | ChatGPT plan or API key |
| Gemini CLI | see [geminicli.com](https://geminicli.com) | Google account or API key |
| Antigravity | desktop app from [antigravity.google](https://antigravity.google) | Google account |
| Cursor | desktop app from [cursor.com](https://cursor.com) | Cursor account |
| Kimi Code CLI | `npm install -g @moonshot-ai/kimi-code` | `/login` (Kimi Code or Moonshot key) |
| OpenCode | see [opencode.ai](https://opencode.ai) | provider of your choice |
| Hermes Agent | `curl -fsSL https://hermes-agent.nousresearch.com/install.sh \| bash` | `hermes setup` |
| DeepSeek Harness | see [github.com/deepseek-ai/deepseek-harness](https://github.com/deepseek-ai/deepseek-harness) | DeepSeek key |
| Prime Agent | see [github.com/PrimeIntellect-ai/prime-agent](https://github.com/PrimeIntellect-ai/prime-agent) | `/login` |

Install commands change often. If one fails, use the vendor page linked in the table.

## 4. Accounts and access
- **GitHub** account; for Claude cloud sessions, install the Claude GitHub App on the repos you want it to work in.
- **Model access** for the model team: Opus + Sonnet (+ Fable for the advisor, optional).
- **MCP connectors** for your tools (issue tracker, chat, docs, database) to get the most from `sync-context`, `fix-bug` and `cluster-feedback`.

## 5. Optional frameworks that make it better
| Add | What it gives MemSkills | Phase |
|---|---|---|
| **MCP servers** (GitHub, your DB, docs) | Skills read live data instead of you pasting it | now |
| **pre-commit** | Run `validate.py` and gitleaks before every commit | now |
| **Claude Code GitHub Action** / Codex GitHub Action | Agents respond to `@mentions` on PRs and run skills in CI | now |
| **`npx skills`** (skills CLI) | Install or share skills across 50+ agents from a git URL | now |
| **SQLite (FTS5)** | Fast full-text recall over many episodes | Phase 4 |
| **An eval harness** (e.g. promptfoo, Inspect) | Run the coding-memory task suite reproducibly | Phase 3 |
| **Observability** (OpenTelemetry export from your agent, if supported) | Measure tokens, tool calls and cost per task for the experiments | Phase 3 |

## 6. Safety checklist before first use
- [ ] `.env` and secrets are git-ignored (the installer adds the lines)
- [ ] You understand that `memory/` and `notes/` are **committed**. In a public repo they're public.
- [ ] You review any skill you install from the internet before running it. Skills can contain instructions and scripts.
- [ ] Agents never get write credentials to production databases.
