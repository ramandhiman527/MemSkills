# Papers

The bibliography for MemSkills. Every arXiv ID here was checked against arXiv before it was added: P01–P15 **verified 2026-11-29**, P16–P30 **verified 2026-12-14**. BibTeX for the embodied papers: [references.bib](references.bib).

**Tracks:** `MEM` memory architecture · `ORC` multi-agent orchestration · `SELF` self-improving loops · `EVAL` evaluation · `EMB` embodied skills and robot memory · `SAFE` physical AI safety
**Status:** `queued` → `reading` → `noted` (has a note in [notes/](notes/)) → `applied` (shaped a MemSkills design or experiment)

## Seed list

| # | Paper | Year | Track | Why it matters for MemSkills | Status |
|---|---|---|---|---|---|
| P01 | [Cognitive Architectures for Language Agents (CoALA)](https://arxiv.org/abs/2309.02427): Sumers, Yao, Narasimhan, Griffiths | 2023 | MEM | Source of the working / episodic / semantic / procedural split that the 5-layer model uses | applied |
| P02 | [MemGPT: Towards LLMs as Operating Systems](https://arxiv.org/abs/2310.08560): Packer, Wooders, Lin, et al. | 2023 | MEM | Tiered memory with paging in and out of context; the INDEX is a file-based analogue | applied |
| P03 | [Generative Agents: Interactive Simulacra of Human Behavior](https://arxiv.org/abs/2304.03442): Park, O'Brien, Cai, et al. | 2023 | MEM | Memory stream plus reflection, scored by recency, importance and relevance; basis for `/consolidate` | queued |
| P04 | [Reflexion: Language Agents with Verbal Reinforcement Learning](https://arxiv.org/abs/2303.11366): Shinn, Cassano, Berman, et al. | 2023 | SELF | Verbal self-reflection stored as memory; the "What failed and why" section of an episode | queued |
| P05 | [Voyager: An Open-Ended Embodied Agent with LLMs](https://arxiv.org/abs/2305.16291): Wang, Xie, Jiang, et al. | 2023 | SELF | An ever-growing skill library of verified code; the ancestor of `/skillify` and the promotion ladder | queued |
| P06 | [ExpeL: LLM Agents Are Experiential Learners](https://arxiv.org/abs/2308.10144): Zhao, Huang, Xu, et al. | 2023 | SELF | Extracts insights from past trajectories without weight updates; episodes → rules | queued |
| P07 | [Agent Workflow Memory](https://arxiv.org/abs/2409.07429): Wang, Mao, Fried, Neubig | 2024 | SELF | Induces reusable workflows from experience; closest prior work to automatic skill promotion | queued |
| P08 | [A-MEM: Agentic Memory for LLM Agents](https://arxiv.org/abs/2502.12110): Xu, Liang, Mei, et al. | 2025 | MEM | Zettelkasten-style linked notes that evolve; candidate structure for `memory/knowledge/` | queued |
| P09 | [Mem0: Building Production-Ready AI Agents with Scalable Long-Term Memory](https://arxiv.org/abs/2504.19413): Chhikara, Khant, Aryan, et al. | 2025 | MEM | Extract / update / delete memory operations; baseline for a Phase 4 retrieval backend | queued |
| P10 | [Agentic Context Engineering (ACE): Evolving Contexts for Self-Improving LMs](https://arxiv.org/abs/2510.04618): Zhang, Hu, Upasani, et al. | 2025 | SELF | Treats context as an evolving playbook with incremental updates; directly relevant to AGENTS.md growth and collapse | queued |
| P11 | [GEPA: Reflective Prompt Evolution Can Outperform Reinforcement Learning](https://arxiv.org/abs/2507.19457): Agrawal, Tan, Soylu, et al. | 2025 | SELF | Reflective, evaluation-driven optimisation of prompts; candidate method for optimising skills against evals | queued |
| P12 | [Recursive Language Models](https://arxiv.org/abs/2512.24601): Zhang, Kraska, Khattab | 2025 | ORC | Models that decompose and recursively call themselves over large contexts; relevant to subagent fan-out | queued |
| P13 | [Lost in the Middle: How Language Models Use Long Contexts](https://arxiv.org/abs/2307.03172): Liu, Lin, Hewitt, et al. | 2023 | EVAL | Why "load everything" degrades; motivates the INDEX and progressive disclosure | applied |
| P14 | [LongMemEval: Benchmarking Chat Assistants on Long-Term Interactive Memory](https://arxiv.org/abs/2410.10813): Wu, Wang, Yu, et al. | 2024 | EVAL | Memory-ability taxonomy (extraction, temporal reasoning, updates, abstention) to adapt for coding agents | queued |
| P15 | [SWE-agent: Agent-Computer Interfaces Enable Automated Software Engineering](https://arxiv.org/abs/2405.15793): Yang, Jimenez, Wettig, et al. | 2024 | EVAL | Interface design matters as much as the model; also a source of coding task suites | queued |

## Embodied track (added 2026-12-14)

The six reference papers behind the [embodied architecture assessment](../docs/embodied/architecture-assessment.md). Each has a reading note in [notes/](notes/). Notes are written from the abstract, the publisher page and the project page; **full-text numbers that we did not see are not quoted**.

| # | Paper | Year | Track | Why it matters for MemSkills | Status |
|---|---|---|---|---|---|
| P16 | [ASPIRE: Agentic /Skills Discovery for Robotics](https://arxiv.org/abs/2607.00272): Lu, Wu, Kou, et al. (NVIDIA, UMich, UIUC, UC Berkeley, CMU) · [project](https://research.nvidia.com/labs/gear/aspire/) · [code](https://github.com/NVlabs/ASPIRE) | 2026 | EMB | Continual skill discovery with closed-loop execution traces, debugging, a validated skill library and evolutionary search; skills reused across tasks and from sim to a real robot | noted |
| P17 | [EmbodiedSWE: Coding Agents for Long-Horizon Dexterous Robotics](https://arxiv.org/abs/2609.27308): Shen, You, Liu, et al. · [project](https://embodiedswe.github.io/) · [code](https://github.com/EmbodiedSWE/EmbodiedSWE) | 2026 | EVAL | Agent-native benchmark with hidden rubrics and a measured hack rate; one verified solution becomes many diverse VLA training trajectories | noted |
| P18 | [RoboMemory: A Brain-inspired Multi-memory Agentic Framework for Interactive Environmental Learning in Physical Embodied Systems](https://arxiv.org/abs/2508.01415): Lei, Cai, Yang, et al. | 2025 | MEM | Spatial, temporal, episodic and semantic memory in parallel, a dynamic spatial knowledge graph, and a closed-loop planner with a critic | noted |
| P19 | [SkillMemo: Expert-guided Skill Memory Framework for Compositional Embodied Manipulation](https://arxiv.org/abs/2608.05970): Wang, Zhang, Wu, et al. | 2026 | EMB | Skills as retrievable key-value memory entries that guide a policy, for compositional and out-of-distribution generalisation | noted |
| P20 | [Real-Time Out-of-Distribution Failure Prevention via Multi-Modal Reasoning (FORTRESS)](https://proceedings.mlr.press/v305/ganai25a.html): Ganai, Sinha, Agia, Morton, Di Lillo, Pavone · CoRL 2025, PMLR 305:283–308 · [arXiv:2505.10547](https://arxiv.org/abs/2505.10547) · [project](https://milanganai.github.io/fortress) | 2025 | SAFE | Slow reasoning ahead of time, fast fallback planning at runtime when a monitor fires; a template for OOD escalation that never waits on a slow model | noted |
| P21 | [Robotic Ultra-Long-Horizon Manipulation Skills via Human-Guided Lifelong Code Generation (LYRA)](https://arxiv.org/abs/2509.18597): Meng, Sun, Fest, Yao, Li, Bing, Knoll · IEEE RA-L ([IEEE Xplore 11740144](https://ieeexplore.ieee.org/document/11740144/)) · [project](https://ghiara.github.io/LYRA/) · [code](https://github.com/Ghiara/LYRA) | 2025 / 2026 | EMB | Human-guided skill acquisition, lifelong extension without forgetting, and retrieval of skills from external memory; its memory ablation is direct evidence for a skill store | noted |

**Verification flags**
- P16: the arXiv v2 author list (16 names) and the project page's BibTeX (17 names, adds Max Fu) differ. We cite "Lu, Wu, Kou, et al." until the published version settles it.
- P20: PMLR's abstract links an anonymised site (`submfort.github.io/fortress`); the authors' page is `milanganai.github.io/fortress`. Both point to the same paper.
- P21: the arXiv PDF header says "IEEE Robotics and Automation Letters, preprint version, accepted September 2026" and IEEE Xplore lists the title as document 11740144. We could not read the Xplore page itself, so **volume, issue, pages and DOI are unconfirmed**. The arXiv v1/v2 title differs from the BibTeX title in the code repo ("Growing with Your Embodied Agent: …"). Update this row once the DOI is visible.

## Embodied related work (verified 2026-12-14)

Prior work the assessment compares against. Not yet noted.

| # | Paper | Year | Track | Why it matters for MemSkills | Status |
|---|---|---|---|---|---|
| P22 | [Code as Policies: Language Model Programs for Embodied Control](https://arxiv.org/abs/2209.07753): Liang, Huang, Xia, et al. | 2022 | EMB | The code-as-policy paradigm that ASPIRE, LYRA and EmbodiedSWE build on; skills as programs over perception and control APIs | queued |
| P23 | [Robots That Ask For Help: Uncertainty Alignment for Large Language Model Planners (KnowNo)](https://arxiv.org/abs/2307.01928): Ren, Dixit, Bodrova, et al. | 2023 | SAFE | Calibrated uncertainty (conformal prediction) to decide when to ask a human; a principled escalation trigger for the router | queued |
| P24 | [Safety Guardrails for LLM-Enabled Robots (RoboGuard)](https://arxiv.org/abs/2503.07885): Ravichandran, Robey, Kumar, et al. | 2025 | SAFE | A guardrail PULSE already re-implements as a baseline (exp28); shows why safety must not trust the planner's world model | queued |
| P25 | [AgentSpec: Customizable Runtime Enforcement for Safe and Reliable LLM Agents](https://arxiv.org/abs/2503.18666): Wang, Poskitt, Sun | 2025 | SAFE | Rule-based runtime enforcement; the second PULSE baseline (exp28) | queued |
| P26 | [ReMEmbR: Building and Reasoning Over Long-Horizon Spatio-Temporal Memory for Robot Navigation](https://arxiv.org/abs/2409.13682): Anwar, Welsh, Biswas, et al. | 2024 | MEM | A concrete spatio-temporal memory design (captioned observations indexed by time and position) for the spatial layer | queued |
| P27 | [SafeAgentBench: A Benchmark for Safe Task Planning of Embodied LLM Agents](https://arxiv.org/abs/2412.13178): Yin, Pang, Ding, et al. | 2024 | EVAL | Safety benchmark PULSE already maps (exp29); the semantic-hazard part is what the router's risk check must cover | queued |
| P28 | [OpenVLA: An Open-Source Vision-Language-Action Model](https://arxiv.org/abs/2406.09246): Kim, Pertsch, Karamcheti, et al. | 2024 | EMB | An open VLA backbone; skills must be able to call a learned policy as well as a program | queued |
| P29 | [MemoHarness: Agent Harnesses That Learn from Experience](https://arxiv.org/abs/2607.14159): Huang, Wang, Bao, et al. | 2026 | SELF | A two-level experience bank (diagnosed per-case runs beside distilled patterns) drives per-case adaptation of an agent's control layer. Evidence for diagnose-before-store and for keeping raw episodes beside distilled knowledge; safety settings must stay outside any self-editing search space | noted |
| P30 | [ROSWorld: When Digital Task Competence Meets Physical Execution](https://arxiv.org/abs/2611.27467): Ma, Liu, Zhang, et al. | 2026 | EVAL | Prior art for robot computer use: a simulated robot workstation operates a live OSWorld desktop with a keyboard and mouse (probe or dexterous hands), 40 tasks in 10 applications, five frontier models. Bounds DeskWorld's novelty: MemSkills claims memory, skills and safety on top, not the benchmark idea. Abstract read only | queued |

## Codebases, datasets and resources (added 2026-12-14)
Studied in [pure-research/](pure-research/README.md). Commits are the ones we read.

| Resource | What it is | Study |
|---|---|---|
| [ComputerXRobot / DeskWorld](https://github.com/Anurag9Dhiman/ComputerXRobot) @ `072aa58` | ComputerXRobot-Bench: MuJoCo arm operating a keyboard and mouse against a simulated desktop. **MemSkills' primary testbed** ([ADR 0002](../docs/adr/0002-deskworld-is-the-primary-testbed.md)) | [deskworld-audit.md](pure-research/deskworld-audit.md) |
| [NVlabs/ASPIRE](https://github.com/NVlabs/ASPIRE) @ `fa00f0e` (+ `v0.1` @ `317a72e`) | Code for P16 | [aspire-codebase.md](pure-research/aspire-codebase.md) |
| [EmbodiedSWE/EmbodiedSWE](https://github.com/EmbodiedSWE/EmbodiedSWE) @ `67f44e8` · [HF paper page](https://huggingface.co/papers/2609.27308) | Code and community page for P17 | [embodiedswe-codebase.md](pure-research/embodiedswe-codebase.md) |
| [CoRL 2026 workshop: Memory for Robot Foundation Models](https://corl2026-memory.github.io/papers.html) | 35 non-archival accepted papers | [corl2026-memory-workshop.md](pure-research/corl2026-memory-workshop.md) |
| [Awesome-Robotic-Benchmarks](https://github.com/HaoranZhangumich/Awesome-Robotic-Benchmarks) @ `8cf6e95` | Curated list, 361 entries over 13 domains | [benchmark-landscape.md](pure-research/benchmark-landscape.md) |

**Further verification flags (2026-12-14)**
- P17: the Hugging Face page lists Haoxiang You first; the arXiv abstract page lists Zeyu Shen first. We follow arXiv.
- P29: the code link (`github.com/HowieHwong/MemoHarness`) is stated in the PDF but was not opened; affiliations are unverified.
- CoRL 2026 workshop papers: none listed with arXiv IDs; numbers come from the workshop page's abstracts only.

## Systems to study (not papers)
| System | Why |
|---|---|
| Hermes Agent (Nous Research) | Ships a built-in learning loop: MEMORY.md/USER.md, SQLite FTS5 session search, agent-written skills |
| Prime Agent (Prime Intellect) | "Continual harness" that rewrites its own prompts, skills, memory and subagents mid-run |
| Claude Code subagent memory | Per-agent `memory: project` directories, an existing example of role-scoped memory |
| Agent Skills standard (agentskills.io) | The portability layer MemSkills builds on |
| [PULSE](https://github.com/Anurag9Dhiman/Pulse) (Physical Agent Runtime, package `par`) | The runtime MemSkills integrates with: Observation → Agent → Skill → Safety → Action, with a Safety Kernel that MemSkills must never bypass. Audit: [docs/embodied/architecture-assessment.md](../docs/embodied/architecture-assessment.md#2-audit-memskills-and-pulse) |

## Adding a paper
1. Add a row with the next `P##` ID, a verified link, the track, and **one line on why it matters for MemSkills**.
2. When you read it, copy [notes/_template.md](notes/_template.md) to `notes/P##-<slug>.md` and set the status to `noted`.
3. When it changes a design or experiment, link the PR and set the status to `applied`.

Or paste the link to an agent and run `/add-paper <link>`.
