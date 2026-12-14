---
id: P18
title: "RoboMemory: A Brain-inspired Multi-memory Agentic Framework for Interactive Environmental Learning in Physical Embodied Systems"
authors: Lei, Cai, Yang, et al.
year: 2025
link: https://arxiv.org/abs/2508.01415
track: MEM
read: 2026-12-14 (abstract v7; full text not read)
---

## In one sentence
A robot agent that keeps spatial, temporal, episodic and semantic memory as parallel subsystems, updated through a dynamic spatial knowledge graph and used by a closed-loop planner with a critic.

## Key ideas (3–5 bullets, in your own words)
- Several memory types run **in parallel**, not as one store, each with its own update rule.
- **Spatial memory** is a dynamic knowledge graph of the scene, updated as the robot acts.
- A **critic** checks plans and outcomes in the loop, so memory is written from evaluated experience.
- Performance improves over repeated tasks in real-world trials (learning from interaction).

## Evidence (what they measured, and how convincing it is)
- EmbodiedBench with Qwen2.5-VL-72B-Ins: the abstract reports a 26.5% average success-rate gain over their baseline and says it surpasses Claude-3.5-Sonnet.
- Real-world: improvement over repeated tasks, reported qualitatively in the abstract.
- Caveat: one backbone in the headline result; the gain is relative to the authors' own baseline.

## What MemSkills should take from it
- Design change: add a **spatial memory** type keyed by map frame and robot, which Memory Model v0.2 lacks. Keep it separate from semantic facts.
- Design change: write episodic memory only after an outcome verdict (critic or verifier), never from the planner's own narration.
- Hypothesis or experiment: H11 (spatial memory reduces exploration steps on repeated tasks in the same scene).

## What we reject or doubt, and why
- A knowledge graph updated by a model is a poisoning risk if it ever feeds safety. In MemSkills, spatial memory is advisory to the planner; PULSE's Safety Kernel reasons only from the live observation, under its perception contract.

## Follow-up papers
- P26 ReMEmbR; P01 CoALA.
