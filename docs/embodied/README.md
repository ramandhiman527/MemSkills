# Embodied MemSkills

**Proposed direction (2026-12-14):** MemSkills becomes a portable, memory-driven intelligence and orchestration layer for robot-use agents, running beside the [PULSE](https://github.com/Anurag9Dhiman/Pulse) physical-agent runtime. A robot gets a task; MemSkills retrieves or develops a capability; PULSE executes it safely; the verified experience is stored, consolidated and reused across tasks and robots.

**Safety principle:** memory, retrieved skills and model confidence never bypass runtime safety. Every physical action goes through PULSE's Safety Kernel and escalation path.

| Read | For |
|---|---|
| [architecture-assessment.md](architecture-assessment.md) | Audit of MemSkills and PULSE, research comparison (demonstrated vs proposed), architecture, routing policy, safety boundaries, smallest prototype |
| [contracts.md](contracts.md) | `SkillSpec`, `Experience` record, memory layout, MemSkills ↔ PULSE integration contract |
| [roadmap.md](roadmap.md) | Phases E0–E5, metrics, experiments EXP-E01–E06, benchmarks |
| [../adr/0001-embodied-memskills-is-an-sdk-beside-pulse.md](../adr/0001-embodied-memskills-is-an-sdk-beside-pulse.md) | Why an SDK, not a framework or harness |
| [../../research/papers.md](../../research/papers.md#embodied-track-added-2026-12-14) | The six reference papers (P16–P21) and related work (P22–P28) |

**Status:** design only. No embodied code exists yet; Phase E1 starts after the owner accepts this direction.
