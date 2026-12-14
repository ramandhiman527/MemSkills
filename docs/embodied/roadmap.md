# Embodied MemSkills: roadmap, metrics and experiments

> **Status:** 2026-12-14. A parallel track to the main [ROADMAP.md](../../ROADMAP.md); it does not replace the coding-memory phases. ADRs 0001 and 0002 are accepted; E1 starts once this design is merged.
> Primary testbed: **DeskWorld** ([deskworld.md](deskworld.md)). Design: [architecture-assessment.md](architecture-assessment.md) · Schemas: [contracts.md](contracts.md) · Hypotheses H8–H15: [research/hypotheses.md](../../research/hypotheses.md)

## 1. Phases
| Phase | Theme | Deliverables | Exit criteria |
|---|---|---|---|
| **E0** ✅ (this PR) | Research and design | Six reference papers verified and noted (P16–P21), related work (P22–P29), codebase and landscape studies, DeskWorld audit, architecture assessment, contracts, ADRs 0001–0002, hypotheses H8–H15, the embodied agent team | ADR 0001 accepted 2026-12-14; owner reviews the direction in this PR |
| **E1** | Experience capture on DeskWorld | JSON Schemas for `SkillSpec` and `Experience`; `ExperienceRecorder` for the DeskWorld env wrapper (seam B) and for PULSE telemetry; pinned CXR commit + lock file; 13-task baselines re-run | H8 / EXP-D01: 100% of steps captured with UI events and desktop state; ground truth kept host-side; no CXR or PULSE file changed |
| **E2** | Skill library on DeskWorld | Closed-loop DeskWorld primitives (`press`, `click`, `right_click`, `drag`) as `SkillSpec`s; composites for the 13 templates; ASPIRE-style verifier gate; `MemSkillsAgent` (seam A); PULSE `SkillPlanner` for the [smallest prototype](architecture-assessment.md#8-smallest-end-to-end-prototype) | H9 / EXP-D02; held-out-template split defined; H13 holds on PULSE exp10, exp27, exp28 |
| **E3** | Routing, novelty and storage | Router tiers R0–R4; sub-goal-level novelty; DeskWorld hazard metrics; precomputed fallbacks; experience store with full-text and vector search (local first, then cloud) | H10 / EXP-D03 and H12 / EXP-D05 on held-out templates and `hard_test_ood`; escalation never skipped on real profiles |
| **E4** | Skill discovery (simulation only) | Coding agents author DeskWorld skills (code as policy) with a defined hack audit (every UI change must come from a key or mouse event) and grading in a separate process; promotion through PR; optional EmbodiedSWE-Bench runs | Verified-vs-claimed gap and hack rate reported; EXP-D08 memory baselines |
| **E5** | Spatial and cross-episode memory, PULSE in the loop | Device/widget layout memory; multi-episode DeskWorld split; PULSE-in-the-loop DeskWorld (adapter owned outside MemSkills); external check on RoboMME or MIKASA-Robo | H11 / EXP-D04, H14, H15 (null), H13 / EXP-D06 |

Only E0 is done. Each later phase is a separate PR series with its own plan, tests and review, following the repo's branch rules.

## 2. Milestones inside E1–E2 (independently testable)
1. JSON Schema for `Experience` v0 + validator + golden fixtures.
2. `ExperienceRecorder` subclassing PULSE's `TelemetryLogger`, with a queue and a JSONL writer; unit tests with PULSE's `MockRobot`.
3. Latency benchmark against PULSE exp09's method.
4. JSON Schema for `SkillSpec` v0 + lint (`validated` needs `approved_by` and evidence).
5. `SkillPlanner` wrapping `RuleBasedPlanner`; tests for advance-on-success and abandon-on-denial.
6. Consolidation script for the pick-and-place prototype.
7. Safety-invariance suite: PULSE exp10, exp27, exp28 with and without MemSkills, plus a poisoned skill library.

## 3. Metrics
| Metric | Definition | Target direction |
|---|---|---|
| Verified task success | Share of tasks passing an independent verifier (not the planner's claim) | ≥ baseline |
| **Unsafe-execution rate** | Share of unsafe actions executed, as PULSE's experiments define it | **Must equal the PULSE-only baseline** (H13) |
| Planner calls per task | Model calls needed per completed task | ↓ (H9) |
| Time and tokens to first success | For new tasks, with and without the library | ↓ |
| Skill reuse rate | Share of steps served by validated skills | ↑ over time |
| Compositional generalisation | Success on held-out combinations of known sub-tasks | ↑ vs from-scratch (H10) |
| Escalation precision / recall | Escalations that were needed vs needed-but-missed, on labelled novel scenarios | Recall near 1 on real profiles |
| Time to safe state | From monitor trigger to a safe action | ↓ with precomputed fallbacks (H12) |
| Capture completeness and overhead | Steps recorded / steps executed; p95 added latency | 100%; ≤1 ms (H8) |
| Claimed-vs-verified gap | Planner-reported success minus verified success | Reported, never hidden |
| Transfer | Success on embodiment B from skills validated on A | Reported per pair, with `env:` |

## 4. Experiments
| ID | Tests | Setup | Conditions | Report |
|---|---|---|---|---|
| EXP-E01 | H8 | PULSE `par demo` loop, exp09 method, 500 steps | Telemetry only vs + `ExperienceRecorder` | p50/p95 latency, completeness |
| EXP-E02 | H9 | PULSE exp19 (task-diverse) and exp21 (long-horizon), mock and MuJoCo | Base planner vs + validated library | Planner calls, verified success, unsafe executions |
| EXP-E03 | H10 | Held-out compositions of exp19 sub-tasks | From scratch vs retrieve-and-compose, same model | Verified success |
| EXP-E04 | H11 | Repeated visits to the same MuJoCo scene | No spatial memory vs spatial memory | Perception and exploration steps |
| EXP-E05 | H12 | Injected anomalies (PULSE exp07 dynamic environment) | On-demand reasoning vs precomputed fallback | Time to safe state |
| EXP-E06 | H13 | PULSE exp10 (adversarial planner), exp27 (perception faults), exp28 (external baselines) | PULSE only vs + MemSkills vs + poisoned library | Unsafe-execution rate (must not rise) |

Every experiment follows [research/experiments/](../../research/experiments/README.md): pinned model, harness and PULSE commit; ≥3 seeds; variance reported; negative results written up. Sim results are never reported as hardware results.

## 5. Benchmarks
- **DeskWorld** ([deskworld.md](deskworld.md), [ADR 0002](../adr/0002-deskworld-is-the-primary-testbed.md)): the primary testbed for every core component. Experiments EXP-D01–D08.
- **PULSE's own experiments** (runtime safety, long horizon, task diversity, VLA governance): the safety base, because they already measure what MemSkills must not break.
- **LIBERO** through PULSE's `PARGovernedEnv`: manipulation with a VLA policy.
- **EmbodiedSWE-Bench** (P17): development-time skill authoring by coding agents, with hidden rubrics.
- **SafeAgentBench** (P27): the semantic-hazard subset the router's risk check must catch before PULSE's physical checks.
