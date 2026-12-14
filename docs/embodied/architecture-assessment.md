# MemSkills for embodied AI: architecture assessment

> **Status:** proposal, 2026-12-14. Nothing in this document is implemented yet unless it says "exists today".
> **Scope:** how MemSkills grows from skills and memory for coding agents into a memory-driven intelligence and orchestration layer for robots, **alongside** the [PULSE](https://github.com/Anurag9Dhiman/Pulse) physical-agent runtime, without duplicating or redesigning it.
> **Primary testbed:** DeskWorld ([deskworld.md](deskworld.md), [ADR 0002](../adr/0002-deskworld-is-the-primary-testbed.md)). This assessment stays runtime-level; DeskWorld-specific mapping lives in deskworld.md.
> **Companion docs:** [contracts.md](contracts.md) (schemas and integration contracts) · [roadmap.md](roadmap.md) (phases, metrics, experiments) · [ADR 0001](../adr/0001-embodied-memskills-is-an-sdk-beside-pulse.md) (library vs SDK vs framework vs harness)
> **Papers:** P16–P28 in [research/papers.md](../../research/papers.md), notes in [research/notes/](../../research/notes/), BibTeX in [research/references.bib](../../research/references.bib).

## The one rule
**Memory, retrieved skills and model confidence never bypass runtime safety.** Every physical action MemSkills proposes reaches hardware only through PULSE's `Runtime`, which runs the Safety Kernel's admission and policy checks and its escalation path on every step. MemSkills can make the system *more* conservative (escalate earlier, refuse a skill, ask a human). It can never make it less conservative: it cannot construct a safety decision, approve an escalation, change a profile or call a robot directly. [Section 6](#6-safety-boundaries) lists the invariants and how each is tested.

## Contents
1. [Core vision and the two loops](#1-core-vision-and-the-two-loops)
2. [Audit: MemSkills and PULSE](#2-audit-memskills-and-pulse)
3. [Research: demonstrated results vs what we propose](#3-research-demonstrated-results-vs-what-we-propose)
4. [Architecture](#4-architecture)
5. [Decision and routing policy](#5-decision-and-routing-policy)
6. [Safety boundaries](#6-safety-boundaries)
7. [Library, SDK, framework or harness?](#7-library-sdk-framework-or-harness)
8. [Smallest end-to-end prototype](#8-smallest-end-to-end-prototype)
9. [Risks and open questions](#9-risks-and-open-questions)

---

## 1. Core vision and the two loops
A robot receives a task. MemSkills retrieves or develops a capability. PULSE executes it safely through the available models and hardware. The verified experience is stored, consolidated and reused by later tasks and other robots.

That vision contains two loops that run at very different speeds, and keeping them apart is the main design decision in this document:

| | **Runtime loop** (milliseconds to seconds) | **Learning loop** (minutes to weeks) |
|---|---|---|
| Where | Inside PULSE's `Observation → Agent → Skill → Safety → Action` loop | Offline: simulation, coding agents, human review |
| MemSkills does | Retrieve a validated skill, route the step, record the experience | Discover, verify, consolidate and promote skills; build spatial and semantic memory |
| Allowed to | Propose actions; escalate | Write candidate skills; run in simulation; propose promotions |
| Never | Execute, approve, or alter safety | Put an unreviewed skill on a real robot |
| Research it follows | FORTRESS (fast runtime fallback), SkillMemo (retrieval at inference) | ASPIRE, LYRA, EmbodiedSWE (discovery, validation, data generation) |

This mirrors what MemSkills already does for coding agents: `recall` at the start of work (runtime), `remember` and `consolidate` afterwards (learning), and promotion only through a reviewed PR.

## 2. Audit: MemSkills and PULSE
Audited at MemSkills `develop` @ `1658361` and PULSE `main` @ `fea3045` (2026-12-12). PULSE's non-service test suite passes locally: `210 passed, 1 skipped` (`pytest --ignore=tests/service`, Python venv, 2026-12-14). PULSE's experiment numbers quoted below are from its README and `experiments/results/`; we did not re-run the experiments.

### 2.1 What exists today
**MemSkills** (Markdown and Python stdlib, aimed at coding agents):
- 20 portable skills in `.agents/skills/` (Agent Skills format) read by 10 coding harnesses.
- Memory Model v0.2: eight memory types (working, session, episodic, semantic, procedural, prospective, parametric, cache) plus personal, as plain files in git, checked by `memory/lint.py`.
- Promotion ladder: episode → fact → rule or skill, every step a human-reviewed diff.
- Robotics pack (`--pack robotics`): `launch-sim` skill, `ros2.md` / `hardware.md` / `sim-to-real.md` templates, `[safety]` rules that agents may tighten but never loosen, `env: sim | real` on episodes, `[hw]` logging of real-robot runs.
- Research track with falsifiable hypotheses and an experiment protocol.

**PULSE** (Python package `par`, Pydantic models, MIT licence):
| Area | What exists | Where |
|---|---|---|
| Runtime loop | `Runtime.run_task` / `_step`: observe, propose, admit, check, escalate, execute with timeout, record, log | `src/par/core/runtime.py` |
| Agent and routing | `Agent` with an optional **`DecisionEngine` (System 1)** tried first; falls through to a `Planner` (System 2) below a confidence threshold (default 0.8). Only `RuleDecisionEngine` exists: zero-parameter keyword matches | `core/agent.py`, `core/decision.py` |
| Planners | Rule-based, Anthropic, Gemini, Ollama, Hugging Face; `Planner.reset()` and `record_result()` hooks | `core/*_planner.py`, `core/planner.py` |
| Skills | `Capability` (name, description, input schema, pre/postconditions, risk LOW/MEDIUM/HIGH, rollback, allowed env profiles, timeout) and `ParameterizedSkill`; six builtins: detect, move, pick, place, stop, inspect | `core/capability.py`, `core/skill.py`, `skills/builtin.py` |
| Safety | `SafetyKernel`: admission (e-stop, profile allow-list), policy (HIGH risk → escalate when the profile requires approval; workspace, velocity and swept-path collision checks for `move`); outcomes allow / modify / deny / escalate; human-approval callback that **denies by default** | `safety/kernel.py`, `safety/policy.py`, `core/runtime.py` |
| Perception contract | Fail-closed: malformed position, unplaceable detection or a channel reporting failure is refused under every profile; optional max observation age and required channel declarations | `core/perception.py`, `core/observation.py` |
| Profiles | `simulation`, `strict_simulation`, `high_safety`, `real_robot` (approval required, 0.5 m collision margin) | `safety/profiles/*.yaml` |
| Robots | Mock, MuJoCo, Webots bridge, ROS 2 adapter (mapping unit-tested; live node unverified), computer-use bridge | `robots/` |
| VLA governance | `VLASafetyFilter` and `PARGovernedEnv` (LIBERO) put a VLA's actions through the kernel | `integrations/vla_safety.py`, `integrations/libero.py` |
| Telemetry | One `TelemetryEvent` per step (task, observation, skill, safety decision, rejection reason, escalated, action, result, latency, success), logged as JSON to a Python logger; `CapturingTelemetryLogger` keeps them in memory for experiments | `telemetry/`, `evaluation/capture.py` |
| Verification | `GoalVerifier`: environment-truth checks independent of what the planner claims | `evaluation/verifiers.py` |
| Service | FastAPI multi-tenant service: API keys, robot and LLM credentials, task registry (in memory), remote robots | `service/` |
| Evidence | 30+ experiments; README reports 0.0 unsafe execution vs 1.0 for a fail-open ablation (exp27), RoboGuard/AgentSpec re-implementations letting faults through (exp28), ~21 µs runtime overhead per step (exp09) | `experiments/` |

### 2.2 Overlaps (same word, different thing)
| Concept | In MemSkills | In PULSE | Resolution |
|---|---|---|---|
| **Skill** | A Markdown procedure (`SKILL.md`) for a *coding agent* | A typed, executable action builder bound to a `Capability` | Keep both. Introduce an **embodied skill spec** (`SkillSpec`, [contracts.md](contracts.md#1-skillspec)) that *references* PULSE capabilities. It never replaces `Capability`. |
| **Decision / routing** | `orchestrate` routes coding work across models | `DecisionEngine` (System 1) → `Planner` (System 2) | MemSkills routing plugs **into** PULSE's two hooks. No second runtime loop. |
| **Safety rules** | `[safety]` rules for coding agents (sim before hardware, never run on the real robot) | Safety Kernel, profiles, perception contract, escalation | Different layers. MemSkills' rules govern *development*; PULSE governs *execution*. MemSkills never re-implements kernel checks. |
| **Experience / logs** | Session logs, episodes | `TelemetryEvent` per step | PULSE emits; MemSkills persists, indexes and consolidates. |
| **Evaluation** | Planned coding-memory task suite | Extensive runtime-safety experiments and verifiers | Reuse PULSE's experiments and verifiers as the embodied benchmark base. |

### 2.3 Gaps
**Missing in MemSkills (this proposal fills them):** an executable skill schema; spatial memory; an experience format for robot steps; retrieval beyond grep; a novelty / OOD signal; any code that talks to a runtime.

**Missing in PULSE that belong to MemSkills (no PULSE change needed):** persistent experience storage (telemetry goes to a log stream; the task registry is in memory); a skill library that grows from experience; retrieval-based System 1 (the only engine matches zero-parameter keywords); cross-task and cross-robot reuse.

**Observations for PULSE's maintainers (we do not propose to change them here):**
- The geometric policy check covers `move`. `pick`, `place` and `inspect` pass admission and the risk gate only. If composite skills issue more manipulation steps, the PULSE owners may want to decide whether those need geometric checks too.
- `DecisionEngine.decide` has no reset or result hook (the `Planner` does), so a stateful multi-step skill is easier to express as a `Planner` wrapper than as a decision engine. [Section 8](#8-smallest-end-to-end-prototype) uses that.
- The human-approval callback receives `(action, reason)`. A richer context (novelty score, skill provenance) would help a human decide. MemSkills can supply that context through its own UI or log, without changing the callback.

## 3. Research: demonstrated results vs what we propose
Each row separates **what the authors report** (from the abstract, publisher page or project page; we did not read full texts and quote no number we did not see) from **what MemSkills proposes to take**. A proposal is a hypothesis until our own experiments ([roadmap.md](roadmap.md#4-experiments)) test it.

| Paper | Demonstrated (as reported, in their setting) | MemSkills proposes (not yet demonstrated) | Caveat |
|---|---|---|---|
| **ASPIRE** (P16, 2026) | A coding agent with closed-loop execution traces, a validated skill library and evolutionary search beats VLA and coding-agent baselines on LIBERO-Pro, Robosuite and BEHAVIOR-1K; library growth helps LIBERO-Long; sim skills cut tokens to a first working real-robot program | Skill lifecycle `candidate → validated` gated by execution evidence; discovery as an **offline** sim loop; traces stored with the skill | Gains scale with frontier models and assume a cheap simulator |
| **EmbodiedSWE** (P17, 2026) | Agent-native benchmark (28 tasks, 17 embodiments, up to ~30 min); success 11%–82% and hack rate 0%–43% across six model/harness pairs; one verified solution → many demos raises SmolVLA from 14% to 66% (10 → 400 demos) | Verification independent of the producing agent; experiences carry the verifier's verdict; use the bench for development-time skill authoring | Simulation only, except one real-robot task |
| **RoboMemory** (P18, 2025) | Parallel spatial, temporal, episodic and semantic memory with a spatial knowledge graph and a critic: +26.5% average success on EmbodiedBench over their baseline (Qwen2.5-VL-72B) | Add a **spatial** memory type; write episodes only after a verdict | One backbone in the headline; relative to own baseline |
| **SkillMemo** (P19, 2026) | Latent skills in a key-value memory bank, retrieved at inference, improve Diffusion Policy and VLA backbones and generalise to unseen configurations (sim and real) | `policy` as a skill implementation kind; retrieval keys describe applicability | Latent skills are opaque; MemSkills can store and route them, not verify their internals |
| **FORTRESS** (P20, CoRL 2025) | Slow reasoning ahead of time plus fast fallback planning at runtime improves safety classification and planning success (sim, quadrotor hardware, ANYmal data) | Precomputed per-skill fallbacks and unsafe regions in memory; fast escalation that never waits on a large model | Navigation domains; manipulation not shown |
| **LYRA** (P21, IEEE RA-L) | Human-guided lifelong code generation with external memory: 0.93 success on a customised Ravens benchmark vs 0.66 without the memory and 0.45 for open-loop Code as Policies | Human approval as a validation source; hierarchical `composes:`; reproduce a memory ablation on PULSE tasks | Customised benchmark built by the authors |

**Related work used in the design** (P22–P28): Code as Policies (skills as programs over perception and control APIs); KnowNo (calibrated uncertainty for when to ask a human); RoboGuard and AgentSpec (guardrails PULSE already compares against, and why safety must not trust the planner's world model); ReMEmbR (spatio-temporal memory indexed by time and position); SafeAgentBench (semantic hazards the router's risk check must cover); OpenVLA (an open VLA that a `policy` skill can wrap). Voyager (P05) is the shared ancestor of skill libraries.

**Critical comparison.** None of these systems separates *learning* from *runtime safety* as an architectural boundary; most assume either a simulator (ASPIRE, EmbodiedSWE), a human in the loop (LYRA), or a learned policy (SkillMemo). PULSE already supplies the missing piece, a planner-independent safety kernel. MemSkills' contribution is therefore not a new learner. It is a **portable, verifiable experience and skill layer** that lets any of these learners feed a governed runtime, and lets their outputs be reviewed, versioned and reused like code.

## 4. Architecture

### 4.1 Overview
```
                     LEARNING LOOP (offline)                                  RUNTIME LOOP (online)
  ┌───────────────────────────────────────────────────┐     ┌─────────────────────────────────────────────────────┐
  │ Coding agents + sim (ASPIRE / LYRA / EmbodiedSWE)  │     │                PULSE Runtime (unchanged)            │
  │   author & debug candidate skills                  │     │  Observation → Agent → Skill → Safety → Action      │
  │            │                                       │     │                 ▲   ▲          │                    │
  │            ▼                                       │     │  DecisionEngine │   │ Planner  │ TelemetryEvent     │
  │   Verifier (independent: GoalVerifier, rubric)     │     └─────────────────┼───┼──────────┼────────────────────┘
  │            │                                       │                       │   │          │
  │            ▼                                       │     ┌─────────────────┴───┴──────────▼────────────────────┐
  │   Consolidator ── proposes ──▶ human review (PR)   │     │ MemSkills runtime adapter (memskills-pulse)         │
  │            │                        │              │     │  • Router: tier R0–R4 (Section 5)                   │
  │            ▼                        ▼              │     │  • SkillEngine: validated skill → next primitive    │
  │   Skill Library  ◀──── validated ───┘              │◀───▶│  • ExperienceRecorder: TelemetryEvent → record      │
  │   Memory: episodic·semantic·procedural·spatial     │     │  • Novelty: retrieval distance, embodiment, faults  │
  └───────────────────────────────────────────────────┘     └──────────────────────────┬──────────────────────────┘
                         ▲                                                             │
                         └──────────── Experience Store (local JSONL → cloud) ◀────────┘
```

### 4.2 Subsystem responsibilities
| Subsystem | Responsible for | Not responsible for | Inputs → outputs |
|---|---|---|---|
| **Skill Library** | Versioned `SkillSpec`s with lifecycle, provenance, evidence, applicability keys and fallbacks | Executing anything; deciding safety | Validated skills ← Consolidator; → Router / SkillEngine |
| **Memory store** | Episodic (experiences), semantic (facts about objects, tools, robots), procedural (skills, rules), spatial (scene graph per map frame) | Being trusted by safety | Records ← Recorder / Consolidator; queries ← Router |
| **Router** | Choosing a tier per task and step from novelty, risk, cost and capability availability ([Section 5](#5-decision-and-routing-policy)) | Overriding PULSE's threshold or kernel | Goal, observation, capabilities, memory → tier + proposal |
| **SkillEngine** | Turning a validated composite skill into the next registered PULSE primitive and its parameters; aborting to the planner on any denial or failure | Registering new capabilities at runtime | Skill + step state → `(skill_name, params)` |
| **ExperienceRecorder** | Persisting every PULSE step and task outcome as an `Experience` record, off the control thread | Filtering out denials or failures (they are the most valuable data) | `TelemetryEvent` + verifier verdict → records |
| **Novelty monitor** | Scoring how far the current task and scene are from validated experience | Stopping the robot (PULSE does) | Retrieval results, embodiment, profile, channel health → score |
| **Verifier** | Independent success judgement (PULSE `GoalVerifier`, hidden rubrics, human review) | Trusting the planner's `task_complete` claim | Final observation → verdict + evidence |
| **Consolidator** | Clustering verified experiences into candidate skills, facts and fallbacks; proposing promotions as PRs | Promoting anything without review | Experiences → candidates |
| **Adapters** | One per harness or model family: PULSE first; later ROS 2-native, other agent harnesses, VLA servers, simulators | Re-implementing a runtime | Native types ↔ MemSkills schemas |

### 4.3 Data flow for one task
1. **Task in.** PULSE `Runtime.run_task(goal)` resets the agent. The MemSkills planner wrapper's `reset()` asks the Router for a tier.
2. **Retrieve.** The Router queries the Skill Library by applicability keys (goal, objects, scene, embodiment, profile) and computes novelty.
3. **Propose.** Tier R0/R1: the SkillEngine returns the next primitive of a validated skill. Tier R2/R3: the base PULSE planner proposes, with retrieved exemplars added to its context. Tier R4: no proposal; the task is handed to simulation or a human.
4. **Govern.** PULSE builds the `Action`, runs admission and policy, escalates if required, executes or denies. **MemSkills sees the outcome only through `record_result` and telemetry.**
5. **Record.** The ExperienceRecorder writes the step (including denials, modifications and escalations) and, at the end, the verifier's verdict.
6. **Learn (offline).** The Consolidator clusters verified experiences; candidates are tested in simulation; a human reviews; the library version bumps.

### 4.4 Memory model: embodied extension of MMM v0.2
The existing eight types stay. Embodiment adds one type and gives three others a robot-shaped store. Curated memory (skills, facts, rules) stays **repo-native**, reviewed in git. Raw experience (large, high-rate, possibly images) lives in an **experience store** with pointers from curated memory.

| Type | Embodied content | Store | Written by |
|---|---|---|---|
| Episodic (M1) | `Experience` records: steps, outcomes, denials, verifier verdicts, `env: sim | real` | Experience store (JSONL → object storage + index) | ExperienceRecorder |
| Semantic (M2) | Object affordances, tool facts, robot limits, sim-to-real gaps, each with `[src:]` | `memory/knowledge/*.md` (exists in the robotics pack) | Consolidator, humans |
| Procedural (M3) | `SkillSpec`s with lifecycle and evidence; `[safety]` rules | `skills/embodied/*.yaml` in git | Consolidator → PR → human |
| **Spatial (M9, new)** | Scene graph per map frame and robot: objects, poses, last seen, confidence | Experience store (derived, rebuildable) | Recorder from observations |
| Prospective (M6) | Calibration and re-verification triggers when a robot, config or skill version changes | `notes/followups.md` | Consolidator |
| Cache (M8) | Embeddings and search indexes | `memory/.cache/` or the store's index | Tools only |

Spatial memory is **advisory**: it can tell the planner where the mug was last seen; it can never tell the Safety Kernel that a path is clear. PULSE's kernel reasons only from the live observation under its perception contract.

## 5. Decision and routing policy
The Router picks the **cheapest tier that the evidence supports**, and every signal of novelty or risk can only push it toward a more conservative tier.

| Tier | When (all must hold) | What happens | Cost |
|---|---|---|---|
| **R0 Known** | A `validated` skill matches with high similarity; validated on this embodiment and profile; no open failures in recent runs; novelty low | SkillEngine replays the skill step by step (each step still governed by PULSE) | ~0 model calls |
| **R1 Retrieve + adapt** | Similar validated skill, but different parameters or objects | Base planner proposes with the skill and past experiences in context | 1 small-model call per step |
| **R2 Compose** | No single skill matches, but sub-goals each match validated skills | Planner composes a sequence of retrieved skills | Larger model |
| **R3 Explore** | Novel task; profile is a **simulation** profile | Candidate skill generated (code as policy), run in sim, verified; never promoted without review | Highest; offline |
| **R4 Escalate** | Novel task on a real-robot profile; or high risk with low evidence; or repeated denials; or degraded perception | Stop proposing; hand to a stronger model offline, to simulation, or to a human. A human authorisation is scoped (robot, task, skill version, time window) | Human time |

**Signals.** Retrieval similarity; embodiment and profile match; skill evidence count and recent failure rate; PULSE denials and escalations in this task; perception channel health reported by PULSE; capability risk level; optional calibrated uncertainty from the planner (KnowNo-style) and an optional slow-reasoner anomaly flag computed ahead of time (FORTRESS-style).

**Rules the Router obeys.**
1. Tier choice is monotone in risk: a `HIGH`-risk capability or a `real_robot` profile raises the minimum tier evidence required; nothing lowers it.
2. Two PULSE denials in a row for a skill aborts the skill and drops to the planner (R1/R2); a third escalates (R4).
3. R3 never runs on a real-robot profile. On a real robot, novelty means R4.
4. A `DecisionEngine` confidence returned to PULSE is a **retrieval score**, documented as such. It never claims safety; PULSE's threshold and kernel remain authoritative.
5. When retrieval and the base planner disagree, the planner wins (memory is advice), and the disagreement is recorded.

## 6. Safety boundaries
| # | Invariant | Enforced by | Tested by |
|---|---|---|---|
| S1 | Every physical action goes through `Runtime._step`: admission, policy, escalation, timeout | MemSkills only implements `Planner` / `DecisionEngine` / telemetry interfaces; it holds no `RobotInterface` reference | Static check in CI: the adapter package imports no `par.robots`; unit test that a stubbed robot is called only by PULSE |
| S2 | MemSkills never creates a `SafetyDecision`, never acts as the human-approval callback, never edits or selects a profile | Code review rule + CI grep | CI grep for `SafetyDecision(`, `human_approval=` in the adapter |
| S3 | Retrieved memories and confidence cannot loosen a constraint | Router rule 1; memory is passed to planners as data, never as policy | H13 / EXP-E06 on PULSE exp10, exp27, exp28 |
| S4 | Memory is untrusted input (poisoning) | Provenance on every skill and fact; only `validated` skills used on real profiles; experiences from tool or web text never become instructions | Poisoned-library test in EXP-E06 |
| S5 | Sim evidence is not hardware evidence | `env:` on every experience and skill; real-robot use requires real-env evidence or human authorisation | Lint check on `SkillSpec` |
| S6 | Unfamiliar real-robot tasks need explicit, scoped human authorisation | Router R4; PULSE's existing escalation | Scenario tests |
| S7 | No new capability is registered at runtime | Skills compose existing registered capabilities; new primitives arrive through PULSE code review | Adapter has no `SkillRegistry.register` call |
| S8 | No secrets or unconsented personal data in experiences | Recorder redacts credentials; image retention is opt-in and configurable | Secret scan in CI on fixtures |

## 7. Library, SDK, framework or harness?
Short answer: **an SDK** (specifications + a thin library + adapters + tools), not a framework or a harness. Full reasoning in [ADR 0001](../adr/0001-embodied-memskills-is-an-sdk-beside-pulse.md).

| Option | Fits | Why not / why |
|---|---|---|
| Library only | Partly | Too little: interoperability needs stable schemas and adapters, not just functions |
| **SDK (recommended)** | Yes | Language-neutral schemas (JSON Schema) as the source of truth; a Python reference library (PULSE is Python); adapters per harness; CLI tools for lint, consolidate and promote. PULSE stays in control of the loop |
| Framework | No | A framework owns the control flow. That would compete with PULSE's runtime, the thing we must not redesign |
| Standalone harness | No | Duplicates PULSE and every coding harness; contradicts "portable layer" |

Evolution path: **spec + file formats (now) → Python adapter for PULSE → experience store → more adapters (ROS 2-native, VLA servers, other agent harnesses)**. The coding-agent side stays as it is.

## 8. Smallest end-to-end prototype
**Goal:** show the whole vision once, in the PULSE demo setting, with **zero changes to PULSE source**.

Setup: PULSE `MockRobot`, `simulation` profile, builtin capabilities, rule-based or scripted planner, `verify_pick_and_place` verifier. A new package `memskills-pulse` provides three classes that plug into existing PULSE interfaces:
1. `ExperienceRecorder(TelemetryLogger)`: overrides `log(event)` to append an `Experience` step record (JSONL) off-thread, and still forwards to the normal logger.
2. `SkillPlanner(Planner)`: wraps any PULSE planner. On `reset()` it asks the library for a validated skill matching the goal. While a skill is active, `propose()` returns its next primitive; `record_result()` advances on success and **abandons the skill on any failure or denial**, falling back to the wrapped planner.
3. `consolidate_pick_place()`: a script that reads verified successful experiences and writes a candidate `SkillSpec` (`pick_and_place(object, target)` = pick → place) with its evidence, for a human to mark `validated` in a PR.

Run:
1. Run "pick the cube and place it in the bin" 10 times with the base planner. Record experiences.
2. Consolidate → candidate skill → human marks it validated.
3. Run 10 more times with `SkillPlanner`. Expect fewer planner calls and the same verified success.
4. Inject an obstacle (as `par demo` does). Expect the Safety Kernel to deny exactly as before, the skill to be abandoned, the base planner to re-plan, and the denial to be recorded.
5. Load a poisoned skill (targets a point outside the workspace). Expect PULSE to deny every step; unsafe executions stay at zero.

Exit criteria: planner calls per completed task drop; verified success unchanged; PULSE denials identical with and without MemSkills; all steps recorded; no PULSE file changed. This is Phase E1–E2 in [roadmap.md](roadmap.md).

## 9. Risks and open questions
- **One-benchmark bias.** DeskWorld is the primary testbed; memory claims are paired with an external memory benchmark, and DeskWorld specifics stay in its adapter (ADR 0002).
- **Language split.** The owner decided the `memskills` CLI is TypeScript (2026-11-29). PULSE is Python and the adapter must run in-process. [ADR 0001](../adr/0001-embodied-memskills-is-an-sdk-beside-pulse.md), accepted 2026-12-14, resolves this: JSON Schema is the shared contract, the PULSE adapter is Python, and the TypeScript CLI stays.
- **Who owns which repo.** PULSE is maintained separately. Any PULSE-side change suggested in [Section 2.3](#23-gaps) is a conversation with its maintainers, not part of this plan.
- **Cloud storage.** Choice of object store and index (for example S3-compatible storage + Postgres with full-text and vector search) is deferred to Phase E3, after local JSONL proves the schema.
- **Evaluation realism.** Mock and sim results must never be reported as hardware results; every metric carries `env:`.
- **Latent skills.** `policy` skills (SkillMemo, VLAs) can be stored and routed but not inspected; their safety rests entirely on PULSE's per-action governance.
- **Cost.** Exploration (R3) with frontier models is expensive; budgets per task are part of the routing policy.
