# Embodied MemSkills: roadmap, metrics and experiments

> **Status:** proposal, 2026-12-14. A parallel track to the main [ROADMAP.md](../../ROADMAP.md); it does not replace the coding-memory phases. Dates are not set until the owner approves the direction.
> Design: [architecture-assessment.md](architecture-assessment.md) · Schemas: [contracts.md](contracts.md) · Hypotheses H8–H13: [research/hypotheses.md](../../research/hypotheses.md)

## 1. Phases
| Phase | Theme | Deliverables | Exit criteria |
|---|---|---|---|
| **E0** ✅ (this PR) | Research and design | Six reference papers verified and noted (P16–P21), related work (P22–P28), architecture assessment, contracts, ADR 0001, hypotheses H8–H13 | ADR 0001 accepted 2026-12-14; owner reviews the direction in this PR |
| **E1** | Experience capture | JSON Schemas for `SkillSpec` and `Experience`; `memskills-pulse` package with `ExperienceRecorder`; fixtures recorded from `par demo` and PULSE exp19/exp21 | H8: 100% of steps captured (including denials); ≤1 ms p95 added per step; no PULSE file changed |
| **E2** | Skill library and retrieval | `SkillPlanner`, `MemoryDecisionEngine`, consolidation script, `SkillSpec` lint; the [smallest prototype](architecture-assessment.md#8-smallest-end-to-end-prototype) | H9 measured; H13 holds on exp10, exp27 and exp28 |
| **E3** | Routing, novelty and storage | Router tiers R0–R4; novelty score; precomputed fallbacks; experience store with full-text and vector search (local first, then cloud) | H12 measured; OOD detection reported on held-out scene variations; escalation never skipped on real profiles |
| **E4** | Skill discovery (simulation only) | Coding-agent skill authoring loop (code as policy) in MuJoCo or Webots through PULSE; independent verifier; promotion through PR; optional EmbodiedSWE-Bench runs | H10 measured; verified-vs-claimed success gap reported (hack rate) |
| **E5** | Spatial memory and cross-embodiment | Spatial memory per map frame; skill transfer Mock → MuJoCo → Webots e-puck; second adapter (ROS 2-native or a VLA server) | H11 measured; transfer success reported per embodiment pair with `env:` |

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
- **PULSE's own experiments** (runtime safety, long horizon, task diversity, VLA governance): the primary base, because they already measure what MemSkills must not break.
- **LIBERO** through PULSE's `PARGovernedEnv`: manipulation with a VLA policy.
- **EmbodiedSWE-Bench** (P17): development-time skill authoring by coding agents, with hidden rubrics.
- **SafeAgentBench** (P27): the semantic-hazard subset the router's risk check must catch before PULSE's physical checks.
