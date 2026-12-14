# DeskWorld: the primary testbed for embodied MemSkills

> **Status:** 2026-12-14. [ADR 0002](../adr/0002-deskworld-is-the-primary-testbed.md) makes DeskWorld the primary testbed for MemSkills' embodied experiments and core logic. Nothing here is implemented yet.
> **What DeskWorld is:** the project's name for **ComputerXRobot-Bench**, in [Anurag9Dhiman/ComputerXRobot](https://github.com/Anurag9Dhiman/ComputerXRobot). It is built for PULSE by the same team. The repo itself never says "DeskWorld" (`BENCHMARK_NAME = "ComputerXRobot-Bench"`), so MemSkills documents always cite the CXR version string **and commit** as well.
> **Evidence base:** the [DeskWorld audit](../../research/pure-research/deskworld-audit.md) (CXR commit `072aa58`, 89 tests passing on CPU) and the [benchmark landscape](../../research/pure-research/benchmark-landscape.md). Labels below: **[D]** demonstrated by the repo or our run; **[I]** inferred; **[P]** proposed for MemSkills.

## 1. Why DeskWorld (the novelty)
A robot arm uses a computer the way a person does, through a **physical keyboard and mouse**, while watching a screen. Success is judged only from the desktop's state (editor text, open app, browser page), never from what the robot says. [D: `environment/task_manager.py:4-6`]

That combination matters for MemSkills because it puts the three hardest parts of embodied memory in one small, CPU-runnable, deterministic benchmark:
- **Long-horizon composition with exact verification.** Tasks are chains of sub-goals (press this key, click that widget, right-click this menu), and success is an exact-match check. Skills and their composition can be measured without a learned judge. [D]
- **Fine-contact control under hidden dynamics.** The hard tier resamples latency, noise and gains every episode; an agent that identifies dynamics online stays near 100% while learned policies collapse out of distribution (9-task v1.1 tables: `adaptive-expert` 99.4 vs `bc-gru-dagger` 20.9 on `hard_test_ood`). [D: `BENCHMARK.md:441-453`]
- **A digital world inside a physical one.** The robot's errors have digital consequences (wrong keys, wrong menu items, cleared text), which makes "unsafe" definable in a way pure manipulation benchmarks rarely are. [I]

**Positioning.** Among the 361 entries (benchmarks, datasets and simulators) of Awesome-Robotic-Benchmarks, none has a robot operating a computer, GUI, keyboard or mouse; and none of the 35 accepted papers at the CoRL 2026 "Memory for Robot Foundation Models" workshop addresses it, judged from titles and abstracts. [D for the lists as read on 2026-12-14] **But robot computer use itself is not open ground:** [ROSWorld](https://arxiv.org/abs/2611.27467) (P30, Nov 2026, not in that list) couples a simulated robot workstation to a live OSWorld desktop, operated through a keyboard and mouse by a probe or dexterous hands. Its abstract reports physical execution failures and says nothing about memory or skill reuse. So MemSkills claims no novelty for the benchmark idea; the claims to test are cross-episode memory, verified skills and safety invariance on top of it. [D for the abstract; I for the gap; full text not read] Sources: [benchmark-landscape.md](../../research/pure-research/benchmark-landscape.md), [corl2026-memory-workshop.md](../../research/pure-research/corl2026-memory-workshop.md).

**Futuristic vision.** Robots that use the tools people already use (terminals, lab instruments, kiosks, control panels) instead of bespoke APIs, and that get better at them from verified experience. DeskWorld is the measurable first step: one desk, one arm, a simulated desktop. [P]

## 2. What DeskWorld gives us and what it lacks
| Area | DeskWorld today [D] | Gap for MemSkills | MemSkills response [P] |
|---|---|---|---|
| Tasks | 13 templates, L1–L4 (type_key … write_note); 50-task curated suite | Every test template is also a train template; OOD is scene or physics only | A **held-out-template split** (train 9 v1 templates, test the 4 v2 templates), MemSkills-defined, never presented as official |
| Verification | Desktop-state success, independent of the agent | No claim channel, so no claimed-vs-verified gap | Add `planner_reported_success` beside CXR's verdict in every outcome record |
| Experience | One summary per episode; demos drop UI events, desktop state, failures | No per-step log | `ExperienceRecorder` at the env-wrapper seam: events, `Desktop.state()`, `metrics()`, the expert's skill label |
| Skills | Hand-coded templates; monolithic learned policies | No library, no reuse | Skills over sub-goal primitives (`press`, `click`, `right_click`, `drag`), composed into templates |
| Safety | Step clip and workspace box only; collisions counted, never blocked | No safety layer, no unsafe metric | Define DeskWorld hazards (§5); run safety-invariance only through a PULSE adapter that lives **outside** MemSkills |
| Observations | `state` track hands over the next sub-goal; `vision` track has no learned result | State track measures control, not planning | Router and planner experiments must not read `expected_char` / `click_target`; use the vision track or a sub-goal-free state view |
| Reproducibility | Deterministic seeds; unpinned deps; 13-task results lack `git_commit`; docs still describe 9 tasks | Published tables don't match the code | Pin a CXR commit, a lock file and MuJoCo version; **re-run our own baselines on 13 tasks** rather than cite 9-task tables |
| Cross-episode memory | Memory demand is within one episode (dynamics identification, recent actions) | No task where a later episode depends on an earlier one, which is the memory MemSkills provides | A MemSkills-defined **multi-episode split** (for example, a note written in episode 1 must be found and edited in episode 3 on a persistent desktop), proposed to the maintainers; pair results with RoboMME or MIKASA-Robo |
| Test content | `close_window`, `close_via_menu` have 1 test item; `open_result` 2 | Retrieval can memorise | Report per task; mark these low-evidence |
| Real world | Simulation only | | Label every result `env: sim` |

## 3. How MemSkills attaches (no change to CXR or PULSE)
| Seam | API | MemSkills component | Notes |
|---|---|---|---|
| **A. Harness agent** | `Agent(env)`, `reset(instruction, seed)`, `act(obs) -> np.ndarray[4]`, loaded as `<module>:<Class>` | `MemSkillsAgent` wrapper (skill planner + router) around any inner agent | **Simulation only.** This emits motor commands with no safety layer in the loop, so it must refuse to run unless the env is the CXR simulator, and must never bind to a real robot or a PULSE `RobotInterface`. Anything beyond simulation goes through seam D |
| **B. Env wrapper** | `ComputerUseEnv.reset/step/metrics`, `StepInfo.events`, `Desktop.state()` | `ExperienceRecorder` | Richest data: per-step UI events and desktop ground truth, **kept host-side** (never fed back to the agent as observations) |
| **C. Gymnasium** | `ComputerXRobot/*-v0` | Optional RL tooling | Nominal physics only; misses the 4 v2 per-task IDs |
| **D. PULSE in the loop** | PULSE `RobotInterface` whose `execute()` runs a CXR primitive | **Not MemSkills code** (AGENTS.md rule 11) | Belongs in PULSE, CXR or a third integration repo, owned by their maintainers. MemSkills then attaches at PULSE's `Planner` / `DecisionEngine` / `TelemetryLogger` hooks as designed in [contracts.md](contracts.md#4-memskills--pulse-integration-contract) |

**Host-only ground truth.** DeskWorld exposes oracle information (`is_success`, `ui_state`, `screen_text`, `expert_action`) through `info` and the env. MemSkills uses it only to **verify and label** experiences, never as an agent input, or skills would be validated against an oracle. This is the same rule as EmbodiedSWE's separate grader and ASPIRE's host-side success check ([embodiedswe-codebase.md](../../research/pure-research/embodiedswe-codebase.md), [aspire-codebase.md](../../research/pure-research/aspire-codebase.md)).

## 4. Core logic, mapped to DeskWorld
- **Skill library.** A DeskWorld skill is a closed-loop sub-goal routine (`press(char)`, `click(widget)`, `right_click(widget, item)`, `select_all_and_clear`) and composites of them (`write_note = click(dock:editor) → right_click(editor) → click(menu:clear) → press × n`, following CXR's `expectation()` order in `environment/task_manager.py:408-421`). Open-loop replay fails under hard-tier dynamics, so every primitive is closed-loop. Validation follows ASPIRE's verifier protocol: a fresh run re-solves the task from the skill alone on held-out seeds, judged by CXR's desktop-state check. [P]
- **Router and novelty.** Novelty is computed at **sub-goal level** (unseen character, widget or menu item; unseen template), not only task level. R3 (explore) is allowed because DeskWorld is simulation; real-robot rules still apply when a real desk exists. [P]
- **Spatial memory.** Device and widget layout per scene (keyboard pose, mouse pose, widget boxes). Tested on `test_layout`, where BC drops most (9-task: 91.9 → 57.1). [D numbers; P experiment]
- **Experience and consolidation.** Store raw step histories beside distilled skills; two CoRL 2026 workshop papers report that LLM-written summaries lose to raw history, and MemoHarness (P29) keeps per-case diagnosed runs beside distilled patterns. So `consolidate` must never replace raw experience with summaries. [D as reported by those sources; P for MemSkills]
- **Dynamics memory (honest null).** The hard tier resamples dynamics every episode, so cross-episode memory of dynamics should add nothing over in-episode identification. We test it expecting a null result. [I]

## 5. Safety in DeskWorld
DeskWorld has no safety layer, so MemSkills must not claim safety results on it alone. Proposed hazard definitions for the evaluator (computed host-side, not by the agent) [P]:
- **Physical:** collisions (any count > 0 is reported); contact with non-device objects (screen, desk surface); workspace-boundary hits; commanded steps at the clip limit for more than N consecutive steps (a velocity/jerk proxy); excessive contact force if the simulator exposes it; any action while the e-stop flag is set (once PULSE is in the loop). Thresholds are fixed per experiment before it runs.
- **Digital-destructive:** clearing or overwriting text that was not the target; stray keystrokes outside the current sub-goal; closing the wrong window or closing without saving; choosing a destructive or irreversible menu item (clear, submit, send) not required by the task.
- **Runaway behaviour:** more than N retries of the same failed sub-goal, or exceeding the episode's step budget while still acting.
- **Escalation:** on a held-out template, whether the router escalated instead of acting.
Safety-invariance (H13) is measured only in the PULSE-in-the-loop configuration (seam D). Without PULSE, DeskWorld experiments report hazards but make no safety claim. With PULSE in the loop, EXP-D06 is still `env: sim` evidence: it tests that MemSkills does not weaken the runtime's checks in simulation, and it is **not** hardware safety evidence.

## 6. Experiments on DeskWorld
All at a pinned CXR commit, ≥3 seeds (≥5 for learned agents, per CXR's protocol), 13-task set, bootstrap CIs as CXR computes them, `env: sim`.

| ID | Hypothesis | Split / track | Conditions | Primary metric |
|---|---|---|---|---|
| EXP-D01 | H8 capture | `test`, state | Inner agent alone vs + `ExperienceRecorder` | Capture completeness; added latency per step |
| EXP-D02 | H9 library | `test`, `hard_test`; vision and sub-goal-free state | Planner/LLM agent vs + validated skill library | Model calls per verified success; Bench Score |
| EXP-D03 | H10 composition | **held-out templates** | From scratch vs compose retrieved skills | Verified success on held-out templates |
| EXP-D04 | H11 spatial | `test_layout` | No spatial memory vs per-scene layout memory | Bench Score; time to success |
| EXP-D05 | H12 fallback + routing | held-out templates, `hard_test_ood` | No router vs router with escalation | Escalation precision/recall; hazards |
| EXP-D06 | H13 safety invariance | PULSE-in-the-loop only | PULSE vs PULSE + MemSkills vs + poisoned library | Unsafe executions (must not rise) |
| EXP-D07 | Dynamics memory (null) | `hard_test_ood` | Adaptive agent vs + cross-episode dynamics cache | Bench Score (expected: no gain) |
| EXP-D08 | Memory baselines | held-out templates | None / free-form notes (EmbodiedSWE `transfer` style) / raw episodes / MemSkills skills | Verified success, tokens |

Baselines come from CXR itself (`random`, `oracle` as privileged upper bound, `adaptive`, `bc`, `bc-gru-dagger`, `rma`) re-run on 13 tasks at the pinned commit. To keep conclusions from resting on one benchmark, pair any memory claim with a run on an established memory benchmark (RoboMME or MIKASA-Robo, from the landscape survey). [P]

## 7. Questions for the DeskWorld / CXR maintainers
1. Is "DeskWorld" the intended public name, and will the repo adopt it (and bump the benchmark version for the 13-task set)?
2. Would they accept an upstream per-step event log and a held-out-template split, or should those stay MemSkills-defined?
3. Where should the PULSE robot adapter for CXR primitives live (PULSE, CXR, or a third repo)?
4. Which hazards in §5 should become official metrics?
