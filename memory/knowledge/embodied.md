---
type: knowledge
topic: embodied
summary: Embodied direction, DeskWorld testbed facts, PULSE extension points, the safety principle and verification flags
verified: 2026-12-14
sources: [docs/embodied/architecture-assessment.md, docs/embodied/contracts.md, research/papers.md, https://github.com/Anurag9Dhiman/Pulse @ fea3045]
---

## Direction (proposed, not yet accepted by the owner)
- MemSkills is extending into an experience and skill layer for robot-use agents, beside the PULSE runtime. Design only; no embodied code yet. [src: docs/embodied/README.md · 2026-12-14] [check: docs/embodied/README.md contains "design only"]
- Decided form: an SDK (JSON Schema contracts + a thin Python adapter for PULSE + tools), not a framework or harness; the TypeScript CLI decision stands. Owner decision. [src: docs/adr/0001-embodied-memskills-is-an-sdk-beside-pulse.md · 2026-12-14] [check: docs/adr/0001-embodied-memskills-is-an-sdk-beside-pulse.md contains "accepted"]

## DeskWorld (verified against ComputerXRobot @ 072aa58, 2026-12-14)
- Primary embodied testbed, owner decision (ADR 0002). [src: docs/adr/0002-deskworld-is-the-primary-testbed.md · 2026-12-14] [check: docs/adr/0002-deskworld-is-the-primary-testbed.md contains "accepted"]
- "DeskWorld" is the owner-confirmed new name for ComputerXRobot (2026-12-14), but the repo still says ComputerXRobot-Bench (`BENCHMARK_NAME`), version string 1.1.0 though code has 13 tasks and published tables are the 9-task v1.1 set. Cite the commit. [src: research/pure-research/deskworld-audit.md · 2026-12-14]
- Robot computer use is not new: ROSWorld (P30, arXiv:2611.27467, Nov 2026) benchmarks a robot on a live OSWorld desktop. Never claim the benchmark idea as novel; claim memory, skills and safety on top. [src: research/papers.md · 2026-12-14] [check: research/papers.md contains "ROSWorld"]
- APIs: `ComputerUseEnv.reset/step([dx,dy,dz,finger])/metrics()`; harness `Agent(env).reset(instruction, seed)/act(obs)` loaded as `<module>:<Class>`; Gymnasium wrapper lacks the hard tier. [src: deskworld-audit.md §1.3–1.4, §2.1 · 2026-12-14]
- Tests: 89 passed on CPU (Python 3.13, unpinned latest deps) after installing Mesa EGL; without EGL one rendering test fails. [src: deskworld-audit.md §4 · 2026-12-14]
- No PULSE link, no safety layer, no per-step experience log, no held-out template split, no cross-episode memory task. Ground truth (`is_success`, `ui_state`, expert action) must stay host-only. [src: deskworld-audit.md §3, §5 · 2026-12-14]
- arxiv.org, export.arxiv.org and corl2026-memory.github.io are blocked from the shell; WebFetch, alphaXiv and Firecrawl reach them. The CoRL workshop list needs a JS-rendering scrape. [src: research session · 2026-12-14]

## Safety principle
- Memory, retrieved skills and model confidence never bypass runtime safety. MemSkills never executes robot actions, constructs safety decisions, acts as the human-approval callback, changes profiles or registers capabilities at runtime. [src: AGENTS.md rule 11 · 2026-12-14] [check: AGENTS.md contains "Embodied work never bypasses runtime safety"]

## PULSE facts (verified against PULSE main @ fea3045, 2026-12-12)
- Python package `par`, MIT licence. Loop: Observation → Agent → Skill → Safety → Action in `src/par/core/runtime.py`. [src: PULSE README, runtime.py · 2026-12-14]
- Extension points MemSkills uses: `Planner` (`propose`, `reset`, `record_result`), `DecisionEngine` (`decide`, System 1, default confidence threshold 0.8), `TelemetryLogger.log(event)`, `GoalVerifier`. [src: core/planner.py, core/decision.py, core/agent.py, telemetry/logger.py, evaluation/verifiers.py · 2026-12-14]
- Safety Kernel: admission (e-stop, profile allow-list) then policy; HIGH risk escalates when the profile requires approval; geometric checks apply to `move`; human approval denies by default. [src: safety/kernel.py, core/runtime.py · 2026-12-14]
- `DecisionEngine` has no reset or result hook, so stateful multi-step skills go in a `Planner` wrapper. [src: core/decision.py · 2026-12-14]
- Non-service tests: 210 passed, 1 skipped (local run, 2026-12-14). Runtime overhead ~21 µs per step (PULSE exp09 result file). [src: local pytest; experiments/results/exp09_runtime_latency_overhead.json · 2026-12-14]

## Paper verification flags
- EmbodiedSWE (P17): "hack rate" is not defined in the released code; HF lists Haoxiang You first, arXiv Zeyu Shen. [src: research/pure-research/embodiedswe-codebase.md · 2026-12-14]
- EmbodiedSWE's `transfer` condition (agent-written shared notes) is the free-form memory baseline for EXP-D08. [src: eval/prompts/rules/transfer_experience.md in EmbodiedSWE @ 67f44e8 · 2026-12-14]
- LYRA (P21): IEEE RA-L acceptance stated in the arXiv PDF header; IEEE Xplore document 11740144; volume, pages and DOI not yet confirmed. [src: research/papers.md · 2026-12-14]
- ASPIRE (P16): arXiv v2 lists 16 authors, the project page BibTeX 17 (adds Max Fu). [src: arXiv 2607.00272, project page · 2026-12-14]
