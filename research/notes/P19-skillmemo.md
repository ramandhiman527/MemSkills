---
id: P19
title: "SkillMemo: Expert-guided Skill Memory Framework for Compositional Embodied Manipulation"
authors: Wang, Zhang, Wu, et al.
year: 2026
link: https://arxiv.org/abs/2608.05970
track: EMB
read: 2026-12-14 (abstract v1; full text not read)
---

## In one sentence
Long demonstrations are split into latent skill primitives with a mixture-of-experts gate; the skills are stored as key-value pairs in a memory bank and retrieved at inference to guide a visuomotor policy.

## Key ideas (3–5 bullets, in your own words)
- Compositional failure of visuomotor policies is blamed on scarce trajectory data; reusable skills are the fix.
- Skills are **latent** (inside the model), not programs: keys for retrieval, values that condition the policy.
- Retrieved skills are combined with the current gating distribution to choose actions.
- Works on top of Diffusion Policy and VLA backbones.

## Evidence (what they measured, and how convincing it is)
- The abstract reports improvements on both backbones, state-of-the-art results including beating π0.5, and generalisation to unseen task configurations in simulation and real-world tests. No numbers were read.

## What MemSkills should take from it
- Design change: the skill schema must allow an **implementation kind** of `policy` (a learned model plus its checkpoint and embedding key), not only `program` or `composite`.
- Design change: retrieval keys should describe *when* a skill applies (task, objects, scene, embodiment), which is how compositional reuse happens.
- Hypothesis or experiment: H10 (composing retrieved skills beats generating from scratch on held-out task compositions).

## What we reject or doubt, and why
- MemSkills cannot inspect or verify a latent skill's internals. A `policy` skill is treated as opaque: it is governed action by action by PULSE (as PULSE already does for VLAs through `VLASafetyFilter`).

## Follow-up papers
- P28 OpenVLA.
