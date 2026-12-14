---
id: P20
title: "Real-Time Out-of-Distribution Failure Prevention via Multi-Modal Reasoning (FORTRESS)"
authors: Ganai, Sinha, Agia, Morton, Di Lillo, Pavone
year: 2025
link: https://proceedings.mlr.press/v305/ganai25a.html
track: SAFE
read: 2026-12-14 (PMLR abstract, project page; full text not read)
---

## In one sentence
Slow multi-modal reasoning runs at low frequency to anticipate goals and failure modes; when a runtime monitor fires, a fast planner steers to a fallback goal while avoiding semantically unsafe regions.

## Key ideas (3–5 bullets, in your own words)
- **Split by speed:** slow models think ahead in nominal operation; nothing safety-critical waits on them at the moment of danger.
- **Fallback goals and unsafe regions are precomputed**, then used by a fast planner when the monitor triggers.
- Aims to remove hard-coded fallbacks and routine human safety interventions.

## Evidence (what they measured, and how convincing it is)
- CoRL 2025 (oral, per the project page), PMLR 305:283–308.
- Reported: better safety-classification accuracy than prompting slow reasoning models on the fly (synthetic benchmarks and real ANYmal data), and better safety and planning success in simulation and on quadrotor hardware for urban navigation. No numbers were read.
- Caveat: navigation domains (quadrotor, legged robot data); transfer to manipulation is not shown.

## What MemSkills should take from it
- Design change: the router's **escalation path must be fast**. Precompute, per skill and scene, fallback actions and known-unsafe regions as memory, so escalation picks a stored safe option instead of calling a large model mid-task.
- Design change: the OOD trigger comes from a monitor; MemSkills supplies novelty signals, PULSE stays the component that stops motion.
- Hypothesis or experiment: H12 (precomputed fallbacks cut time-to-safe-state versus on-demand model reasoning).

## What we reject or doubt, and why
- FORTRESS removes human intervention in its setting. MemSkills keeps explicit human authorisation for unfamiliar real-robot tasks; a fallback may make the robot safe, but it does not authorise continuing a novel task.

## Follow-up papers
- P23 KnowNo; P24 RoboGuard.
