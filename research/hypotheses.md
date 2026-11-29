# Hypotheses

Each hypothesis is falsifiable, linked to a research question, and lists the experiment that tests it. Status: `open` · `testing` · `supported` · `rejected` · `revised`.

| ID | Hypothesis | RQ | Test | Status |
|---|---|---|---|---|
| H1 | With the same content, **layered memory** (AGENTS.md + INDEX + on-demand files) reaches equal or better task success than a **flat** rules file while using ≥30% fewer input tokens | RQ1.1 | EXP-001 | open |
| H2 | Recording a lesson as an M3 rule cuts the **repeat-mistake rate** on that lesson's task family by ≥50% versus no memory | RQ1.1 | EXP-002 | open |
| H3 | Memory precision drops noticeably once always-loaded memory (AGENTS.md + INDEX) passes ~250 lines | RQ1.2 | EXP-003 | open |
| H4 | Below ~500 episodes, grep-based recall performs within 5 points of embedding recall on task success | RQ1.3 | EXP-004 | open |
| H5 | Memory written by harness A improves harness B's success on the same repo (positive **cross-agent transfer**) | RQ2.2 | EXP-005 | open |
| H6 | Plan-high / delegate-medium matches single-model-high quality at ≥25% lower cost on multi-file tasks | RQ2.1 | EXP-006 | open |
| H7 | Episode→rule promotion that is gated (2+ supporting episodes, human review) adds no regressions over 4 weeks of use; ungated promotion does | RQ3.1 | EXP-007 | open |

## Threats to validity (track these in every experiment)
- Model and harness versions change often, so pin and record them.
- Task contamination: models may already know public repos.
- Small samples: run ≥3 seeds or repetitions per condition, and report variance.
- Prompt sensitivity: skill wording can dominate the memory effect; hold the wording fixed across conditions.
