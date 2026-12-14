# ADR 0001: Embodied MemSkills is an SDK beside PULSE, not a framework or harness

- **Status:** proposed (needs the owner's decision)
- **Date:** 2026-12-14
- **Context docs:** [docs/embodied/architecture-assessment.md](../embodied/architecture-assessment.md), [docs/embodied/contracts.md](../embodied/contracts.md)

## Context
MemSkills is extending from coding agents to robots. [PULSE](https://github.com/Anurag9Dhiman/Pulse) already provides the physical-agent runtime: the control loop, a planner-independent Safety Kernel, a perception contract, robot adapters and VLA governance. It is Python (package `par`). MemSkills must add memory, skills, routing and experience without redesigning PULSE's working parts and without ever bypassing its safety.

The owner decided on 2026-11-29 that the `memskills` CLI and `memskills-mcp` server are TypeScript. That decision was made for the coding-agent side.

## Options
1. **Library**: a set of functions. Too little; interoperability needs stable schemas and adapters.
2. **SDK**: language-neutral schemas, a thin reference library, adapters per runtime, and tools (lint, consolidate, promote). The host runtime keeps control of the loop.
3. **Framework**: MemSkills owns the control flow and calls PULSE. Competes with PULSE's runtime and puts MemSkills on the safety-critical path.
4. **Standalone harness**: MemSkills runs robots itself. Duplicates PULSE and every coding harness.

## Decision (proposed)
Option 2, an SDK:
- **JSON Schema** files (`schemas/embodied/`) are the source of truth for `SkillSpec` and `Experience`, so the TypeScript CLI and a Python adapter validate the same data.
- A **Python adapter package** (`memskills-pulse`) implements PULSE's existing extension points: `Planner`, `DecisionEngine`, `TelemetryLogger`. It runs in-process with PULSE.
- The **TypeScript CLI decision stands** for the coding-agent side and for offline tools (lint, consolidate, promote) where that is practical.
- Curated memory (skills, facts, rules) stays repo-native and reviewed in git; raw experience goes to an experience store.

## Consequences
- PULSE stays the only component that executes or approves physical actions.
- Two languages in one project. Mitigated by schema-first design and keeping the Python adapter thin.
- A PULSE interface change breaks the adapter's tests, not PULSE; the adapter pins tested PULSE versions.

## What would change this decision
- PULSE gains a non-Python embedding API (then the adapter could be TypeScript).
- A second runtime becomes the primary target and needs a different integration style.
