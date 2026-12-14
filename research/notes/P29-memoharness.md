---
id: P29
title: "MemoHarness: Agent Harnesses That Learn from Experience"
authors: Yue Huang, Wenjie Wang, Han Bao, Yuchen Ma, Xiaonan Luo, Yi Nian, Haomin Zhuang, Zheyuan Liu, Yue Zhao, Xiangliang Zhang
year: 2026
link: https://arxiv.org/abs/2607.14159
track: SELF
read: 2026-12-14 (arXiv abstract page v1; PDF read for selected numbers; full text not read end to end)
---

**Metadata (verified 2026-12-14 on the arXiv abstract page):** arXiv:2607.14159v1, submitted 2026-07-14, only version; subjects cs.AI, cs.CL; no venue or comments field. Code link stated in the PDF: <https://github.com/HowieHwong/MemoHarness> (**unverified**: this session could not open the repository, so we have not checked what it releases). Affiliations (Notre Dame, LMU Munich, USC) come from an alphaXiv AI-generated summary, not from the PDF; treat as **unverified**.

## In one sentence
An LLM agent's control layer (the "harness") is split into six editable dimensions, searched at training time using a two-level bank of diagnosed past runs, and then specialised per test case from retrieved experience, with no test-time labels, feedback or extra search.

## Key ideas (3–5 bullets, in your own words)
- **The harness, not the model, is the object being learned.** Six dimensions: D1 context assembly, D2 tool interaction, D3 generation control, D4 orchestration, D5 memory management, D6 output processing.
- **Two-level experience bank.** Per-case entries (input, harness config and its diff, trajectory, reward, and a diagnosis naming the primary failing dimension) plus periodically distilled global patterns ("this failure cluster → this harness edit").
- **Start minimal, add only what earns its place.** Search begins with everything off (no demos, tools, cross-call memory or validators); selection is correctness first, token cost only as a tie-break.
- **Test-time case adaptation.** For a new input, retrieve top-K similar successes, top-K similar failures and relevant global patterns (cosine similarity over instructions), and adapt the global harness into a case-specific one. The bank is frozen at test time.
- **Diagnosis is mapped to dimensions from observable evidence** (verifier outcomes, exceptions, command failures), which is what makes failures reusable as knowledge rather than scalar scores.

## Evidence (what they measured, and how convincing it is)
Demonstrated, as stated in the paper (search base model GPT-5.3-Codex; T = 10 search iterations; split seed 42):
- **Terminal-Bench:** MemoHarness 0.806 mean task success vs Codex 0.722 (the strongest fixed-harness baseline, +0.084); +0.250 to +0.445 over Terminus, Claude Code and OpenCode (we did not see their individual scores). Evaluation is an 18-task held-out split of an 89-task suite (80/20).
- **Search gains (initial → final harness):** Terminal-Bench 0.722 → 0.806; LiveCodeBench 0.900 → 0.967; FinanceAgent 0.600 → 0.767. We did not see case counts for LiveCodeBench or FinanceAgent.
- **Transfer across base models:** applying the learned harness to held-out base models raises average success by +0.098 (the per-model range in the AI summary, +0.038 on GPT-4.1 to +0.233 on GLM-5, was **not** checked against the PDF).
- **Cost:** $6.89 total with 14.18M input tokens, 13.32M of them cached. The cost advantage over Codex and Claude Code depends on that caching assumption.

How convincing: weak to moderate. The authors state that the paper "reports point estimates rather than confidence intervals or significance tests"; the number of repeated runs is not given in what we read. The Terminal-Bench held-out set is 18 tasks, so one task ≈ 0.056 of success rate: the +0.084 headline is about 1.5 tasks. All domains are text or code; nothing is embodied.

## What MemSkills should take from it
- Design change: **diagnose before you store.** Every DeskWorld episode written to episodic memory should carry a structured diagnosis that names the failing layer (e.g. perception/grounding, sub-goal planning, device control, timing/dynamics, recovery) in the same way MemoHarness names D1–D6. This maps onto our existing "write episodic memory only after a verifier verdict" rule (P18 note).
- Design change: **two-level memory = episodes + distilled patterns.** This is the same shape as `memory/episodes/` → `memory/knowledge/` via `consolidate`; MemoHarness is evidence that the distillation step is where reuse comes from.
- Design change: **retrieve successes and failures separately** (top-K of each) when adapting a skill or plan for a new DeskWorld episode.
- Hypothesis or experiment (proposed, not run): on DeskWorld's `state` track, a frozen planner that adapts per-episode skill parameters (e.g. the double-click timing, the typing cadence, the mouse servo gain) from retrieved diagnosed episodes beats the same planner with a fixed configuration on `hard_test_ood`, measured as Bench Score with DeskWorld's stratified-bootstrap CI. The falsifier: no gain beyond the CI, or a gain that vanishes when retrieval returns random episodes.
- Hypothesis or experiment (proposed): "harness dimensions" for a robot agent are mostly the **non-safety** knobs (context, retrieval, orchestration, memory, output parsing). Report which edits the search proposes; any proposed edit that touches a safety-relevant setting is out of scope and must be rejected (see below).

## What we reject or doubt, and why
- **Self-editing the control layer on a robot.** In MemSkills, adaptation may only make the system more conservative. A searched harness that disables a validator (D6) or a verifier, or changes timeouts and retries in a way that adds actuation, is not acceptable for embodied use. PULSE's Safety Kernel and safety profiles are never part of the searchable space (AGENTS.md rule 11).
- **Statistical strength.** Point estimates on an 18-task held-out set; no CIs. Do not quote the headline as an established effect.
- **Train-time labels.** Phase A needs labelled search cases and a reward; on DeskWorld that is available (success is checked from the desktop state), on real robots it usually is not.
- **Cost claim** rests on prompt caching of retrieved context, which a robot control loop with fresh observations may not get.
- **Code release:** stated, not inspected; reproducibility unknown.

## Follow-up papers
- Meta-Harness (cited by the paper as prior work treating harness code as a search object; not looked up or verified here).
- P16 ASPIRE and P17 EmbodiedSWE (skill discovery and code-as-policy) for how a robot-side "harness" differs from a shell-agent harness.
