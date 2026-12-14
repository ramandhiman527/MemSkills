# Benchmark landscape: where DeskWorld (ComputerXRobot-Bench) sits

**Sources.**
- Awesome Robotics Benchmarks, <https://github.com/HaoranZhangumich/Awesome-Robotic-Benchmarks> (owner-shared). Shallow clone at commit `8cf6e95` (2026-11-21), README "Browse by domain" plus the per-entry YAML files in `benchmarks/`. The README states 331 benchmarks and datasets and 30 simulators across 13 domains (361 entries).
- DeskWorld / ComputerXRobot-Bench v1.1: `BENCHMARK.md` and `README.md` of <https://github.com/Anurag9Dhiman/ComputerXRobot> (local clone).

**Verification status.** Benchmark names, simulators, venues, task counts and links in the tables are copied from the list's YAML entries, **not** checked against each paper. arXiv links come from the list and were **not** opened. The "what it measures" column paraphrases the list's description. Everything under "Positioning" is our inference.

## Method
Every one of the 361 YAML entries was searched for computer/GUI terms (computer, keyboard, mouse, screen, GUI, desktop, laptop, typing, button, phone, touchscreen) and for memory, long-horizon, contact-rich, household and safety. The hits were read and shortlisted by hand.

**Main finding: the list has no benchmark in which a robot operates a computer, GUI, keyboard or mouse.** The keyword hits are incidental: a laptop lid as an articulated object (DexArt), button-press tasks (Safety Gym, SkillBench), a light switch (Franka Kitchen), and "desktop simulator" (Webots). The nearest neighbours are instrument and device operation (AutoBio, Robothon task board) and tabletop contact-rich suites. DeskWorld is not in the list.

## Comparable benchmarks

### 1. Device and instrument operation (closest in kind)
| Benchmark | Domain / sub-area | Sim | What it measures | Link |
|---|---|---|---|---|
| AutoBio (ICLR 2026) | Manipulation / tabletop | MuJoCo (optional Blender rendering) | 16 biology-lab tasks at three difficulty levels on digitised instruments (centrifuge, thermal cycler, pipette, thermal mixer), with **rendering of displays**; tests VLAs on precise protocol steps | [arXiv:2505.14030](https://arxiv.org/abs/2505.14030) |
| Robothon Grand Challenge Task Board | Manipulation / contact-rich | real only | Internet-connected electronic task board that times and verifies sub-tasks (localisation, insertion, disassembly) and publishes trials to a web dashboard | [arXiv:2201.09565](https://arxiv.org/abs/2201.09565) |
| LabUtopia (NeurIPS 2025) | Manipulation / tabletop | NVIDIA Isaac Sim | 30 lab tasks at five levels, from atomic actions to long-horizon and mobile manipulation, with liquids and reactions | [arXiv:2505.22634](https://arxiv.org/abs/2505.22634) |

### 2. Fine-contact tabletop manipulation
| Benchmark | Domain / sub-area | Sim | What it measures | Link |
|---|---|---|---|---|
| ContactBench 1.0 (arXiv 2026) | Manipulation / contact-rich | Newton (MuJoCo Warp solver), plus real | 36 everyday contact-rich tasks over eight skills (thin-object grasping, constrained placing, in-hand repositioning, insertion, articulated mechanisms, …), with 3D-printable assets matched in sim | [arXiv:2610.24512](https://arxiv.org/abs/2610.24512) |
| NIST Assembly Task Boards (RA-L 2020) | Manipulation / contact-rich | real only | Peg and connector insertion, gear meshing, nut and bolt threading, cable routing | [DOI 10.1109/LRA.2020.2965869](https://doi.org/10.1109/LRA.2020.2965869) |
| ALOHA Sim (ACT) (RSS 2023) | Manipulation / bimanual | MuJoCo (dm_control) | Two bimanual tasks, incl. Bimanual Insertion; a common imitation-learning yardstick | [arXiv:2304.13705](https://arxiv.org/abs/2304.13705) |

### 3. Memory-heavy manipulation
| Benchmark | Domain / sub-area | Sim | What it measures | Link |
|---|---|---|---|---|
| RoboMME (ICML 2026) | Generalist / probes | ManiSkill (SAPIEN) | 16 history-dependent tasks in four suites (temporal, spatial, object, procedural memory); public leaderboard | [arXiv:2603.04639](https://arxiv.org/abs/2603.04639) |
| MIKASA-Robo (ICLR 2026) | Generalist / probes | ManiSkill3 (SAPIEN) | Tabletop tasks where the cue for the right action disappears from view; 32 tasks, 90 in MIKASA-Robo-VLA over 10 memory types | [arXiv:2502.10550](https://arxiv.org/abs/2502.10550) |
| MemoryBench (SAM2Act) (ICML 2025) | Generalist / probes | CoppeliaSim (RLBench) | Three RLBench tasks that break the Markov property; recall of object locations and own past actions | [arXiv:2501.18564](https://arxiv.org/abs/2501.18564) |
| RoboCerebra (NeurIPS 2025) | Manipulation / tabletop | LIBERO (robosuite / MuJoCo) | Planning, reflection and memory of a VLM planner over a VLA controller; long trajectories | [arXiv:2506.06677](https://arxiv.org/abs/2506.06677) |
| RoboDojo (arXiv 2026) | Generalist / multi-domain | Isaac Sim, plus remote real | 42 sim tasks grouped into generalisation, **memory**, **precision**, long-horizon and open-vocabulary; 18 real tasks | [arXiv:2607.04434](https://arxiv.org/abs/2607.04434) |

### 4. Long-horizon household and agentic planning
| Benchmark | Domain / sub-area | Sim | What it measures | Link |
|---|---|---|---|---|
| BEHAVIOR-1K (CoRL 2022) | Manipulation / mobile | OmniGibson (Omniverse / PhysX 5) | 1,000 household activities in 50 scenes; basis of IS-Bench and ManiGuard | [arXiv:2403.09227](https://arxiv.org/abs/2403.09227) |
| RoboCasa365 (ICLR 2026) | Manipulation / mobile | robosuite (MuJoCo) | 365 kitchen tasks (65 atomic, 300 composite); multi-task, foundation-model and **lifelong** learning | [arXiv:2603.04356](https://arxiv.org/abs/2603.04356) |
| CALVIN (RA-L 2022) | Manipulation / tabletop | PyBullet | Language-conditioned long-horizon chains on a table | [arXiv:2112.03227](https://arxiv.org/abs/2112.03227) |
| Franka Kitchen (CoRL 2019) | Manipulation / tabletop | MuJoCo | Sequences of kitchen sub-tasks (microwave, kettle, light switch, cabinets) | [arXiv:1910.11956](https://arxiv.org/abs/1910.11956) |
| ALFWorld (ICLR 2021) | Embodied Reasoning / planning | TextWorld + AI2-THOR | Same household tasks in text and embodied form; a standard LLM-agent testbed | [arXiv:2010.03768](https://arxiv.org/abs/2010.03768) |
| EmbodiedBench (ICML 2025) | Embodied Reasoning / planning | AI2-THOR, Habitat 2.0, CoppeliaSim | MLLM agents at high and low level; long-horizon planning subset | [arXiv:2502.09560](https://arxiv.org/abs/2502.09560) |
| CaP-X (ICML 2026) | Embodied Reasoning / planning | robosuite, LIBERO-PRO, BEHAVIOR; plus real | LLMs/VLMs writing code against perception and control primitives across eight abstraction tiers (code-as-policy; relevant to the skill layer) | [arXiv:2603.22435](https://arxiv.org/abs/2603.22435) |

### 5. Safety and OOD robustness
| Benchmark | Domain / sub-area | Sim | What it measures | Link |
|---|---|---|---|---|
| LIBERO-Safety (ECCV 2026) | Safety / embodied | LIBERO (robosuite / MuJoCo) | 75 tasks: affordance-aware grasping, HRI, tabletop and free-space avoidance, semantic safety | [arXiv:2606.23686](https://arxiv.org/abs/2606.23686) |
| ManiGuard (arXiv 2026) | Safety / embodied | OmniGibson / Isaac Sim, plus real Franka | 200 contact-rich household tasks under four shifts, every rollout checked by LTLf monitors | [arXiv:2608.17386](https://arxiv.org/abs/2608.17386) |
| IS-Bench (AAAI 2026) | Safety / embodied | OmniGibson | Process-oriented safety: checks that mitigation steps happen before or after the risky action | [arXiv:2506.16402](https://arxiv.org/abs/2506.16402) |
| SafeAgentBench (already P27) | Safety / embodied | AI2-THOR | Whether LLM planners refuse or carry out hazardous tasks | [arXiv:2412.13178](https://arxiv.org/abs/2412.13178) |
| ASIMOV (CoRL 2025) | Safety / embodied | real images and text | Semantic safety of foundation models as robot brains, scored against human labels | [arXiv:2503.08663](https://arxiv.org/abs/2503.08663) |
| VLA-Arena (ICML 2026) | Generalist / probes | robosuite (MuJoCo) | 170 tasks graded on structure, language and vision, incl. safety and extrapolation; trained on easiest level only | [arXiv:2512.22539](https://arxiv.org/abs/2512.22539) |

## Positioning DeskWorld
What DeskWorld is (from its own docs, demonstrated in its repo): a MuJoCo 3 arm with a custom 5-DOF arm and finger operating a 44-key keyboard and a two-button relative mouse on a hand-built desktop (editor, file manager, offline browser with 12 pages). 9 tasks in 4 levels (L1 `type_key` … L4 `write_note`); success is judged only from desktop state; `state` and `vision` tracks; test splits for held-out content, `ood_layout`, `ood_visual`, `ood_dynamics`; a hard tier with **hidden per-episode dynamics** (control and display latency, pointer acceleration, mouse rotation, key force and depth, auto-repeat, double-click time); a dynamics-prediction track; Bench Score with stratified-bootstrap 95% CIs; CPU-only.

### What DeskWorld covers that the listed benchmarks do not (inferred from the list's descriptions)
1. **Computer use through physical devices.** No listed benchmark couples robot control to a GUI whose state is the success criterion. Outside this list, ROSWorld (P30, arXiv:2611.27467, Nov 2026) does: a simulated robot workstation drives a live OSWorld desktop. Absence from this list is not absence from the field. AutoBio renders instrument displays, but its tasks are protocol steps on lab instruments, not open-ended software use.
2. **Relative-pointer servoing on a lagging screen.** The cursor is controlled indirectly (mouse gain, acceleration, rotation) and seen through display latency; none of the listed contact-rich suites has an indirect, screen-mediated control loop.
3. **Hidden dynamics that must be identified in-context**, with ranges anchored to published latency and key-switch measurements, and a non-privileged `adaptive-expert` showing the hard tier is solvable from observations (100.0 on `hard_test`, 99.4 on `hard_test_ood`, per BENCHMARK.md). The memory suites test *recall of scene facts*; DeskWorld tests *memory used to infer how the world responds*. This is a different memory demand.
4. **Composed digital sub-goals** (open app → search → open result → edit) with exact-match text success and held-out strings, where small control errors (a typo, a missed double-click) have digital consequences and need recovery.
5. **Bridges two communities:** screen-only computer-use agents and language-conditioned manipulation. Neither side's benchmarks in this list measure the other's half.

### What the listed benchmarks cover that DeskWorld does not
1. **Cross-episode, long-term memory.** RoboMME, MIKASA-Robo, MemoryBench and RoboCerebra test recall of information seen earlier and then hidden. DeskWorld's memory demand is within-episode (dynamics identification, recent actions); it has no task where a later episode depends on an earlier one. This is the gap that matters most for MemSkills.
2. **Real-robot evaluation.** ContactBench, NIST boards, Robothon, RoboDojo, ManiGuard and ManipArena have real hardware. DeskWorld states "No real-robot or sim-to-real claims".
3. **Safety evaluation.** LIBERO-Safety, ManiGuard, IS-Bench, SafeAgentBench and ASIMOV score unsafe actions, hazardous instructions or process-level mitigation. DeskWorld counts collisions with desk and keyboard in some analyses but has no safety metric or hazardous-instruction split (e.g. "delete all files", force limits on keys).
4. **Breadth and realism of contact.** ContactBench's eight skills, insertion and threading on NIST boards, deformables and articulated objects. DeskWorld has one finger, keys and a mouse.
5. **Scale and diversity of tasks and scenes.** BEHAVIOR-1K and RoboCasa365 have hundreds to a thousand activities; DeskWorld has 9 tasks, a lowercase keyboard without modifiers, a visual-only scroll wheel, and small content sets (`close_window` has one test item, `open_result` two).
6. **Learned vision results and leaderboards.** RoboMME and RoboCasa365 have public leaderboards; DeskWorld's `vision` track has no learned result yet (its docs say a first model was under-trained and solved 0 of 18 `test` episodes, "a compute limit, not a result").
7. **Code-as-policy evaluation** (CaP-X) across abstraction tiers. DeskWorld's agents are controllers or BC policies; there is no tier where an LLM writes the skill.

### Proposals for MemSkills (not evidence)
- Add a **cross-episode memory split** to DeskWorld experiments run by MemSkills (not to DeskWorld itself unless its maintainers agree): e.g. the same hidden dynamics recur across a sequence of episodes, or a file or URL introduced in one episode is needed in a later one. This makes DeskWorld comparable with RoboMME-style memory claims while keeping its unique device-control core.
- Report a **safety-side metric** beside Bench Score (collisions, key force over a limit, irreversible desktop actions attempted), computed by the evaluator, never by MemSkills at runtime.
- For external comparability, pair any DeskWorld memory result with one RoboMME or MIKASA-Robo result.
