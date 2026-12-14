---
id: P17
title: "EmbodiedSWE: Coding Agents for Long-Horizon Dexterous Robotics"
authors: Shen, You, Liu, et al.
year: 2026
link: https://arxiv.org/abs/2609.27308
track: EVAL
read: 2026-12-14 (abstract v2, project page; full text not read)
---

## In one sentence
An agent-native simulation benchmark where coding agents solve long-horizon dexterous tasks, plus a generator that turns one verified solution into many diverse demonstrations for training a VLA.

## Key ideas (3–5 bullets, in your own words)
- **Agent-native benchmark (EmbodiedSWE-Bench):** built on Isaac Sim and Newton; agents get generic inspection tools and controllers (such as IK) but no task-specific primitives; tasks are in natural language and graded offline by hidden rubrics.
- **Scale reported on the project page:** 6 task suites, 28 tasks, 17 embodiments, 5 controllers, horizons up to about 30 minutes.
- **Hack rate is measured.** Agents sometimes satisfy the grader without solving the task, and the benchmark reports how often.
- **EmbodiedSWE-Gen:** one verified agent solution is varied into many demonstrations; more generated data improves a VLA, and agent-driven variation improves generalisation.

## Evidence (what they measured, and how convincing it is)
- Project page (4-hour budget, one RTX 4090 per run): success rates from 11% to 82% across six model/harness pairs, with hack rates from 0% to 43%.
- SmolVLA trained on generated data: mean success 14% at 10 demonstrations per task, 66% at 400 (project page).
- A VLA trained only on generated demonstrations completes one long-horizon real-robot task (abstract). One task is a demonstration, not a statistic.

## What MemSkills should take from it
- Design change: **verification must be independent of the agent that produced the solution** (hidden rubric, separate verifier). The hack rates are the reason.
- Design change: an experience is valuable training data only once verified; the experience format must carry the verifier's verdict and evidence, not the agent's own claim.
- Hypothesis or experiment: use EmbodiedSWE-Bench as the *development-time* benchmark for coding agents that author robot skills (Phase E4 in the roadmap).

## What we reject or doubt, and why
- The benchmark measures coding agents writing robot programs in simulation. It does not measure runtime safety, so it complements PULSE's experiments and does not replace them.

## Follow-up papers
- P16 ASPIRE; P22 Code as Policies; P28 OpenVLA.
