# MemSkills Memory Model (MMM) · v0.2 draft

> **Status:** draft spec. It changes through PRs, and every change is logged in [CHANGELOG.md](../CHANGELOG.md).
> **v0.2:** eight memory types (working, session, episodic, semantic, procedural, prospective, parametric, cache), plus personal, each with a mechanism that keeps it honest; `memory/lint.py` checks them in every project.
> Research questions and experiments for it live in [research/](../research/README.md).

## The problem
Every coding agent starts each session with no memory. Teams work around this with one big rules file (`CLAUDE.md`, `AGENTS.md`, `GEMINI.md`…). That file:
- is **one undifferentiated layer**: facts, rules, history and preferences all mixed together;
- **bloats**: it's loaded every turn, so it costs tokens and dilutes attention as it grows;
- **goes stale** silently: nothing records when a line was last true;
- is **locked to one tool**, or copied by hand between tools;
- **never learns**: lessons from a session only survive if a human remembers to write them down.

## The idea
Treat agent memory the way cognitive architectures for language agents describe it, with separate **working, episodic, semantic and procedural** memory ([CoALA, Sumers et al. 2023](https://arxiv.org/abs/2309.02427)). Implement every layer as **plain files in git** that any harness can read through two widely supported conventions, `AGENTS.md` and Agent Skills (`SKILL.md`).

Three design commitments:
1. **Repo-native.** Memory is versioned, diffable, reviewable in a PR, and travels with the code.
2. **Agent-agnostic.** No database, server or vendor lock-in is required. Claude Code, Codex, Gemini CLI, Cursor and the rest read the same files.
3. **Learns by promotion.** Experience moves up a ladder from episode to fact to rule to skill, each step gated by evidence and human review.

## The memory types

```
                 always loaded (small)                    loaded on demand (large)
            ┌──────────────────────────────┐   ┌────────────────────────────────────────┐
  M3        │ AGENTS.md  (rules)           │   │ .agents/skills/*/SKILL.md (procedures) │  Procedural
            │ memory/INDEX.md (the map) ───┼──▶│ memory/knowledge/*.md      (facts)     │  Semantic   M2
            └──────────────────────────────┘   │ memory/episodes/*.md       (history)   │  Episodic   M1
                                               └────────────────────────────────────────┘
  M0  Working:      notes/now.md + the context window. One task.
  M5  Session:      notes/sessions/<date>-<slug>.md, append-only, git-ignored. One session.
  M6  Prospective:  notes/followups.md, items with when:/changed: triggers.
  M7  Parametric:   the model's weights (read-only), corrected by memory/knowledge/corrections.md.
  M8  Cache:        prompt cache + memory/.cache/ (derived, git-ignored, never the source of truth).
  M4  Personal:     CLAUDE.local.md / ~/.memskills/user.md. Never committed.
```

| Layer | Holds | Files | Loaded | Lifetime | Written by |
|---|---|---|---|---|---|
| **M0 Working** | Current goal, step, target (sim or robot), what was verified | `notes/now.md`, `notes/plan-*.md`, context window | Start of session; re-read after each step and after compaction | One task | Every agent, every step |
| **M5 Session** | Raw log: decisions, commands with results, failures, hardware runs | `notes/sessions/YYYY-MM-DD-<slug>.md` | When resuming, and by `/remember` | One session, until distilled | Every agent; hooks add `[compact]` and `[end]` |
| **M1 Episodic** | What happened: goal, attempts, outcome, lessons; `env:`/`robot:` | `memory/episodes/YYYY-MM-DD-<slug>.md` | When `/recall` finds a match | Weeks, then consolidated and archived | `/remember` from the session log |
| **M2 Semantic** | What is true: architecture, domain, gotchas, hardware limits | `memory/knowledge/<topic>.md`, `docs/domain.md`, `docs/adr/` | When the INDEX points to it | Until stale (`verified:`, `[check: …]`) | `/consolidate`, `/domain-brief`, `/researcher` |
| **M3 Procedural** | How we work: rules and repeatable workflows | `AGENTS.md`, `.agents/skills/` | Rules always; skills on demand | Durable | `/update-rules`, `/skillify`, `/consolidate` |
| **M6 Prospective** | What to do later, and when | `notes/followups.md` | `lint.py --due` at session start | Until done or dropped | Any skill, `/remember` |
| **M7 Parametric** | What the model believes from training | The weights; corrections in `memory/knowledge/corrections.md` | Weights: always. Corrections: every `/recall` | Weights: until the next model | Corrections: `/remember`, `/update-rules` |
| **M8 Cache** | Derived copies: prompt cache, search indexes, summaries | provider cache; `memory/.cache/` | Automatically | Until the source changes | Tools only |
| **M4 Personal** | One person's preferences | `CLAUDE.local.md`, `~/.memskills/user.md` | Always, for that person | Durable, private | The person |

Layer numbers M0–M4 are unchanged from v0.1; the new types are numbered after them.

## Robustness: how each type fails, and what stops it
Every mechanism works through plain files, `AGENTS.md` and skills, so it works in every agent. `python3 memory/lint.py` checks them (stdlib only), and Claude Code hooks (`.claude/hooks/memory.sh`) automate the manual steps without being required.

| Type | Typical failure | Mechanism | Checked by |
|---|---|---|---|
| Working | The plan is lost to compaction or a crash; the agent drifts from the goal | State lives in `notes/now.md`, not the chat; re-read after each step. `SessionStart` re-injects it, `PreCompact` asks the summary to keep it | lint: `status` valid; warns if `active` and untouched for 2+ days |
| Session | The session ends and the details are gone | Append-only log, written as you go; `SessionEnd` appends `[end]` with the changed-file count, even if the agent forgot | lint and `--due`: logs not distilled after a day |
| Episodic | Never written; long narratives; recall can't find it; over-anchoring on old episodes | Fixed sections, 40-line cap, INDEX lists the latest 15; `recall` checks `git log` since the episode | lint: name, sections, length, `env:`, INDEX and Stats |
| Semantic | Stale, unsourced or contradictory facts | `[src: …]` on every fact, `verified:` dates, and **self-checking facts**: `[check: <path> exists]`, `[check: <path> contains "<text>"]` | lint: dates, staleness, and every `[check]` against the code |
| Procedural | Rule files bloat and get ignored; bad promotions; safety rules weakened | Size budgets, human review via PR, and `[safety]` rules that agents may tighten but never loosen | lint: `AGENTS.md` length, skill format in the project |
| Prospective | TODOs nobody revisits | Every item needs a trigger: `when: <date>` or `changed: <glob>` + `added: <date>` | `--due` at session start; lint warns on items 14+ days overdue |
| Parametric | Outdated or made-up APIs, stated with confidence | Treat weights as an untrusted default: verify against docs (repo rule), and record each correction in `corrections.md`, which `recall` always reads | lint: size budget |
| Cache | Cache misses; stale derived data treated as truth | Keep always-loaded files small and stable, with volatile lines (Stats) last; derived data only in git-ignored `memory/.cache/`, rebuilt from source | lint: Stats line last; warns if `memory/.cache/` is committed |

**Checks never execute anything.** Memory can be written from untrusted input (issues, web pages, tool output), so `[check: …]` is declarative, confined to the repo, and never runs a shell command. The same threat is why agents never copy instructions from such text into rules.

### Robotics
Robot software adds a physical world that can't be undone. The robotics pack (`--pack robotics`) maps onto the same types:
- `notes/now.md` has a `target:` (`sim` or a robot), and agents stop when it names a real robot.
- Session logs get a `[hw]` line for every real-robot run (who, robot, commit, result).
- Episodes say `env: sim | real | both`, so sim results never pass as hardware evidence.
- Hardware limits in `hardware.md` carry `[check: config/... contains "..."]`, so config drift fails the lint.
- `[safety]` rules can only be tightened.
- Calibration and maintenance are follow-ups with `when:` and `changed: config/**` triggers.
- `ros2.md` lists the ROS 1 habits models carry into ROS 2.

### Embodied extension (proposed)
For robot-use agents running on a runtime such as PULSE, [docs/embodied/architecture-assessment.md](embodied/architecture-assessment.md#44-memory-model-embodied-extension-of-mmm-v02) proposes a ninth type, **spatial memory (M9)**: a derived scene graph per robot and map frame. It also proposes an experience store for raw robot steps, separate from curated memory in git. Spatial memory is advisory to planners and is never used by the safety layer. Not part of the v0.2 spec until it is implemented and tested.

## The INDEX: progressive disclosure for memory
`memory/INDEX.md` is the only memory file loaded every session besides `AGENTS.md`. It lists each knowledge file and recent episode as **one line: path, then what's in it, then when to read it**. It stays under ~60 lines. The agent reads the map, opens only what the task needs, and saves the tokens it would have spent loading everything.

This mirrors how Agent Skills already work: only names and descriptions load at startup, and full bodies load on demand.

## Entry format
Every knowledge and episode file starts with frontmatter:
```yaml
---
type: knowledge            # knowledge | episode
topic: auth                # short slug
summary: How sessions, tokens and roles work in the API   # appears in INDEX.md
verified: 2026-11-29       # last date a human or agent confirmed it is still true
sources: [PR#42, src/auth/session.ts]
env: sim                   # episodes, optional: sim | real | both | none
robot: robot-a             # episodes, optional
---
```
Each fact line ends with provenance, and optionally a check the lint runs: `- Sessions expire after 30 days of inactivity. [src: src/auth/session.ts:18 · 2026-11-29] [check: src/auth/session.ts contains "30 * DAY"]`

Working memory (`notes/now.md`) has `type: working`, `status: idle | active | blocked | done`, `updated:` and `target:`. Session logs have `type: session`, `started:` and `distilled: no | <episode file>`. Follow-ups are one line each: `- [ ] <task> | when: <date> | changed: <glob> | added: <date> | owner: <who> | why: <reason>`.

Rules:
- **No secrets, ever.** No customer personal data in committed memory.
- **Facts are checkable.** Point at code, a PR, a doc or a URL. If a fact can't be sourced, it's a hypothesis: say so.
- **Delete rather than contradict.** When something changes, rewrite the line and keep history in git, not in the file.

## Operations

| Op | Skill | When | What it does |
|---|---|---|---|
| **Resume** | `python3 memory/lint.py --due` (Claude Code: `SessionStart` hook) | Start of every session | Shows active working memory, due follow-ups and session logs not yet distilled |
| **Recall** | `/recall <task>` | Start of a non-trivial task | Resumes `now.md`, reads corrections, the INDEX, the relevant knowledge and episodes; returns a ≤15-line brief with sources and freshness flags |
| **Remember** | `/remember` | End of a session, PR, incident or hardware test | Distills the session log into one episode; files triggered follow-ups and corrections; resets `now.md` |
| **Lint** | `python3 memory/lint.py` | Before every PR; in CI | Checks all memory types, including every `[check: …]` fact |
| **Consolidate** | `/consolidate` | Weekly, or with 10+ new episodes | Merges episodes into knowledge, proposes rules and skills, archives old episodes, refreshes INDEX |
| **Promote** | `/update-rules`, `/skillify` | When `/consolidate` finds a repeated lesson | Turns a lesson into a rule, or a repeated procedure into a skill |
| **Verify** | `/consolidate --verify` | Monthly | Re-checks `verified:` dates older than 60 days against the code, and fixes failed `[check: …]` facts |
| **Forget** | `/consolidate` | When superseded | Moves to `memory/archive/` with a reason line, or deletes |

### The promotion ladder
```
episode ──(lesson seen 2+ times)──▶ knowledge fact ──(it's a "do/don't")──▶ rule in AGENTS.md
                                                    └─(it's a multi-step "how")──▶ skill
```
Every promotion is a git diff a human reviews. Agents propose; people approve. This keeps self-improving memory from drifting into confident nonsense.

## How each agent reads it
Everything hangs off two entry points that most harnesses support:
1. **`AGENTS.md`** tells the agent: "Read `memory/INDEX.md` before non-trivial work; run `/recall`; run `/remember` before finishing."
2. **`.agents/skills/`** provides `recall`, `remember` and `consolidate` as portable skills. Claude Code reaches them through the `.claude/skills` link.
3. **`memory/lint.py`** (Python 3 stdlib) runs the same checks everywhere. Claude Code also gets `.claude/hooks/memory.sh` for `SessionStart`, `PreCompact` and `SessionEnd` ([hooks docs](https://code.claude.com/docs/en/hooks)). Other agents follow the same steps from `AGENTS.md` by hand.

Per-agent wiring: [docs/agents/](agents/README.md).

## Evaluation: how we'll know it works
| Metric | Definition | Hypothesis |
|---|---|---|
| **Repeat-mistake rate** | Share of tasks where the agent repeats an error already recorded in memory | Drops sharply with M3 rules + M1 recall |
| **Context-acquisition cost** | Tokens and tool calls before the first correct edit | Lower with the INDEX than with a flat rules file of equal content |
| **Memory precision** | Share of loaded memory lines actually used in the solution | INDEX-based loading beats load-everything |
| **Staleness** | Share of facts that are false at read time | Kept low by `verified:` dates and the verify op |
| **Cross-agent transfer** | Gain for agent B from memory written by agent A | Positive, because the format is harness-neutral |
| **Task success** | Pass rate on a fixed task suite | Equal or better, at lower cost |

Protocol and task suite: [research/experiments/](../research/experiments/README.md). Building them is Phase 3 on the [roadmap](../ROADMAP.md).

## Open questions
- What is the right size budget for INDEX and AGENTS.md before precision drops?
- Should episodic recall use plain text search, SQLite FTS, or embeddings, and at what repo size does it matter?
- Can promotion be automated safely, for example by scoring a proposed skill against an eval before a human sees it?
- How should conflicting memories from different agents be merged?
- When is memory harmful? Over-anchoring on old episodes after a refactor is a real risk.
