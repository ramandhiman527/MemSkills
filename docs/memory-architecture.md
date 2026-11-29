# MemSkills Memory Model (MMM) · v0.1 draft

> **Status:** draft spec. It changes through PRs, and every change is logged in [CHANGELOG.md](../CHANGELOG.md).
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

## The five layers

```
                 always loaded (small)                    loaded on demand (large)
            ┌──────────────────────────────┐   ┌────────────────────────────────────────┐
  M3        │ AGENTS.md  (rules)           │   │ .agents/skills/*/SKILL.md (procedures) │  Procedural
            │ memory/INDEX.md (the map) ───┼──▶│ memory/knowledge/*.md      (facts)     │  Semantic   M2
            └──────────────────────────────┘   │ memory/episodes/*.md       (history)   │  Episodic   M1
                                               └────────────────────────────────────────┘
  M0  Working:  context window + notes/ (plans, climb logs, scratch). Lives for one task.
  M4  Personal: CLAUDE.local.md / ~/.memskills/user.md. Never committed.
```

| Layer | Holds | Files | Loaded | Lifetime | Written by |
|---|---|---|---|---|---|
| **M0 Working** | Current plan, scratch, measurements | context window, `notes/plan-*.md`, `notes/climb-*.md` | Active task only | One task | Any skill |
| **M1 Episodic** | What happened: goal, attempts, outcome, lessons | `memory/episodes/YYYY-MM-DD-<slug>.md` | When `/recall` finds a match | Weeks, then consolidated and archived | `/remember` at session or PR end |
| **M2 Semantic** | What is true: architecture, domain, glossary, data definitions, gotchas | `memory/knowledge/<topic>.md`, `docs/domain.md`, `docs/adr/` | When the INDEX points to it | Until stale (each file carries `verified:`) | `/consolidate`, `/domain-brief`, `/researcher` |
| **M3 Procedural** | How we work: rules and repeatable workflows | `AGENTS.md`, `.agents/skills/` | Rules always; skills on demand | Durable | `/update-rules`, `/skillify`, `/consolidate` |
| **M4 Personal** | One person's preferences | `CLAUDE.local.md`, `~/.memskills/user.md` | Always, for that person | Durable, private | The person |

### The INDEX: progressive disclosure for memory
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
---
```
Each fact line ends with provenance: `- Sessions expire after 30 days of inactivity. [src: src/auth/session.ts:18 · 2026-11-29]`

Rules:
- **No secrets, ever.** No customer personal data in committed memory.
- **Facts are checkable.** Point at code, a PR, a doc or a URL. If a fact can't be sourced, it's a hypothesis: say so.
- **Delete rather than contradict.** When something changes, rewrite the line and keep history in git, not in the file.

## Operations

| Op | Skill | When | What it does |
|---|---|---|---|
| **Recall** | `/recall <task>` | Start of a non-trivial task | Reads INDEX, opens the relevant knowledge and episodes, and returns a ≤15-line brief with sources |
| **Remember** | `/remember` | End of a session, PR or incident | Writes one episode: goal, what worked, what failed, lessons, follow-ups |
| **Consolidate** | `/consolidate` | Weekly, or with 10+ new episodes | Merges episodes into knowledge, proposes rules and skills, archives old episodes, refreshes INDEX |
| **Promote** | `/update-rules`, `/skillify` | When `/consolidate` finds a repeated lesson | Turns a lesson into a rule, or a repeated procedure into a skill |
| **Verify** | `/consolidate --verify` | Monthly | Re-checks `verified:` dates older than 60 days against the code |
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
