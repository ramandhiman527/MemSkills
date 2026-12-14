# ADR 0002: DeskWorld is the primary testbed for embodied MemSkills

- **Status:** accepted by the owner, 2026-12-14 (the owner asked for "everything in MemSkills to do experiments and core logic around ComputerXRobot/DeskWorld")
- **Date:** 2026-12-14
- **Context docs:** [docs/embodied/deskworld.md](../embodied/deskworld.md), [research/pure-research/deskworld-audit.md](../../research/pure-research/deskworld-audit.md)

## Context
ADR 0001 made embodied MemSkills an SDK beside PULSE. It needs one benchmark where every core component (experience capture, skill library, routing and novelty, spatial memory, safety-invariance) can be built and measured. DeskWorld (ComputerXRobot-Bench, [Anurag9Dhiman/ComputerXRobot](https://github.com/Anurag9Dhiman/ComputerXRobot)) is being built for PULSE by the same team: a MuJoCo arm operating a physical keyboard and mouse against a simulated desktop, with desktop-state success checks, hidden-dynamics OOD splits and CPU-runnable tests (89 passing at commit `072aa58` in our run).

## Options
1. PULSE's own experiments only. Already measure runtime safety well, but have few long-horizon, skill-composable tasks.
2. Established manipulation benchmarks (LIBERO, RoboCasa, BEHAVIOR-1K). Broad, but GPU-heavy and not built for PULSE.
3. **DeskWorld first**, with PULSE experiments for safety and one established memory benchmark (RoboMME or MIKASA-Robo) as an external check.

## Decision
Option 3. DeskWorld is the primary testbed for embodied experiments and the target that core logic (skill primitives, novelty signals, experience fields) is designed against. Core logic stays benchmark-independent; DeskWorld-specific code lives in a DeskWorld adapter.

## Consequences
- MemSkills pins a CXR commit and MuJoCo version, and re-runs baselines on the 13-task set instead of citing 9-task tables.
- MemSkills defines extra splits (held-out templates, multi-episode memory) and hazard metrics as **MemSkills-defined**, and proposes them upstream rather than editing CXR.
- DeskWorld has no safety layer, so safety-invariance claims need the PULSE-in-the-loop configuration; that robot adapter lives outside MemSkills (AGENTS.md rule 11).
- Results are simulation only and labelled `env: sim`.
- Risk: over-fitting the design to one benchmark. Mitigated by the external memory benchmark and by keeping DeskWorld specifics in the adapter.
