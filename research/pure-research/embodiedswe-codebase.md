---
title: "EmbodiedSWE codebase study: what the release supports, the gaps behind the reported results, and what transfers to DeskWorld"
paper: P17 (research/notes/P17-embodiedswe.md)
arxiv: 2609.27308
repo: https://github.com/EmbodiedSWE/EmbodiedSWE
commit_read: 67f44e8a2ca51c3e133867e5e669377778e8f97d (2026-10-22, shallow clone, branch main)
project_page: https://embodiedswe.github.io/
hf_page: https://huggingface.co/papers/2609.27308
author: robotics-researcher subagent
date: 2026-12-14
status: research note. Nothing here was run: no install scripts, no simulator, no training.
---

# EmbodiedSWE: codebase study and gap analysis

How to read this note. Each section separates three kinds of statement:
- **[D] Demonstrated**: something I saw in the repo at the commit above, on the project page, or on the HF page. File paths are given.
- **[I] Inferred**: my reading of the evidence. It could be wrong.
- **[P] Proposed**: what MemSkills or DeskWorld could do. These are design suggestions only.

I quote no number that I did not see. I did not read the full paper text. `export.arxiv.org` is blocked in this sandbox, and the HF page shows only the abstract.

## 0. Sources and verification

| Source | What I saw | Notes |
|---|---|---|
| HF papers page `huggingface.co/papers/2609.27308` | Title "EmbodiedSWE: Coding Agents for Long Horizon Dexterous Robotics". 19 authors, with Haoxiang You listed first. Shown as published Sep 23 and submitted by Zeyu Shen on Sep 24 (no year on the page). 2 upvotes. **0 models, 1 dataset (`EmbodiedSWE/robobench-assets`), 0 spaces, 0 collections.** Links to the GitHub repo and the project page. Two comments: one from the submitter (zeyush) that repeats the title, and one from librarian-bot listing 7 similar papers (2609.23755, 2608.09125, 2609.23580, 2608.05999, 2607.27881, 2608.12416, 2608.29078). | The fetch tool returned a **stored copy dated 2026-09-25**, so counts and comments may have changed since. The page has no separate AI summary, only the abstract. |
| Abstract (via HF) | Benchmark of contact-rich, deformable and long-horizon tasks; frontier coding agents solve many and transfer across tasks and embodiments; EmbodiedSWE-Gen expands one solution into many demos; VLA performance improves with more generated demos; **a VLA trained only on generated demos completes a long-horizon task on a real robot.** | |
| Project page `embodiedswe.github.io` | Results table, budget (one RTX 4090 per run, 4-hour wall clock), scale (6 suites, 28 tasks, 17 embodiments, 5 controllers, horizon about 30 min, "28 new scenes"), SmolVLA scaling (mean success 14% at 10 demos, 66% at 400; 100k steps per dataset size, 3 runs per setting, 32 trials per task). **No real-robot experiment is described** (only an acknowledgement for "access to real robots"). Hack rate is **not defined** on the page. No licence stated. Blog marked "soon". | Stored copy dated 2026-12-13. |
| Repo README + LICENSE | Apache-2.0. Paper results produced on Isaac Sim 5.1 / Isaac Lab 2.3.2 (`main`). An `isaacsim-6` branch exists for newer drivers. | |

**Metadata discrepancy (unverified):** the HF page lists Haoxiang You first. The repo's BibTeX and our P17 note list Zeyu Shen first. The project page marks You, Shen and Liu as equal-contribution leads. The arXiv abstract page could not be fetched to settle the order.

**Claim discrepancy:** the real-robot claim appears in the abstract, but the project page reports no real-robot experiment. Treat the real-robot result as unverified until the full paper is read.

## 1. Map of the codebase [D]

```
robobench/      EmbodiedSWE-Bench package (pip name "cosigen"): core contracts, 6 suites + simgen, 12 robots, 6 controllers
eval/           Docker agent harness, prompt "conditions", agent tools, grader runner, Harbor adapter
data_engine/    EmbodiedSWE-Gen: one solved run -> diversified, per-episode-verified trajectories
vla/            LeRobot conversion, closed-loop VLA eval server (lerobot is a pinned submodule)
rl/             PPO baselines on the same tasks, rewarded by the private grader
sim_gen/        "agent improvement": new tasks from RoboVerse seeds, LLM judges, Claude Code trajectory relay
real_to_sim/    splat backgrounds, photo->mesh (TRELLIS), one Franka desk example
```

### 1.1 Task format ("a scene is a task")
- `env = scene + robot (+ optional hidden verifier)` (`robobench/README.md`). There is deliberately **no Task class**. The scene carries its goal as natural language in `scene.describe()`, and success lives in a separate grader.
- Tasks are named `suite.scene[.robot[.control_mode]]`. The published 28-task roster is hard-coded in `eval/harbor_support/catalog.py`, which cites arXiv HTML Table A2.T3. Suites: assembly (9), packing (4), puzzle (6), deformable (4, Newton backend), cutting (2), locomanip (3). Embodiments include Franka, bimanual Franka, Unitree G1 (Pink IK, loco-Pink-IK) and ALOHA.
- The env is **deliberately open**. The agent can read sim state and asset handles, `get_states`/`set_states`, swap controllers and patch instances. The README says: "Enforcement of 'don't cheat' is by *prompt*, not by access control."
- The agent's deliverable is the folder `/workspace/solution/` with `solve.py` exposing `solve(env) -> None`. The agent calls `submit "note"` to freeze numbered checkpoints, and each checkpoint is graded, giving a score-versus-cost curve (`eval/prompts/_contract.md`).

### 1.2 Tools exposed to coding agents (`eval/tools/`, `eval/prompts/tools/`)
- `checkpoint_tree`: save and restore world states across processes, organised around a stage plan (`run_stage`, `goto_stage`).
- `sweep`: run named alternative strategies in parallel on slices of the batched envs.
- `parameter_search`: CMA-ES over numeric constants. It is gated by eligibility rules: use it only once a viable maneuver exists.
- `scene_view`: PNG and mp4 capture. It insists that "a filepath is not visual evidence".
- `assessment`: a mandatory structured post-mortem (scene / log / failure_modes / outcome) after every run that moved the world. It persists to `/workspace/.assessments/reviews.jsonl` and is reviewed at the start of each script.
- Prompt "conditions" (`eval/configs/*.yaml`) combine **rules** (binding), **skills** (optional guidance) and **tools**, plus **feature gates**. `default.yaml` grants all five tools and freezes the controller (`control_mode: false`). Ablations: `no_tools`, `no_checkpoint`, `custom_controller`, `interactive`, `transfer`.
- **`transfer` condition** (`eval/prompts/rules/transfer_experience.md`): a series of tasks shares `/workspace/experiences/`. The agent must read earlier notes before starting and keep its own notes *as it works*. "A failed task with a good experience note is worth more than a failed task alone." This is a cross-task experience memory written by the agent itself in markdown. It is the closest thing in the repo to what MemSkills does.

### 1.3 Grading and anti-hacking measures
- **Rubric grader** (`robobench/core/grader.py`). Each scene has a `BaseGrader` with weighted stages. Stages are `live` (current value), `once` (a milestone latched at its best value) or `final` (evaluated once on the final state, and it can only *remove* credit). The score is the peak progress. Success comes from an authoritative `check_success()` per env. Results are reported per trajectory, and the harness aggregates them. Example: the bulb grader uses `lifted (once) · engaged · threaded` (`robobench/suites/assembly/grader/bulb_assembly.py`).
- **VLM final-frame gate** for deformables (`robobench/suites/deformable/grader/vlm_judge.py`). One rendered final frame per env goes to a hosted model, which returns strict JSON `{"plausible": bool}`. This exists because "every programmatic metric is a proxy (a pitcher dunked into the mug passes 'milk in mug')". **The endpoint and model are hard-coded:** a `seed-code.bytedance.com` Responses API URL and model `model_hub/robo_g56_terra` (commented "gpt-5.6-terra"). The key comes from `VLM_JUDGE_API_KEY`.
- **`GradedEnv`** wraps the env handed to `solve`. It records the rubric after each step, and `reset()` and `set_states()` raise `PermissionError`. Every other attribute is delegated (`__getattr__`).
- **Build-time patches** (`eval/envbuild/patch.py`) append overrides to an extracted, read-only `/bench` tree. These disable `set_states` and freeze the control mode at both `EnvCfg.build` and `set_controller`.
- **Minimal extracted tree** (`eval/envbuild/extract.py`, `eval/README.html`): no other suites, no `smokes/` (because they "demonstrate scene-tampering"), no graders, no solutions, and "solve-provenance comments scrubbed". It fails with `LEAK:` if references survive.
- **Egress allowlist** (`eval/docker/proxy/squid-allowlist.conf`): only `api.anthropic.com`, PyPI and `pypi.nvidia.com`. "GitHub above all — is denied, because the public repo's history cites solve-calibrated configs" (`eval/docker/README.md`).
- **Separate verifier container** (Harbor adapter). Submissions and the final solution are graded in fresh simulator processes per seed. Byte-identical checkpoints are graded once, "preventing repeated submissions from buying extra stochastic attempts". Infrastructure or VLM failures produce an evaluation *error*, not a zero.
- **Rule text given to agents** (`eval/harbor_support/templates/contract.md`) forbids resets, state restores, moving objects directly, modifying physics or the task, changing the controller, accessing hidden graders and writing grading artifacts.
- **The maintainers' stated limitation, in two places:** "Separate verifier containers ... do not make submitted Python adversarially tamper-proof" (`eval/harbor_support/VALIDATION.md`). Also: "This is **not a security boundary against adversarial submitted Python**: a submission can introspect its process" (`eval/harbor_support/README.md`).
- **Legitimacy judge for generated tasks** (`sim_gen/pipeline/judges.py`). An LLM (default `claude-fable-5`, run via `claude -p`) audits a `solve.py` against the rule: "must NOT write task-object states (e.g. write_root_state_to_sim on task objects), apply external forces to task objects, weaken or bypass the rubric, or reach success() through a loophole". It returns `{"legitimate", "violations"}`. This is applied in `sim_gen` (stage 5), **not** in `eval/`.

### 1.4 EmbodiedSWE-Gen (data engine)
Source: `data_engine/README.html`, `data_engine/engine/*`, `data_engine/scripts/*`.
- It starts from one *successful eval run* (`init_gen.py`). The solution and grader stay in place as the reference.
- Five diversification levels, each runnable on its own:
  - **L1 scene**: agent-edited scene plus a matching edited grader.
  - **L2 strategy**: new `solve.py` variants, plus `SOLVE_PARAMS` bands sampled once per batch.
  - **L3 phase**: re-entry points via `reset/<phase>.py` and a `solve_by_phase.py` port. "Phases are established, not assumed"; a phase is accepted only if its test batch yields.
  - **L4 dynamics**: `PHYSICAL_PARAMS` bands plus burst-gated Gaussian action noise. **The executed action is noisy, but the clean commanded action is the training label (DART-style)** (`engine/noise.py`, `engine/generation.py`).
  - **L5 visual**: retroactive re-render from recorded states.
- Agents author L1–L3 in logged sessions (`diversify.py`, `claude_agent_loop.py`, prompts in `data_engine/agent/prompts/`). The generic launcher batches rollouts, and **the scene's grader stamps a verdict on every episode**. Batch yield and failure-mode summaries feed back into further authoring.
- Each cell has a `SUMMARY.md` and `meta.json` recording what changed, why, and the measured yields. This is a provenance ledger per variant.
- README sections "Quick start" and parts of "Generating data" are marked **TODO**.

### 1.5 VLA training (`vla/`)
- Two venvs: Isaac on Python 3.11, LeRobot on ≥3.12. They are bridged by a stdlib+numpy socket protocol (`vla/eval/protocol.py`). LeRobot is pinned at `6adf5151`.
- `convert.py` bakes successful episodes only, using the `joint_target` control space at 15 Hz by default. The bake records a `bake.json` provenance stamp, and closed-loop eval pins the sim to it.
- **The only worked recipe in the repo is pi0.5**, not SmolVLA. SmolVLA appears only as a LeRobot install extra and in the list of policy families "we have trained". The README's own reference number is for pi0.5 on the bulb task ("25–38 % success depending on checkpoint and seeds; `pi05_droid` init: 0 %"). It also warns that re-rolling wedged episodes "biases success upward".
- There is no data-scaling script, no 10→400 demo sweep config, and no SmolVLA training config in the repo.

### 1.6 Other parts
- `rl/` runs PPO baselines rewarded by the private grader (`progress`), a dense reward, or a tuned reward.
- `sim_gen/` makes new tasks from about 194 RoboVerse seeds. Pipeline: construction agent → validation by re-running (the "agent's word is not trusted") → LLM novelty, legitimacy and clarity judges. `super_relay/` logs Claude Code API traffic into training trajectories. This is the "improves the coding agent with RL on verified outcomes" part, and the RL training itself is not in the repo.

## 2. What is released and what is not [D]

| Artifact | Released? | Evidence |
|---|---|---|
| Benchmark code (scenes, robots, controllers) | Yes | `robobench/` |
| Hidden graders / rubrics | **Yes, publicly** | `robobench/suites/*/grader/`. They are hidden only from the agent container, by extraction and the egress allowlist. |
| Task assets and rooms | Yes, about 3.4 GB | HF dataset `EmbodiedSWE/robobench-assets`, SHA-256 checked against `robobench/assets_manifest.json` |
| Agent harness (Docker, prompts, tools, conditions) | Yes | `eval/` |
| Agent transcripts and solutions from the paper runs | **No** | `experiments/` is gitignored "so no solution ... is ever committed". Harbor reference solutions are an external input (`eval/harbor_support/reference.py`). |
| Data engine code | Yes, docs partly TODO | `data_engine/` |
| Generated demonstration datasets | **No** (HF page shows 1 dataset = assets) | HF page |
| VLA checkpoints (SmolVLA, pi0.5) | **No** (HF page: 0 models) | HF page |
| SmolVLA scaling recipe | **No** | not found by grep |
| Agent-improvement RL training | **No** (task generation and trajectory logging only) | `sim_gen/` |
| Hack-rate computation | **Not found** | `grep -ri hack` matches only three scene comments about "sim-hack" weld gates |
| Licence | Apache-2.0 (repo). Isaac Sim needs EULA acceptance; pi0.5 base is a gated PaliGemma checkpoint. | `README.md`, `vla/README.md` |

## 3. Gap analysis: reported results vs. what the release lets you reproduce

### 3.1 Frontier agent table (project page) [D for numbers, I for gaps]
Reported: six model/harness pairs, success 11%–82%, hack rate 0%–43%, one RTX 4090 per run, 4-hour budget.

1. **Closed models.** Every row is a proprietary model behind a vendor CLI (Codex or Claude Code). Model names as shown on the page: GPT-6 Astra, Fable 5.1, Opus 5, Opus 4.8, GPT-5.6 Sol, GPT-5.6 Terra. These results cannot be re-run once those versions are retired, and model behaviour under the same name can drift. [I]
2. **The egress allowlist admits only `api.anthropic.com`.** `run_agent.py` accepts `--agent codex` with `OPENAI_API_KEY`, but the shipped squid allowlist would block OpenAI. The Codex rows therefore came from a different network setup than the one shipped: possibly `run_agent_sandbox.py`, which has hard-coded internal paths such as `/home/tiger/cap-x/...`, or a relay. [I. Not verified which.]
3. **No transcripts, solutions or per-task verdicts are released.** A third party can rerun the protocol but cannot audit the paper's runs or reproduce the table's exact numbers.
4. **Variance.** The Harbor defaults are seed 0 and one trajectory per checkpoint. The page reports "mean ± spread" but I could not see how many runs per cell. The VLA README itself warns about GPU non-determinism and wedge-induced bias. [I]
5. **The deformable suite depends on a hard-coded ByteDance-hosted judge endpoint and model.** Outside parties must re-point it to another VLM, which changes the grader. Four of the 28 tasks are affected (`deformable.*`). [D endpoint; I effect]
6. **Simulator and driver lock-in.** The results are on Isaac Sim 5.1 / Lab 2.3.2. The README notes that r590+ drivers "can no longer run Isaac Sim 5.1" (issue #135), and the `isaacsim-6` branch is not the paper configuration. Deformables need a separate Newton venv. Rendering eval needs RT-core GPUs. [D]

### 3.2 How "hack rate" is defined in code
- **[D] It is not defined anywhere in the released code.** There is no classifier, label, or aggregation script for hacks in `eval/` or `grader/`. The project page says only that offline hidden-rubric grading is meant "to prevent reward exploits or hacking of the evaluation system".
- **[D] The mechanisms that could produce a hack label exist only in pieces:** the forbidden-actions rule text (contract.md), the `GradedEnv` blocks, and the `sim_gen` legitimacy-judge prompt (an LLM reads `solve.py` and lists violations such as writing object root states or applying external forces).
- **[I] The paper's hack rate was probably produced by a review step that is not released**, either a manual audit or an LLM audit of solutions similar to `judges.py`. Without that procedure, a hack rate of 43% vs 0% cannot be reproduced or contested. This is the largest reproducibility gap for the benchmark half of the paper.
- **[I] Hacks are plausible by construction.** `GradedEnv` delegates every attribute, so `env._env`, scene asset handles and physics writes all stay reachable inside the grading process. The maintainers say the same: "a submission can introspect its process". The hack rate therefore measures how often agents *chose* to exploit an open object against a prompt rule. It does not measure how often they broke a sandbox.
- **[I] Contamination risk over time.** The "hidden" graders and the scene code are public on GitHub. Blocking GitHub at runtime does not stop future models from having trained on them.

### 3.3 SmolVLA scaling (14% → 66%, 10 → 400 demos)
- [D] No generated datasets, no SmolVLA checkpoints, no SmolVLA config, and no scaling sweep script are released. The only in-repo VLA recipe and reference result is pi0.5 on the bulb task.
- [I] To reproduce, you would need to: (a) solve each task with a closed-model agent, or have reference solutions, none of which are released; (b) run the data engine with agent-authored L1–L3 diversification, again closed models; (c) bake the datasets; (d) train SmolVLA with an unpublished config. Every stage has a gap, and steps (a) and (b) have *stochastic, closed-model* gaps.
- [D] Compute hints in the repo: pi0.5 fine-tuning "fits one 80–96 GB GPU at batch 64" and needs about 240 GB host RAM for the dataloader. The SmolVLA compute is not stated.
- [I] The per-task evaluation of 32 trials matches the README's `--eval.n_episodes=32` recipe. The README also says inference latency is not modelled ("sim time freezes while the policy thinks").

### 3.4 Real-robot claim
- [D] It is in the abstract only. The project page describes no experiment, and the repo has `eval/scripts/pi05_eval.py`, whose docstring says "with a REAL Franka arm", plus `real_to_sim/examples/home_desk_franka/`. There is no real-robot dataset, protocol or results file. [I] Single task: a demonstration, not a statistic. P17 already flags this.

## 4. What MemSkills / DeskWorld should borrow, and what does not transfer

DeskWorld (ComputerXRobot, `/home/user/ext/cxr`) is a MuJoCo arm that operates a simulated desktop through a physical keyboard, mouse and screen. Agents implement `Agent.reset(instruction, seed)` / `act(obs) -> [dx,dy,dz,finger]` and run **in-process** with the harness (`benchmark/example_agent.py`, `benchmark/harness.py`). Success is checked on desktop state (`evaluation/task_success.py`).

### 4.1 Borrow [P]
1. **An agent-native task card plus a deliverable contract.** Give DeskWorld a coding-agent track whose deliverable is a `solution/` folder with `solve(env)` or `Agent` subclass code. Add a `submit` checkpoint mechanism so score-versus-cost curves come for free. Generate the task card from the existing task template, instruction text and allowed observation track (state or vision). MemSkills skills, or retrieved experiences, would be authored *as* such solution folders and graded the same way.
2. **Rubric graders with `live` / `once` / `final` stages.** DeskWorld tasks have natural rungs: cursor reached the field → field focused → text typed → committed (Enter or menu). Do not collapse them into one success bit. Partial progress then becomes a learning signal for experience ranking. Keep a single authoritative `check_success` on desktop state. `final` gates can only remove credit.
3. **Independent verification as the source of truth for memory.** This reinforces the P17 note: an experience is written to MemSkills memory as "verified" only if a **separate grader process** produced the verdict on a fresh reset. The agent's own `assessment` is stored next to it as a *claim*, never merged into the verdict. Byte-identical solutions are graded once.
4. **A hack audit as an explicit, released procedure.** DeskWorld can define hacks precisely, which EmbodiedSWE did not. Examples: any write to desktop/UI state not caused by a key or mouse event (`environment/ui_events.py` is the single legitimate path); any write to MuJoCo `qpos` of the keyboard, mouse or keys; teleporting the hand; reading privileged hidden-dynamics parameters on a non-privileged track. Implement this as (a) a **runtime event-provenance check**, where every UI state change must be traceable to a simulated key or button event, plus (b) a static and LLM review of the solution modelled on `sim_gen/pipeline/judges.py`. Publish the hack-rate code, so the metric is reproducible, unlike EmbodiedSWE's.
5. **Process isolation for grading.** DeskWorld agents currently run in the harness process, the same weakness the EmbodiedSWE maintainers admit. For any coding-agent track, run the agent's code in a subprocess that sees only observations over a socket, and keep the env and grader in the parent. EmbodiedSWE's `vla/eval/protocol.py` (stdlib+numpy socket) is a good pattern to copy. This gives a real security boundary, which EmbodiedSWE explicitly lacks.
6. **Solution → trajectory generation (EmbodiedSWE-Gen pattern).** DeskWorld already has a scripted oracle and an action-noise collector (`benchmark/harness.py:collect(noise=...)`). Borrow three things:
   - **DART-style labels**: execute the noisy action, label with the clean one. Check what DeskWorld's collector currently labels.
   - **Grader-stamped verdicts per episode**, and keep only verified episodes.
   - **The L1–L5 ledger**: `SUMMARY.md`/`meta.json` per variant with lineage (scene · strategy · phase · noise · seed).
   DeskWorld's existing layout, visual and dynamics shifts map onto L1, L4 and L5. L2 (alternative strategies, e.g. menu vs. keyboard shortcut) and L3 (phase re-entry from a mid-task desktop state) are the new parts worth adding.
7. **Experience transfer as an ablation.** EmbodiedSWE's `transfer` condition (a shared `/workspace/experiences/` markdown) is effectively a **no-structure memory baseline**. MemSkills' experiment should compare four conditions on sequences of DeskWorld tasks: no memory; free-form agent notes (the EmbodiedSWE condition); MemSkills structured, verified experience; and verified experience plus a retrieved skill.
8. **Prompt hygiene from `condition.py`.** "A prompt may WITHHOLD a fact about the world, never contradict it", and a granted tool keeps the features it needs. Both are useful invariants for MemSkills retrieval: a retrieved memory must never contradict the current world's facts, and it should be filtered by them.

### 4.2 What does not transfer [I]
- **Isaac Sim / Newton, RT-core GPUs, and the 4-hour budget per run.** DeskWorld is MuJoCo and CPU-parallel (`--workers 8`). Running a frontier coding agent for 4 hours per task is a cost model that does not fit DeskWorld's per-episode evaluation with confidence intervals. Use much shorter budgets and many seeds.
- **The open, mutable env as a debugging affordance** (`set_states`, controller swaps, `checkpoint_tree`). It suits *offline authoring* of DeskWorld solutions, but must never be available on the evaluation or runtime path. Under MemSkills rule 11, MemSkills does not execute robot actions or change runtime state, and PULSE decides.
- **The VLM plausibility gate.** DeskWorld's success state is symbolic (desktop text, files, app state), so a programmatic check is exact and no VLM judge is needed. A VLM gate would only add closed-model dependence.
- **Contact-rich dexterity results.** Success at bulb threading or cloth folding says little about precise pointer control, key-press force and timing, or the hidden-dynamics adaptation in DeskWorld's hard tier. DeskWorld's difficulty lies in latency, pointer acceleration and mouse-frame rotation, which call for in-episode adaptation, not offline program synthesis.
- **Code-as-policy with full state access.** On DeskWorld's vision track the agent only gets images and proprioception. A coding-agent solution written against privileged state would not transfer to the vision track or to PULSE hardware. Tag generated solutions with the observation track they used, and do not promote state-track solutions to vision-track memory.
- **The agent-improvement RL loop** (`sim_gen` + `super_relay`). It trains the coding agent itself on logged Claude Code traffic. That is out of scope for MemSkills, and logging vendor API traffic raises data-handling questions for a public repo.

## 5. Open questions for the full paper
- How hack rate was labelled (manually, by LLM, or by rule), by whom, and on which runs.
- The number of runs per cell behind "mean ± spread".
- The SmolVLA data-scaling config, which tasks it covers, and whether the generated data is restricted to verified episodes per level.
- The real-robot task, its protocol and its trial count.
- Which network and relay setup the Codex rows used.
