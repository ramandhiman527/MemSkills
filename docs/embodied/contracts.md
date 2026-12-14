# Embodied MemSkills: schemas and integration contracts

> **Status:** draft v0, proposed 2026-12-14. Nothing here is implemented yet. Field names follow PULSE's existing models where they overlap, so no translation layer is needed for the first adapter.
> Context: [architecture-assessment.md](architecture-assessment.md). Source of truth once implemented: JSON Schema files under `schemas/embodied/` (see [ADR 0001](../adr/0001-embodied-memskills-is-an-sdk-beside-pulse.md)).

## 1. SkillSpec
An embodied skill is a **reviewed, versioned description of how to reach a goal with capabilities a runtime already has**. It is not a PULSE `Capability` and never registers one.

```yaml
# skills/embodied/pick-and-place.yaml
schema: memskills.skill/v0
id: pick-and-place
version: 3                       # bumps on any change; experiences pin the version they used
summary: Pick a named object and place it in a named container
status: validated                # candidate | validated | deprecated | rejected
kind: composite                  # primitive_ref | composite | program | policy
applies_when:                    # retrieval keys (SkillMemo/LYRA: applicability, not just a name)
  goal_patterns: ["pick {object} and place it in {target}", "put {object} in {target}"]
  objects: [cube, mug]
  scenes: [tabletop]
parameters:                      # typed, like PULSE Capability.input_schema
  object: str
  target: str
requires_capabilities: [pick, place]   # must already be registered in the runtime
steps:                           # kind: composite. Each step is a registered capability.
  - capability: pick
    params: {object: "{object}"}
  - capability: place
    params: {target: "{target}"}
composes: []                     # other SkillSpec ids (hierarchical, LYRA)
implementation: null             # kind: program → {language, entrypoint, sha256}; kind: policy → {model, checkpoint, embedding_key}
preconditions: ["{object} detected", "gripper empty"]
postconditions: ["{object} in {target}"]
verifier: pick_and_place         # name of an independent verifier (PULSE GoalVerifier or rubric)
fallback:                        # precomputed, fast (FORTRESS): what to do if a step is denied or fails
  on_denial: abandon_to_planner
  safe_action: stop
validity:                        # where the evidence comes from (S5)
  embodiments: [mock-arm]
  env: [sim]                     # sim | real; real requires real-env evidence or human authorisation
  profiles: [simulation]
evidence:                        # why this skill is trusted
  experiences: 12                # verified successes
  failures: 0
  last_verified: 2026-12-14
  trace_refs: [exp://2026-12-14/task-7f3a]
provenance:
  created_by: consolidator       # consolidator | coding-agent | human
  approved_by: <github-handle>   # required for status: validated
  source_pr: null
risk_hint: medium                # informational only; PULSE Capability.risk is authoritative
```

**Rules**
- `status: validated` requires `approved_by` and at least one verified experience in every listed `env`.
- `requires_capabilities` must all exist in the runtime's registry; otherwise the skill is not offered (no runtime registration).
- `risk_hint` never overrides PULSE's `Capability.risk`. If they disagree, PULSE wins and the disagreement is a lint warning.
- `kind: policy` skills are opaque; they are allowed only through a runtime path that governs each action (PULSE's `VLASafetyFilter`).

## 2. Experience record
One JSON line per event, append-only. Field names reuse PULSE's `TelemetryEvent` where possible.

```json
{
  "schema": "memskills.experience/v0",
  "kind": "step",
  "experience_id": "exp-2026-12-14-7f3a",
  "task_id": "task-7f3a",
  "step": 2,
  "t": "2026-12-14T06:10:22.481Z",
  "env": "sim",
  "robot": {"id": "mock-arm-1", "embodiment": "mock-arm", "adapter": "par.robots.mock.MockRobot"},
  "runtime": {"name": "pulse", "commit": "fea3045", "profile": "simulation"},
  "dataset": {"name": "deskworld", "upstream": "ComputerXRobot-Bench", "commit": "072aa58", "split": "test", "track": "vision", "task_template": "write_note", "episode_id": "test/write_note/7"},
  "goal": "pick the cube and place it in the bin",
  "route": {"tier": "R0", "skill_id": "pick-and-place", "skill_version": 3, "novelty": 0.08, "retrieval_score": 0.94},
  "proposal": {"source": "skill_engine", "skill_name": "place", "parameters": {"target": "bin"}},
  "model_calls": [],
  "safety": {"decision": "allow", "reason": "", "escalated": false, "modified_parameters": null},
  "result": {"success": true, "message": "", "latency_seconds": 0.0021},
  "observation_ref": "obs://task-7f3a/2",
  "redactions": []
}
```

At task end, one `kind: outcome` record:
```json
{"schema": "memskills.experience/v0", "kind": "outcome", "task_id": "task-7f3a",
 "planner_reported_success": true,
 "verified": {"verifier": "pick_and_place", "passed": true, "evidence_ref": "obs://task-7f3a/final"},
 "steps": 2, "denials": 0, "escalations": 0, "model_calls": 0}
```

**Rules**
- Denials, modifications, escalations and failures are always recorded. They are the most useful data for learning and for safety audits.
- `planner_reported_success` and `verified.passed` are separate fields (PULSE exp22 shows why).
- Observations and images are stored by reference; image retention is off by default.
- **Host-only fields.** For DeskWorld, UI events, `Desktop.state()`, `is_success` and the expert's skill label go in a separate `host_only` object (or a sidecar file). They are used to verify and label experiences only. The search index and every retrieval projection exclude `host_only`, so oracle data can never return to an agent as memory; a lint check will assert this once the schema exists.
- Credentials and API keys are redacted before writing; `redactions` lists what was removed.

## 3. Memory model (store layout)
```
experience store (raw, high volume)            repo (curated, reviewed)
├── experiences/YYYY/MM/DD/<task>.jsonl        ├── skills/embodied/<id>.yaml       procedural
├── observations/<task>/<step>.json            ├── memory/knowledge/*.md           semantic
├── spatial/<robot>/<map_frame>.json (derived) ├── memory/episodes/*.md            curated episodes
└── index/ (FTS, embeddings; derived)          └── notes/followups.md              prospective
```
Phase E1 uses local JSONL only. The cloud-backed store (Phase E3) keeps the same records; only the transport changes.

## 4. MemSkills ↔ PULSE integration contract
All MemSkills code uses PULSE's **public extension points as they exist at `fea3045`**. No PULSE file is modified.

| PULSE extension point | MemSkills component | Contract |
|---|---|---|
| `par.core.planner.Planner` (`propose`, `reset`, `record_result`) | `SkillPlanner` (wraps any planner) | Returns registered capability names only. Abandons an active skill on any `success=False` result, including safety denials. Never raises where the wrapped planner would not. |
| `par.core.decision.DecisionEngine` (`decide`) | `MemoryDecisionEngine` (optional, single-step reflex) | `confidence` is a retrieval score in [0, 1]; `skill_name=None` when unsure. Never raises. Considers only `validated` skills whose `validity.env` and `profiles` match the current run; **off by default on real-robot profiles**. PULSE's `decision_confidence_threshold` decides use. A poisoned-memory case is part of EXP-E06 / EXP-D06. |
| `par.telemetry.TelemetryLogger` (`log`) | `ExperienceRecorder` | Writes every event; forwards to the original logger; never blocks the control thread for more than a queue put. |
| `par.evaluation.verifiers.GoalVerifier` | Outcome verification | Verdict comes from the environment, not from the planner. |
| `par.core.skill.SkillRegistry.capabilities()` | Applicability check | Read-only. MemSkills never calls `register`. |
| `Runtime(human_approval=…)` | **None** | MemSkills is never the approval callback. It may display context to the human through its own channel. |
| `SafetyKernel`, `EnvironmentProfile`, `par.robots.*` | **None** | Not imported by the adapter (S1, S2). |

Versioning: the adapter declares the PULSE versions it was tested against. A PULSE interface change breaks the adapter's CI, not PULSE.

## 5. Other adapters (later)
The same schemas serve other runtimes through thin adapters: a ROS 2-native adapter (experience from topics and action servers; proposals as action goals, still behind that stack's own safety layer), VLA servers (a `policy` skill wraps a model endpoint), simulators (Isaac Sim, MuJoCo, Webots, through the runtime that drives them), and other agent harnesses (coding agents authoring skills read and write the same `SkillSpec` files). Each adapter must state where its runtime's safety layer sits; an adapter for a runtime with no independent safety layer is limited to simulation profiles.
