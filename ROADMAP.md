# Roadmap

Each phase ships as a minor version, has exit criteria, and feeds the research track. Dates are targets, not promises. Status: ✅ done · 🔨 in progress · ⏳ next · 💭 later.

## Phase 1: Foundation · v0.1 ✅ (2026-11-29)
**Goal:** a usable, portable kit and a written-down memory design.
- [x] 20 skills in `.agents/skills/`, with a `.claude/skills` symlink
- [x] Memory Model spec v0.1 + `recall` / `remember` / `consolidate`
- [x] Installer for 10 agents; per-agent docs with sources
- [x] Research scaffold: RQs, 15 verified papers, H1–H7, experiment protocol
- [x] CI: validation, link check, shellcheck, installer smoke test, secret scan

## Phase 2: Memory automation · v0.2 ⏳ (target Jan 2027)
**Goal:** memory maintains itself with minimal human effort.
- [~] Session-end capture: the Claude Code `SessionEnd` hook logs the session and `SessionStart` asks for `remember`; other agents follow `AGENTS.md`. Still to do: draft the episode automatically
- [x] Memory lint (`memory/lint.py`, stdlib Python): stale `verified:`, `[check: …]` facts, INDEX drift, due follow-ups. Port to the TypeScript CLI's `lint`
- [ ] `memskills` CLI **in TypeScript** (Node 22+, published to npm, runnable via `npx memskills`): `init`, `install`, `sync`, `doctor`, `index` (rebuild INDEX), `lint` (stale `verified:`, missing sources, oversize files)
- [ ] Weekly `consolidate` as a cloud scheduled task recipe that opens a PR
- [ ] Verified skill paths for DeepSeek Harness and Prime Agent; installer tested on macOS, Linux and Windows/WSL
- [ ] Dogfood: use MemSkills on at least 1 real product repo for 4 weeks and log the episodes
**Exit criteria:** 4 weeks of real use, 20+ episodes, at least 3 promotions merged, zero secrets leaked.

## Phase 3: Measure it · v0.3 💭 (target Mar 2027)
**Goal:** evidence, not vibes.
- [ ] Coding-memory task suite (~30 tasks) with memory-sensitive traps: recurring gotchas, conventions, past failed approaches
- [ ] Harness runner: same tasks × conditions (`none` / `flat` / `mmm`) × at least 3 agents
- [ ] Run EXP-001 (layered vs flat), EXP-002 (repeat mistakes), EXP-003 (size budget), EXP-005 (cross-agent transfer)
- [ ] Publish results in `research/experiments/` plus a short write-up
**Exit criteria:** H1, H2 and H5 marked supported, rejected or revised, with data.

## Phase 4: Memory everywhere · v0.4 💭
**Goal:** any MCP-capable agent can query memory, not just read files.
- [ ] `memskills-mcp`: tools `memory_search`, `memory_read`, `memory_propose` (writes go through a PR or branch)
- [ ] Recall backends: grep → SQLite FTS5 → optional embeddings; EXP-004 decides the defaults
- [ ] Conflict handling when agents write contradictory memories

## Phase 5: Self-improving · v0.5 💭
**Goal:** skills and rules get better automatically, safely.
- [ ] Eval-gated promotion: a proposed rule or skill must not regress the task suite
- [ ] Reflective optimisation of skill text against evals (see P11 GEPA, P10 ACE)
- [ ] EXP-007: gated vs ungated promotion over 4 weeks
- [ ] Defences against memory poisoning (prompt injection written into memory)

## Phase 6: Orchestration research · v0.6 💭
- [ ] EXP-006: model-team routing (plan high / delegate medium / advisor) vs a single model
- [ ] Cross-agent handoff: start in one harness, continue in another using memory alone

## Phase 7: Stable · v1.0 💭
- [ ] Memory Spec v1.0 (frozen format and versioning policy)
- [ ] Packages: Claude Code plugin, Codex plugin, `npx skills` / Hermes hub listing
- [ ] Technical report (arXiv-style) with results across at least 3 harnesses

---

## Embodied track · E0–E5 (proposed 2026-12-14)
**Goal:** MemSkills as a memory-driven experience and skill layer for robot-use agents, beside the [PULSE](https://github.com/Anurag9Dhiman/Pulse) runtime, with **DeskWorld** ([ComputerXRobot](https://github.com/Anurag9Dhiman/ComputerXRobot)) as the primary testbed ([ADR 0002](docs/adr/0002-deskworld-is-the-primary-testbed.md)). Memory and model confidence never bypass PULSE's runtime safety.
- [x] **E0 Research and design:** six reference papers verified and noted (P16–P21), related work P22–P29, [pure-research studies](research/pure-research/README.md), [DeskWorld plan](docs/embodied/deskworld.md), [architecture assessment](docs/embodied/architecture-assessment.md), [contracts](docs/embodied/contracts.md), ADRs [0001](docs/adr/0001-embodied-memskills-is-an-sdk-beside-pulse.md) and [0002](docs/adr/0002-deskworld-is-the-primary-testbed.md), H8–H15, ten-agent embodied team
- [ ] **E1 Experience capture on DeskWorld:** schemas + `ExperienceRecorder` at the DeskWorld env wrapper and for PULSE telemetry; pinned CXR commit; 13-task baselines re-run
- [ ] **E2 Skill library:** `SkillPlanner`, consolidation, the smallest end-to-end prototype; safety-invariance suite
- [ ] **E3 Routing and storage:** tiers R0–R4, novelty, fallbacks, cloud-backed experience store
- [ ] **E4 Skill discovery (sim only):** coding agents author and verify skills; promotion by PR
- [ ] **E5 Spatial memory and cross-embodiment**
Phases, milestones, metrics and experiments: [docs/embodied/roadmap.md](docs/embodied/roadmap.md). Runs in parallel with Phases 2–7; ADR 0001 is accepted (2026-12-14); E1 starts once this design is merged.

## Focus right now (owner checklist)
1. ✍️ Rewrite the **Why MemSkills** section of the README in your own words.
2. 🧪 Install MemSkills into **one real product repo** and use `recall` → work → `remember` daily for 2 weeks.
3. 📚 Send papers as you find them. Each one gets an ID, a note, and a link to a hypothesis.
4. 🔍 If you use DeepSeek Harness or Prime Agent, report the skills folder that actually loads.
5. ✅ ~~Decide the CLI language~~ → **TypeScript** (decided 2026-11-29).
6. 🤖 Review the embodied direction ([docs/embodied/](docs/embodied/README.md)). ✅ ~~Decide [ADR 0001](docs/adr/0001-embodied-memskills-is-an-sdk-beside-pulse.md)~~ → **SDK: JSON Schema contracts + a Python adapter for PULSE**, TypeScript CLI unchanged (decided 2026-12-14).
7. 📄 Confirm LYRA's IEEE RA-L volume and DOI (P21) once IEEE Xplore shows them.

## How this roadmap changes
Edited through PRs only; every change is noted in [CHANGELOG.md](CHANGELOG.md). Research results can and should reorder the phases.
