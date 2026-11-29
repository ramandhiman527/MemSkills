# Papers

The bibliography for MemSkills. Every arXiv ID here was checked against arXiv before it was added: **verified 2026-11-29**.

**Tracks:** `MEM` memory architecture · `ORC` multi-agent orchestration · `SELF` self-improving loops · `EVAL` evaluation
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

## Systems to study (not papers)
| System | Why |
|---|---|
| Hermes Agent (Nous Research) | Ships a built-in learning loop: MEMORY.md/USER.md, SQLite FTS5 session search, agent-written skills |
| Prime Agent (Prime Intellect) | "Continual harness" that rewrites its own prompts, skills, memory and subagents mid-run |
| Claude Code subagent memory | Per-agent `memory: project` directories, an existing example of role-scoped memory |
| Agent Skills standard (agentskills.io) | The portability layer MemSkills builds on |

## Adding a paper
1. Add a row with the next `P##` ID, a verified link, the track, and **one line on why it matters for MemSkills**.
2. When you read it, copy [notes/_template.md](notes/_template.md) to `notes/P##-<slug>.md` and set the status to `noted`.
3. When it changes a design or experiment, link the PR and set the status to `applied`.

Or paste the link to an agent and run `/add-paper <link>`.
