# MemSkills Research

MemSkills is both a toolkit and a research project. The toolkit is the hypothesis; the research tells us whether it holds.

## Central question
> **Can a repo-native, agent-agnostic memory, made of plain files that any coding agent reads, measurably make coding agents better over time, and transfer what one agent learns to another?**

## Three tracks (memory first)

### Track 1: Memory architecture (`MEM`), the current focus
- **RQ1.1** Does a layered memory (rules + INDEX + on-demand knowledge/episodes) beat a single flat rules file of the same content, on success, tokens and repeat mistakes?
- **RQ1.2** What size budgets (AGENTS.md lines, INDEX lines) maximise *memory precision* before attention dilutes?
- **RQ1.3** Which recall backend (grep, SQLite FTS5, embeddings) is good enough at which repo and memory size?
- **RQ1.4** How fast does memory go stale, and does `verified:` dating plus periodic verification keep it accurate?

### Track 2: Multi-agent orchestration (`ORC`)
- **RQ2.1** Plan-high / delegate-medium / advisor-on-call versus a single model at high effort: quality per dollar?
- **RQ2.2** Does memory written by one harness (e.g. Claude Code) improve another (e.g. Codex) on the same repo? (*cross-agent transfer*)
- **RQ2.3** When does subagent fan-out hurt? (coordination overhead, conflicting edits)

### Track 3: Self-improving loops (`SELF`)
- **RQ3.1** Can episodes be promoted to rules and skills automatically without quality drift, if gated by evals and human review?
- **RQ3.2** Can skills be optimised against a task suite (reflective prompt evolution) and transfer across agents?
- **RQ3.3** What are the failure modes: memory poisoning, over-anchoring on stale lessons, rule bloat?

Hypotheses with predicted outcomes: [hypotheses.md](hypotheses.md).

## Method
- **Controlled comparisons.** Same task suite and same model; vary only the memory condition (none / flat / MMM).
- **Metrics** (defined in [docs/memory-architecture.md](../docs/memory-architecture.md#evaluation-how-well-know-it-works)): repeat-mistake rate, context-acquisition cost, memory precision, staleness, cross-agent transfer, task success.
- **Reproducible.** Every experiment has a folder in [experiments/](experiments/README.md) with its config, raw logs and result notebook.
- **Honest reporting.** Negative results get written up too.

## Folder map
| Path | What |
|---|---|
| [papers.md](papers.md) | The bibliography, tagged by track and status |
| [notes/](notes/) | One note per paper read (template: [notes/_template.md](notes/_template.md)) |
| [hypotheses.md](hypotheses.md) | Falsifiable hypotheses linked to research questions |
| [experiments/](experiments/README.md) | Experiment protocol and one folder per experiment |
| [reading-log.md](reading-log.md) | A dated log of what was read and what changed because of it |

## How to contribute research
- **Add a paper:** `/add-paper <arxiv or url>` in any agent, or follow the steps in [papers.md](papers.md#adding-a-paper).
- **Propose an experiment:** open an issue with the *Experiment proposal* template.
- **Every paper should change something,** whether a design, a hypothesis or an experiment. If it doesn't, the note says why it was rejected.

## Outputs we're working toward
1. **MemSkills Memory Spec v1.0** (from [docs/memory-architecture.md](../docs/memory-architecture.md))
2. **A coding-agent memory benchmark**: a small public task suite with memory-sensitive tasks
3. **A technical report** (arXiv-style) with results across at least 3 harnesses
