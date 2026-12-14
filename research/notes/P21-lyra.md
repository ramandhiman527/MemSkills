---
id: P21
title: "Robotic Ultra-Long-Horizon Manipulation Skills via Human-Guided Lifelong Code Generation (LYRA)"
authors: Meng, Sun, Fest, Yao, Li, Bing, Knoll
year: 2025 (arXiv) / 2026 (IEEE RA-L)
link: https://arxiv.org/abs/2509.18597
track: EMB
read: 2026-12-14 (abstract v2, project page; full text not read)
---

## In one sentence
A human-in-the-loop framework where a user guides an LLM to generate, refine and extend manipulation skills as code, stores them in external memory without forgetting, and retrieves them to compose ultra-long-horizon plans.

## Key ideas (3–5 bullets, in your own words)
- **Three phases:** skill acquisition (the user accepts or rejects generated functions), lifelong extension (a curriculum of harder variations, composed hierarchically), and retrieval-based planning (semantic retrieval plus optional user hints).
- **External memory prevents forgetting:** refined skills and successful examples are stored, not overwritten.
- **Humans are a cheap source of correction**, and the framework measures correction efficiency.

## Evidence (what they measured, and how convincing it is)
- Project page, customised Ravens benchmark: full LYRA 0.93 average success; open-loop Code as Policies 0.45; LLM-only feedback 0.77; **without the external memory 0.66**.
- Abstract: up to 27% above baselines, 42% better correction efficiency, and a "build a house" task over about 20 primitives with a 12-skill hierarchy.
- Caveat: the strongest numbers are on a customised benchmark built by the authors.

## What MemSkills should take from it
- Design change: the **human is a first-class source of skill validation** (an `approved_by` field and a review step), matching MemSkills' existing "agents propose, humans approve" promotion ladder.
- Design change: skills compose hierarchically; the schema needs `composes:` references to other skills.
- Hypothesis or experiment: the memory ablation (0.93 vs 0.66) is the effect H9 and H10 try to reproduce on PULSE tasks.

## What we reject or doubt, and why
- Human-in-the-loop at acquisition time is a development-time workflow. At runtime, a human's role is authorisation through PULSE's escalation path, not teaching.

## Follow-up papers
- P22 Code as Policies; P05 Voyager.
