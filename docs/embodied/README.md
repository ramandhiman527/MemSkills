# Embodied MemSkills

**Proposed direction (2026-12-14):** MemSkills becomes a portable, memory-driven intelligence and orchestration layer for robot-use agents, running beside the [PULSE](https://github.com/Anurag9Dhiman/Pulse) physical-agent runtime. A robot gets a task; MemSkills retrieves or develops a capability; PULSE executes it safely; the verified experience is stored, consolidated and reused across tasks and robots.

**Primary testbed: DeskWorld** ([ComputerXRobot](https://github.com/Anurag9Dhiman/ComputerXRobot)), a robot arm using a computer through a physical keyboard and mouse, scored on the desktop's state. Experiments and core logic are designed against it ([deskworld.md](deskworld.md), [ADR 0002](../adr/0002-deskworld-is-the-primary-testbed.md)).

**Safety principle:** memory, retrieved skills and model confidence never bypass runtime safety. Every physical action goes through PULSE's Safety Kernel and escalation path.

| Read | For |
|---|---|
| [deskworld.md](deskworld.md) | The testbed: why DeskWorld, its gaps, how MemSkills attaches, core logic mapped to it, safety definitions, experiments EXP-D01–D08 |
| [architecture-assessment.md](architecture-assessment.md) | Audit of MemSkills and PULSE, research comparison (demonstrated vs proposed), architecture, routing policy, safety boundaries, smallest prototype |
| [contracts.md](contracts.md) | `SkillSpec`, `Experience` record, memory layout, MemSkills ↔ PULSE integration contract |
| [roadmap.md](roadmap.md) | Phases E0–E5, metrics, experiments EXP-E01–E06, benchmarks |
| [../adr/0001-embodied-memskills-is-an-sdk-beside-pulse.md](../adr/0001-embodied-memskills-is-an-sdk-beside-pulse.md) | Why an SDK, not a framework or harness (accepted) |
| [../adr/0002-deskworld-is-the-primary-testbed.md](../adr/0002-deskworld-is-the-primary-testbed.md) | Why DeskWorld is the primary testbed (accepted) |
| [../../research/pure-research/](../../research/pure-research/README.md) | Codebase studies (ASPIRE, EmbodiedSWE), DeskWorld audit, CoRL 2026 memory workshop, benchmark landscape |
| [../agent-team.md](../agent-team.md#embodied-team) | The ten embodied subagents and when to use each |
| [../../research/papers.md](../../research/papers.md#embodied-track-added-2026-12-14) | The six reference papers (P16–P21) and related work (P22–P29) |

**Status:** design only. No embodied code exists yet. ADRs 0001 and 0002 are accepted; Phase E1 starts once this design is merged.
