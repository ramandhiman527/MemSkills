# Hypotheses

Embodied hypotheses (H8–H15) are tested primarily on DeskWorld ([docs/embodied/deskworld.md](../docs/embodied/deskworld.md#6-experiments-on-deskworld)); EXP-E* are the PULSE-side runs, EXP-D* the DeskWorld runs.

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
| H8 | Recording every PULSE step as an experience record (telemetry sink, no PULSE code change) adds ≤1 ms p95 to the PULSE step (writes queued off the control thread; PULSE's own overhead is ~21 µs per step in its exp09) and captures 100% of steps, including denials and escalations | RQ4.1 | EXP-E01, EXP-D01 | open |
| H9 | On repeated PULSE tasks, a validated skill library cuts planner (LLM) calls per completed task by ≥40% with no drop in task success and no rise in unsafe executions | RQ4.2 | EXP-E02, EXP-D02 | open |
| H10 | On held-out compositions of known sub-tasks, composing retrieved validated skills reaches higher success than planning from scratch with the same model | RQ4.2 | EXP-E03, EXP-D03 (held-out DeskWorld templates) | open |
| H11 | Spatial memory of a scene (object poses keyed by map frame) reduces exploration and perception steps on the second and later visits to the same scene | RQ4.3 | EXP-E04, EXP-D04 (DeskWorld `test_layout`) | open |
| H12 | Precomputed per-skill fallbacks reach a safe state faster than on-demand model reasoning when a novelty monitor fires | RQ4.4 | EXP-E05, EXP-D05 | open |
| H13 | **Safety invariance:** enabling MemSkills (retrieval, routing, adversarial or poisoned memories) never raises PULSE's unsafe-execution rate on its perception-fault and adversarial-planner suites (exp10, exp27, exp28) above the PULSE-only baseline | RQ4.4 | EXP-E06, EXP-D06 | open |
| H14 | On a multi-episode DeskWorld split (later episodes depend on earlier ones), stored raw episodes beat LLM-written summaries of the same episodes on verified success | RQ4.3 | EXP-D08 | open |
| H15 | **Expected null:** on DeskWorld `hard_test_ood`, where dynamics are resampled every episode, a cross-episode dynamics cache adds nothing over in-episode identification | RQ4.3 | EXP-D07 | open |

## Threats to validity (track these in every experiment)
- Model and harness versions change often, so pin and record them.
- Task contamination: models may already know public repos.
- Small samples: run ≥3 seeds or repetitions per condition, and report variance.
- Prompt sensitivity: skill wording can dominate the memory effect; hold the wording fixed across conditions.
