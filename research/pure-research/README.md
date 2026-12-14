# Pure research

Deep studies of codebases, datasets, workshops and benchmark landscapes that shape MemSkills' embodied direction. Each study separates **[D] demonstrated** (with the source: a file, a paper section, a command we ran), **[I] inferred** and **[P] proposed for MemSkills**, and lists what could not be verified. Paper notes stay in [../notes/](../notes/); this folder is for work that goes beyond one paper.

| Study | What it covers | Headline finding |
|---|---|---|
| [deskworld-audit.md](deskworld-audit.md) | DeskWorld / ComputerXRobot-Bench @ `072aa58`: env and agent APIs, tasks, splits, harness, results, tests, seams, gaps | Strong testbed with exact desktop-state verification; published tables are 9-task while code has 13; no per-step experience log, no skill reuse, no safety layer, no held-out-template or cross-episode memory split |
| [aspire-codebase.md](aspire-codebase.md) | NVlabs/ASPIRE `main` @ `fa00f0e` and `v0.1` @ `317a72e` (P16) | Reusable run-trace format and verifier protocol; the grown skill library behind the paper is not released; results need closed frontier models; BEHAVIOR-1K success in the repo is "lifted 5 mm", not the task goal |
| [embodiedswe-codebase.md](embodiedswe-codebase.md) | EmbodiedSWE @ `67f44e8` and its Hugging Face page (P17) | Good task-card and rubric-grader design; "hack rate" is not defined in the released code; no transcripts, generated data or VLA checkpoints released |
| [corl2026-memory-workshop.md](corl2026-memory-workshop.md) | CoRL 2026 workshop "Memory for Robot Foundation Models" (35 papers) | No accepted paper covers robots operating computers; two papers find LLM summaries lose to keeping raw history |
| [benchmark-landscape.md](benchmark-landscape.md) | Awesome-Robotic-Benchmarks @ `8cf6e95` (361 entries) vs DeskWorld | No listed benchmark has a robot using a computer; DeskWorld lacks cross-episode memory, real-robot and safety metrics |

Clones used for these studies lived outside the repo; nothing from them is vendored here.
