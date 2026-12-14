---
id: P16
title: "ASPIRE: Agentic /Skills Discovery for Robotics"
authors: Lu, Wu, Kou, et al. (NVIDIA, UMich, UIUC, UC Berkeley, CMU)
year: 2026
link: https://arxiv.org/abs/2607.00272
track: EMB
read: 2026-12-14 (abstract v2, project page; full text not read)
---

## In one sentence
A coding agent continually writes, executes, debugs and refines robot control programs (code as policy), and keeps the validated fixes as a growing, reusable skill library.

## Key ideas (3–5 bullets, in your own words)
- **Closed-loop execution engine:** runs a program and records multimodal traces of perception, planning, grasping and control calls, so the agent can see *why* it failed and validate a repair by re-running.
- **Skill library of validated fixes:** a skill enters the library only after re-execution confirms it, and later tasks reuse it.
- **Evolutionary search:** many program variants and task sequences are explored in parallel, with iterative debugging.
- **Reuse across tasks and embodiments:** skills learned on LIBERO-90 are reported to raise success on LIBERO-Long as the library grows; skills discovered in simulation cut the tokens needed for a first working real-robot program.

## Evidence (what they measured, and how convincing it is)
- Benchmarks named on the project page: LIBERO-Pro (Object/Goal/Spatial, 160 tasks, 50 held-out seeds each), Robosuite (100 held-out seeds), BEHAVIOR-1K (25 held-out seeds). Baseline named: CaP-Agent0, plus VLA and coding-agent baselines.
- The authors report large gains over these baselines and that performance rises with stronger frontier models. The page gives no numbers in text, and we have not read the full paper, so **no success rates are quoted here**.
- Caveat: results depend on frontier-model capability and on a simulator for cheap, repeatable execution. The real-robot evidence is narrower (program-writing efficiency and one online case study).

## What MemSkills should take from it
- Design change: a skill has a lifecycle (`candidate → validated → deprecated`) and enters `validated` only with execution evidence. Store the execution trace with the skill as its evidence.
- Design change: skill *discovery* is an offline, simulation-side loop. It is not something a robot does live inside PULSE's control loop.
- Hypothesis or experiment: H9 (a validated skill library reduces planner calls without changing PULSE's unsafe-execution rate).

## What we reject or doubt, and why
- Evolutionary search is expensive. MemSkills should start with retrieval and verification of a small library and add search only where the metrics show it pays.
- "Validated in simulation" is not "validated on hardware". MemSkills keeps the `env:` tag from Memory Model v0.2 on every skill and experience.

## Follow-up papers
- P22 Code as Policies; P05 Voyager (skill library ancestor).
