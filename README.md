<div align="center">

# MemSkills

**Skills + memory + research for coding agents, extending toward robots.**
One set of plain-markdown skills and a layered, repo-native memory that 10 coding agents can read, so your agents stop starting from zero every session. Next (proposed): the same memory and skills as an experience layer for robot-use agents running on the [PULSE](https://github.com/Anurag9Dhiman/Pulse) runtime, measured on **DeskWorld**, where a robot arm uses a computer through a physical keyboard and mouse.

![version](https://img.shields.io/badge/version-0.1.0-blue) ![license](https://img.shields.io/badge/license-MIT-green) ![agents](https://img.shields.io/badge/agents-10-purple) ![skills](https://img.shields.io/badge/skills-20-orange) ![status](https://img.shields.io/badge/status-research%20preview-yellow)

[Quickstart](#quickstart) · [Why](#why-memskills) · [Memory model](#the-memory-model) · [Agents](#works-with-10-coding-agents) · [Skills](#skills) · [Checklist](#what-it-can-do-today) · [Embodied direction](#embodied-direction-proposed) · [Roadmap](#roadmap) · [Research](#research)

</div>

---

## Why MemSkills
> ✍️ *Raman: rewrite this section in your own words. This draft is a starting point.*

I build products and startups with several coding agents: Claude Code, Codex, Gemini CLI, Cursor and others. Each one is powerful, but each **forgets everything** between sessions, keeps its rules in its **own** file format, and **never learns** from yesterday's mistakes unless I copy the lesson in by hand.

Agent Skills (`SKILL.md`) made **procedures** portable across agents. Nothing yet does the same for **memory**: the facts, history and lessons a project builds up over time.

**MemSkills is my attempt to fix that, in the open:**
1. **Skills** that encode how great builders work with AI: plan high, delegate medium, loops for chores, verify before "done".
2. **A memory model** made of plain files in git, layered like human memory (working, episodic, semantic, procedural), that every agent reads and writes the same way.
3. **A research track** that measures whether it works: fewer repeated mistakes, fewer wasted tokens, and lessons that transfer from one agent to another.

## Quickstart
```bash
git clone https://github.com/ramandhiman527/MemSkills.git ~/MemSkills
cd ~/MemSkills && ./scripts/doctor.sh                   # check prerequisites
./install.sh --project ~/code/your-app --agents all     # install into a project
```
Then open `~/code/your-app/AGENTS.md`, fill in the `<placeholders>`, start any agent there and run the `recall` skill.

- Full setup (Claude Code first): **[SETUP.md](SETUP.md)**
- Per-agent setup for all 10: **[docs/agents/](docs/agents/README.md)**
- What to install first: **[PREREQUISITES.md](PREREQUISITES.md)**

## The memory model
```
 always loaded (small)                       loaded on demand (large)
┌───────────────────────────────┐   ┌───────────────────────────────────────────┐
│ AGENTS.md        rules   (M3) │   │ .agents/skills/*/SKILL.md  procedures (M3)│
│ memory/INDEX.md  the map ─────┼──▶│ memory/knowledge/*.md      facts      (M2)│
└───────────────────────────────┘   │ memory/episodes/*.md       history    (M1)│
 M0 working = notes/now.md            └───────────────────────────────────────────┘
 M5 session = notes/sessions/ · M6 prospective = notes/followups.md (when:/changed: triggers)
 M7 parametric = model weights, corrected in knowledge/corrections.md · M8 cache = derived, git-ignored
 M4 personal = CLAUDE.local.md (never committed)

 learning:  episode ──▶ fact ──▶ rule or skill      (agents propose, humans approve via PR)
```
Three skills run the loop: **`recall`** (resume and read before work) → **`remember`** (distill the session log into an episode after work) → **`consolidate`** (weekly: merge, promote, forget, re-index). **`python3 memory/lint.py`** checks every memory type in any project, including facts that check themselves against the code (`[check: src/auth.ts contains "30 * DAY"]`). `--due` shows what to pick up at the start of a session. In Claude Code, hooks do these steps automatically.
Full spec: **[docs/memory-architecture.md](docs/memory-architecture.md)**. This repo uses it on itself; see [memory/](memory/INDEX.md).

## Works with 10 coding agents
| Agent | Rules | Skills | Status |
|---|---|---|---|
| Claude Code | `CLAUDE.md` → `@AGENTS.md` | `.claude/skills` → `.agents/skills` | ✅ tested |
| OpenAI Codex | `AGENTS.md` | `.agents/skills` | ✅ documented |
| Gemini CLI | `AGENTS.md` via `.gemini/settings.json` | `.agents/skills` | ✅ documented |
| Google Antigravity | `.agents/rules/memskills.md` → `AGENTS.md` | `.agents/skills` | ✅ documented |
| Cursor | `AGENTS.md` | `.agents/skills` | ✅ documented |
| Kimi Code CLI | `AGENTS.md` | `.agents/skills` | ✅ documented |
| OpenCode | `AGENTS.md` | `.agents/skills` | ✅ documented |
| Hermes Agent | point at `AGENTS.md` | `external_dirs` → `.agents/skills` | 🔶 partly documented |
| DeepSeek Harness | `AGENTS.md` / `CLAUDE.md` | path to verify | ❓ help wanted |
| Prime Agent | `AGENTS.md` / `CLAUDE.md` | path to verify | ❓ help wanted |

One canonical copy of everything; no per-agent duplicates. Details, caveats and what's Claude-only: [docs/agents/](docs/agents/README.md).

## Skills
All live in [`.agents/skills/`](.agents/skills/). Invoke as `/name` (Claude Code), `$name` (Codex), `/skill:name` (Kimi), or just describe the task and let the agent pick.

| Skill | Use it when | Group |
|---|---|---|
| `/recall` | Starting a task: load only the relevant memory, with sources | 🧠 Memory |
| `/remember` | Ending a session or PR: write an episode (what worked, what failed, lessons) | 🧠 Memory |
| `/consolidate` | Weekly: episodes → knowledge, propose rules and skills, archive, re-index | 🧠 Memory |
| `/update-rules` | You corrected the agent: make it a permanent rule or fact | 🧠 Memory |
| `/skillify` | You've done something twice: make it a skill | 🧠 Memory |
| `/orchestrate` | Big task: plan on high, delegate to subagents on medium, advisor on call | 🛠 Build |
| `/plan-first` | Complex change: a plan plus staff-engineer review before any code | 🛠 Build |
| `/hill-climb` | There's a number to hit: tests, latency, bundle size, score | 🛠 Build |
| `/fix-bug` | Bug report, stack trace, failing CI or logs → root cause + regression test | 🛠 Build |
| `/ship-check` | Before "done": justify every change, ask "what did I miss?", add a test | 🛠 Build |
| `/unstick` | The agent is going in circles: diagnose, fix the cause, or park it | 🛠 Build |
| `/babysit-pr` | A PR is open: fix CI, rebase, answer reviews. Pair with `/loop 15m` | 🔁 Loops |
| `/cluster-feedback` | Issues or feedback → ranked themes. Pair with `/loop 30m` | 🔁 Loops |
| `/techdebt` | End of session: remove duplication and dead code, no behaviour change | 🔁 Loops |
| `/sync-context` | Start of week: GitHub + connected apps → one brief | 🔁 Loops |
| `/domain-brief` | New product in a specialised field: capture the domain first | 🚀 Product |
| `/stack-decide` | Choosing a framework or service: boring tech, recorded as an ADR | 🚀 Product |
| `/moat-check` | Evaluating a startup idea: which moats survive AI | 🚀 Product |
| `/query-data` | A metrics question answered from your DB or analytics, read-only | 🚀 Product |
| `/add-paper` | Add a research paper to this repo's research track (repo-only) | 🔬 Research |

### Packs
Opt-in, domain-specific skills and memory templates, kept out of the core install: `./install.sh --project <path> --pack <name>`.

| Skill | Use it when | Pack |
|---|---|---|
| `/launch-sim` | Robot code changed: build, launch the sim, health-check topics, record a bag, report | 🤖 [robotics](templates/packs/robotics/README.md) |

The robotics pack also adds `ros2.md`, `hardware.md` and `sim-to-real.md` knowledge templates, and an AGENTS.md section ("sim before hardware; agents never run code on the real robot").

**Subagents** (Claude Code, [`.claude/agents/`](.claude/agents/)): `explorer` · `worker` · `researcher` (Sonnet, medium) · `plan-reviewer` (Opus, high) · `verifier` · `simplifier`. Embodied team: `product-architect` · `robotics-researcher` · `memory-engineer` · `skill-engineer` · `decision-engineer` · `integration-engineer` · `safety-reviewer` · `test-engineer` · `benchmark-engineer` · `code-reviewer`. How the model team works: [docs/agent-team.md](docs/agent-team.md).

## What it can do today
**v0.1.0, released 2026-11-29**
- [x] 20 portable skills in one canonical folder (`.agents/skills/`)
- [x] 5-layer memory model (spec v0.1) with `recall` / `remember` / `consolidate`
- [x] Promotion ladder: episode → fact → rule or skill, reviewed through PRs
- [x] Setup glue for 10 coding agents from one installer (`install.sh --agents …`)
- [x] Claude Code model team: Opus plans, Sonnet subagents work, Fable advisor, permissions and an auto-format hook
- [x] Loop and scheduled-task recipes (`/loop`, `/schedule`) for PRs, feedback and memory
- [x] Project templates: `AGENTS.md`, `CLAUDE.md`, `memory/`, `notes/`
- [x] This repo uses its own memory (`memory/`)
- [x] Research track: 15 verified seed papers, 7 falsifiable hypotheses, experiment protocol
- [x] Embodied research and design (proposed direction): 15 verified papers (P16–P30), codebase and landscape studies, DeskWorld audit, architecture assessment, contracts, ADRs 0001–0002, hypotheses H8–H15, ten embodied subagents
- [x] CI: skill/agent/memory validation, link check, shellcheck, installer smoke test, secret scan
- [x] Prerequisite checker (`scripts/doctor.sh`)
- [x] Eight memory types, each with a robustness mechanism; `memory/lint.py` in every project (Unreleased)
- [x] Claude Code memory hooks: resume after compaction, session-end capture (Unreleased)
- [x] Opt-in packs; robotics pack with `launch-sim` and `[safety]` rules (Unreleased)

**Not yet** (see the roadmap)
- [ ] Fully automatic episodes (today the `SessionEnd` hook logs the session; `remember` still writes the episode)
- [ ] `memskills` CLI in TypeScript (`init`, `sync`, `doctor`, `index`)
- [ ] Memory search beyond grep (SQLite FTS / embeddings) and an MCP memory server
- [ ] Benchmark task suite and first experiment results
- [ ] Verified skill paths for DeepSeek Harness and Prime Agent

## Embodied direction (proposed)
> Design only, 2026-12-14. Nothing below is implemented yet. Start at **[docs/embodied/](docs/embodied/README.md)**.

MemSkills is evolving into a portable, memory-driven intelligence and orchestration layer for embodied AI. A robot receives a task; MemSkills retrieves or develops a capability; **PULSE executes it safely**; the verified experience is stored, consolidated and reused across tasks and robots.

- **Testbed: DeskWorld** ([ComputerXRobot](https://github.com/Anurag9Dhiman/ComputerXRobot)). A MuJoCo arm types and clicks on a physical keyboard and mouse to use a simulated desktop, and success is checked from the desktop's state. Robot computer use is not new on its own: [ROSWorld](https://arxiv.org/abs/2611.27467) (Nov 2026) has a simulated robot drive a live desktop. What MemSkills targets on DeskWorld is memory across episodes, reusable skills and runtime safety, which ROSWorld's abstract does not cover. Every experiment and core component is designed against it ([deskworld.md](docs/embodied/deskworld.md), [ADR 0002](docs/adr/0002-deskworld-is-the-primary-testbed.md)).
- **Routing:** cheapest tier the evidence supports: known skill → retrieve and adapt → compose → explore in simulation → escalate to a stronger model, simulation or a human.
- **Skills and memory:** versioned `SkillSpec`s with evidence and human-approved promotion; episodic, semantic, procedural and a new spatial memory type.
- **Experience layer:** every PULSE step (including denials) captured as a verifiable record, then consolidated offline.
- **Interoperability:** an SDK of schemas and adapters, PULSE first; not a framework or a second runtime ([ADR 0001](docs/adr/0001-embodied-memskills-is-an-sdk-beside-pulse.md), accepted: JSON Schema contracts + a Python adapter for PULSE).
- **Safety principle:** memory, retrieved skills and model confidence **never** bypass runtime safety. Every physical action goes through PULSE's Safety Kernel and escalation path; MemSkills can only make the system more conservative.

Grounded in six reference papers, each verified and noted: ASPIRE, EmbodiedSWE, RoboMemory, SkillMemo, FORTRESS, LYRA ([P16–P21](research/papers.md#embodied-track-added-2026-12-14)), plus code-level studies of ASPIRE and EmbodiedSWE, the CoRL 2026 memory workshop and the benchmark landscape ([research/pure-research/](research/pure-research/README.md)). Ten embodied subagents (product-architect, robotics-researcher, memory-, skill-, decision- and integration-engineer, safety-reviewer, test-engineer, benchmark-engineer, code-reviewer) live in `.claude/agents/` ([team](docs/agent-team.md#embodied-team)). The assessment separates what those papers demonstrated from what MemSkills proposes. Phases E0–E5: [docs/embodied/roadmap.md](docs/embodied/roadmap.md).

## Roadmap
| Phase | Version | Theme | Headline deliverables |
|---|---|---|---|
| 1 | **v0.1** ✅ | Foundation | Skills, memory spec v0.1, 10-agent setup, research scaffold, CI |
| 2 | v0.2 | Memory automation | Session-end hooks → `remember`; `memskills` CLI; INDEX auto-build; staleness lint |
| 3 | v0.3 | Measure it | Coding-memory task suite; EXP-001/002/003/005; results dashboard |
| 4 | v0.4 | Memory everywhere | `memskills-mcp` server (read/search/write memory over MCP); FTS5 + optional embeddings |
| 5 | v0.5 | Self-improving | Eval-gated skill and rule promotion; skill optimisation against the task suite |
| 6 | v0.6 | Orchestration research | Model-team routing studies (cost vs quality), cross-agent handoff |
| 7 | v1.0 | Stable | Memory Spec v1.0, plugin packages, technical report |
| E0–E5 | parallel track | Embodied on DeskWorld (proposed) | E0 ✅ research and design · E1 experience capture · E2 skill library + PULSE adapter · E3 routing, novelty, cloud store · E4 sim skill discovery · E5 spatial memory, cross-embodiment ([details](docs/embodied/roadmap.md)) |

Details, exit criteria and what to focus on next: **[ROADMAP.md](ROADMAP.md)** · What changed: **[CHANGELOG.md](CHANGELOG.md)**

## Research
**Central question:** *Can repo-native, agent-agnostic memory measurably improve coding agents over time, and carry lessons from one agent to another?*

Tracks, memory first: **MEM** memory architecture · **ORC** multi-agent orchestration · **SELF** self-improving loops · **EMB/SAFE** embodied experience and skills, with physical safety (proposed).
- [research/README.md](research/README.md): research questions and method
- [research/papers.md](research/papers.md): bibliography (30 papers, each verified; P16–P21 are the embodied reference papers) · [references.bib](research/references.bib) · [pure-research/](research/pure-research/README.md)
- [research/hypotheses.md](research/hypotheses.md): H1–H15
- [research/experiments/](research/experiments/README.md): protocol and planned experiments

Adding a paper: share the link with any agent in this repo and run `add-paper`.

## Where to use it
- **Solo founders and indie hackers** running several agents across several products. One memory, every agent.
- **Teams** that want agent rules, lessons and workflows reviewed in PRs like code.
- **Open-source maintainers** who want contributors' agents to follow the same conventions.
- **Researchers** studying agent memory, skill learning or orchestration, with a ready-made testbed.
- **Robotics teams** (proposed direction) who want robot experience captured, verified and reused, without touching their runtime's safety layer.
- **Learners** who want to see how professionals structure work with AI.

## Repository layout
```
MemSkills/
├── .agents/skills/        20 canonical skills (read by most agents)
├── .agents/rules/         Antigravity rule → AGENTS.md
├── .claude/               Claude Code: skills symlink, 6 subagents, settings, hooks, loop.md
├── .gemini/               Gemini CLI: loads AGENTS.md
├── docs/                  memory-architecture (spec) · embodied/ (proposed) · adr/ · agents/ · agent-team · loops · lessons
├── memory/                MemSkills' own memory (INDEX, knowledge, episodes)
├── research/              papers · notes · hypotheses · experiments · reading log
├── templates/project/     what install.sh copies into your projects
├── templates/packs/       opt-in domain packs (robotics), installed with --pack
├── scripts/               validate.py · doctor.sh
├── install.sh             multi-agent installer
├── AGENTS.md / CLAUDE.md  rules for agents working on this repo
└── README · ROADMAP · CHANGELOG · SETUP · PREREQUISITES · CONTRIBUTING · SECURITY
```

## Contributing
Branches: `main` (releases) ← `develop` (integration) ← `feat/*`, `research/*`, `memory/*`, `docs/*`. Run `python3 scripts/validate.py` before pushing. Read [CONTRIBUTING.md](CONTRIBUTING.md). Agent-compatibility reports for DeepSeek Harness and Prime Agent are especially welcome.

## Credits
Started from lessons shared by Boris Cherny (creator of Claude Code) and the Claude Code team's tips. Builds on the open Agent Skills and AGENTS.md conventions, and on the research listed in [research/papers.md](research/papers.md). An independent project, not affiliated with Anthropic, OpenAI, Google, Moonshot AI, Nous Research, DeepSeek, Prime Intellect, Cursor or OpenCode.

MIT © 2026 Raman Kumar
