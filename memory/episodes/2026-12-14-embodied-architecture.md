---
type: episode
topic: embodied-architecture
summary: Researched six embodied papers, audited MemSkills and PULSE, and proposed the embodied architecture, contracts and roadmap (design only)
verified: 2026-12-14
sources: [docs/embodied/, docs/adr/0001-embodied-memskills-is-an-sdk-beside-pulse.md, research/papers.md, research/references.bib]
agent: Claude Code (Opus 5.5)
env: none
---
## Goal
Owner asked for a research-driven architecture assessment to evolve MemSkills into a memory-driven orchestration layer for embodied AI, aligned with PULSE, and to add six reference papers to the repo.

## Outcome
Design-only PR into `develop`: `docs/embodied/` (assessment, contracts, roadmap), ADR 0001, P16–P28 with notes for P16–P21, `research/references.bib`, RQ4, H8–H13, README/ROADMAP/AGENTS.md/CHANGELOG updates. No PULSE file changed.

## What worked
- Reading PULSE's code, not just its README: `DecisionEngine` and `Planner` hooks are ready-made integration points, so no PULSE change is needed for the first prototype.
- Running PULSE's tests locally (210 passed) to ground the audit.
- Verifying every arXiv ID with WebFetch; searching IEEE Xplore and the arXiv PDF header for LYRA's venue.

## What failed and why
- IEEE Xplore pages return empty to WebFetch, so LYRA's volume and DOI stay unconfirmed.
- An early latency hypothesis (≤5% of step time) was meaningless against PULSE's ~21 µs mock-robot step; changed to an absolute ≤1 ms p95 budget.

## Lessons
- For embodied work, split runtime (fast, governed by PULSE) from learning (offline, reviewed). Most design questions resolve once that split is explicit.
- Quote only numbers seen in the source; mark full-text-only details as unread.

## Follow-ups
- Owner decision on ADR 0001 (Python adapter vs the TypeScript-only plan).
- Confirm LYRA's IEEE DOI.
- Phase E1: schemas and `ExperienceRecorder`.
