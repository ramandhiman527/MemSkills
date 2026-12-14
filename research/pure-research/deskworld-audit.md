# DeskWorld (ComputerXRobot-Bench) audit for MemSkills

Audited: 2026-12-14, ComputerXRobot commit 072aa58 (`072aa5888de3a71c6643d5cd2cc6890fac441237`, https://github.com/Anurag9Dhiman/ComputerXRobot), PULSE commit `fea3045`.
Author/role: benchmark-engineer subagent. Read-only clone at `/home/user/ext/cxr`; no file in ComputerXRobot or PULSE was changed (`git status --porcelain` is empty after the test run).

Labels: **[D]** = demonstrated by the repo (file:line, a result file, or a command I ran). **[I]** = my inference from reading code. **[P]** = a proposal for MemSkills. All numbers are quoted as written in the named file. Where I derived a number from a result file, I say so.

Note on sources: this audit was written before `docs/embodied/deskworld.md` existed; that file now builds on it.

---

## 1. What DeskWorld is

### 1.1 Name
- **"DeskWorld" does not appear anywhere in the repo** (`grep -rni deskworld` over the checkout returns nothing). [D]
- The repo calls itself **ComputerXRobot** and the benchmark **ComputerXRobot-Bench** (`benchmark/__init__.py:13` `BENCHMARK_NAME = "ComputerXRobot-Bench"`; `pyproject.toml` `name = "computerxrobot"`; `BENCHMARK.md:1` "ComputerXRobot-Bench v1.1"). Gymnasium IDs use the `ComputerXRobot/` namespace (`environment/gym_env.py:220-231`). [D]
- [P] MemSkills should treat "DeskWorld" as the project's name for ComputerXRobot-Bench and always cite the CXR version string and commit, since the repo itself will not say "DeskWorld".

### 1.2 Robot, scene and devices [D]
- **Simulator:** MuJoCo; physics 500 Hz, control 50 Hz (`environment/computer_env.py:70` `control_dt = 0.02`; README "How it works").
- **Robot:** a custom 5-DOF arm (base yaw, shoulder, elbow, wrist pitch, wrist roll) plus a 30 mm prismatic finger (`assets/robot.xml`; README scene table). Damped-least-squares IK keeps the hand pointing down (`control/robot_controller.py`).
- **Keyboard:** 44 spring-loaded keys (digits, letters, `- ; , . /`, Space, Enter, Backspace), 4 mm travel, press registered past 60 % of stroke with hysteresis (`environment/keyboard_layout.py`, `control/contact_detection.py`; `BENCHMARK.md:234-236`). Lowercase only, no modifier keys (`BENCHMARK.md:862-864`).
- **Mouse:** relative mouse on two slide joints with L/R buttons; scroll wheel is visual only (`BENCHMARK.md:863-864`). Cursor gain 6400 px/m nominal (README physical→UI table).
- **Monitor / "computer":** a pygame-rendered **simulated desktop**, not a real OS: dock, text editor, file manager, offline browser with search and 12 pages, right-click context menus (`environment/browser.py`, `environment/web_content.py`; `BENCHMARK.md:862-863`). The 640×400 desktop surface is uploaded as the monitor texture (`environment/computer_env.py:338-359`).
- **Cameras:** `robot_cam`, `wrist_cam`, legible close-ups `keyboard_cam` 256×512, `mouse_cam` 320×320, `screen_cam` 400×640, plus observers (`environment/computer_env.py:50-65`; README). `env.annotations(camera)` returns ground-truth boxes and visibility for keys, buttons, screen text and cursor (`environment/computer_env.py:322-328`, `environment/annotations.py`).

### 1.3 Core env API (the one the harness uses) [D]
`environment/computer_env.py`:
- `EnvConfig` (`:69-86`): `control_dt`, `max_step=0.006` m, `obs_cameras`, `obs_image_size`, `obs_screen_size`, `render_obs`, `home_tool_pos`, `workspace_low/high`, `physics: "nominal" | "realistic"`.
- `ComputerUseEnv(config, task=None)` (`:124-127`).
- `reset(task=None, variation: SceneVariation=None, dynamics: HiddenDynamics=None) -> dict` (`:196-229`).
- `step(action) -> (obs: dict, reward: float, done: bool, StepInfo(status, events))` (`:244-267`). Action `[dx, dy, dz, finger]`, deltas clipped to ±`max_step`, finger in [0, 1]; tool target clipped to the workspace box (`:252-255`). Control latency and actuation noise applied here (`:246-254`).
- `observe() -> dict` (`:270-300`): `instruction, qpos, qvel, tool_pos, tool_target, finger, mouse_pos, cursor, key_down, button_down, palm_on_mouse, mouse_button, keyboard_pos, expected_char, click_target, click_button, click_target_px`, plus camera images and `screen` when `render_obs`.
- `metrics() -> dict` (`:364-378`): `task, text, success, progress, time, steps, wrong_keys, failed_clicks, collisions, failed_contacts, key_presses, clicks`.
- UI events: `UIEvent(time, kind: "key"|"click", value, accepted, expected)` with `.correct` (`environment/ui_events.py:39-49`). Desktop ground truth: `Desktop.state()` returns `active_app, cursor, focused, editor_text, editor_file, browser_page, browser_query, browser_last_query, browser_doc, menu, files_selected` (`environment/browser.py:659-673`).

### 1.4 Gymnasium wrapper [D]
`environment/gym_env.py`:
- `ComputerUseGymEnv(tasks=all, split="train"|"test", obs_mode="state"|"pixels"|"both", cameras, image_size, screen_size, render_mode, scene="none"|"id"|"ood_layout"|"ood_visual"|"ood_dynamics")` (`:64-113`).
- `action_space = Box(-1, 1, (4,))`, rescaled to ±6 mm and finger (a+1)/2 (`:102`, `:125-128`). State obs `Box(70,)` (`FEATURE_DIM`, `learning/dataset.py:42`; I confirmed `FEATURE_DIM == 70` by import).
- `reset(seed, options={"task", "text", "scene"})`, `step` returns `terminated = success`, `truncated = timeout`, and `info` with `task, text, instruction, is_success, progress, expected, ui_state, screen_text, events`, plus `metrics` at episode end (`:115-136`, `:205-216`).
- Registered IDs: `ComputerUse-v0` plus 9 per-task IDs (`:220-231`). **The four v2 tasks (`switch_app`, `append_text`, `close_via_menu`, `edit_text`) have no per-task ID**, though `ComputerUse-v0` samples all 13. [D]
- **The wrapper builds `EnvConfig` without `physics`** (`:90-97`), so it always runs nominal physics: the hard tier is not reachable through Gymnasium. [D from code; I]
- `expert_action()` exposes the scripted oracle (`:171-175`).

### 1.5 Tasks, content and difficulty [D]
13 task templates (`environment/task_manager.py:1-28`, registry `:617-622`), each with `instruction`, `time_limit`, `setup(desktop)`, `expectation(desktop) -> (char, click_target)`, `progress`, `success(desktop)`:

| Level | Tasks |
|---|---|
| L1 | `type_key`, `open_app`, `close_window`, `switch_app` |
| L2 | `type_text`, `clear_text`, `open_file`, `append_text`, `close_via_menu` |
| L3 | `search`, `open_result`, `edit_text` |
| L4 | `write_note` |

- Content items are split into disjoint train/test lists per task (`environment/task_manager.py:626-692`), except fixed sets (`type_key` all 36 keys, `open_app` all 3 apps). Some test sets are tiny: `close_window` test = `["files"]`, `close_via_menu` test = `["files"]`, `open_result` test has 2 items (`:650-661`).
- `expectation()` is the task's next sub-goal; `"right:<widget>"` means right-click. It drives the expert, labels each UI event correct/wrong, and is part of the state-track observation (`environment/task_manager.py:4-6`; `TaskManager.features()` `:764-776`).
- Reward: progress delta + 1 on success − 0.1 per wrong event (`TaskManager.evaluate`, `:754-762`).
- **Splits** (`benchmark/suite.py:52-65`): `train`, `val`, `test`, `test_layout`, `test_visual`, `test_dynamics` (nominal physics) and `hard_train`, `hard_val`, `hard_test`, `hard_test_ood` (realistic physics with hidden dynamics). Scene distributions `id / ood_layout / ood_visual / ood_dynamics` are in `environment/variation.py`; hidden dynamics `real_id / real_ood` in `environment/dynamics.py` (ranges: `BENCHMARK.md:85-98`, `:111-123`).
- Episodes are a pure function of the split: seeds are `zlib.crc32` of `(split, task, index)` (`benchmark/suite.py:72-74`, `:169-193`). `EPISODES_PER_TASK = 20` (`:69`). With 13 tasks, `episodes("test")` returns **260** episodes (I ran it); the comment on `:69` and `BENCHMARK.md:24` still say 180 (9 tasks).
- **Curated suite:** 50 named (task, text) instances on test content, 12 L1 / 18 L2 / 14 L3 / 6 L4, 5 seeds each (`benchmark/suite.py:108-145`); `curated_episodes("test")` returns 250 (I ran it).
- `make_task(name, text)` / `sample_task(name, split, rng)` (`environment/task_manager.py:695-707`).

### 1.6 Dataset format [D]
- Demonstrations: `Demonstrations` saved as `.npz` (`learning/dataset.py:145-198`): `features (N,70) float32`, `targets (N,4)` (expert waypoint offset in cm + finger), `episode (N,)`, `task_specs` (JSON per episode), optional `actions (N,4)` normalised, `dynamics (n_episodes, D)` privileged hidden-dynamics labels, and `image_<name>` arrays.
- Collected by rolling out the scripted oracle with DART-style perturbations, optionally as a DAgger student with oracle labels (`collect_demonstrations`, `learning/dataset.py:201-230`; `benchmark/harness.py:77-147`). Failed episodes are dropped unless `keep_failures=True`. No human data (`BENCHMARK.md:865-868`).
- **No demonstration data is committed** (no `data/` directory); it is regenerated by scripts. [D]
- Per-step UI events, desktop state and the expert's per-step skill label (`ScriptedPolicy.skill`, e.g. `"press 'a'"`, `"right-click editor:text"`, `learning/scripted_policy.py:179-190`) are **not** stored in the dataset. [D]
- World-model data: `python -m benchmark.world_model collect` writes `data/world_model_{train,test,test_ood}.npz` (`BENCHMARK.md:209-213`).

### 1.7 Success verification [D]
- Success is decided **from desktop state only**, never from what the robot did (`environment/task_manager.py:4-6`; `BENCHMARK.md:5-6`). Example: `clear_text` succeeds when the prefilled editor is empty; `close_via_menu` when `desktop.active is None` (`:610-611`).
- There is no agent "claim" channel: the agent returns only actions, so there is no claimed-vs-verified gap to measure inside CXR itself. [I]
- Episode record per run (`benchmark/harness.py:34-54`): spec + `success, time, steps, return, progress, wrong_keys, failed_clicks, collisions, failed_contacts, key_presses, clicks`.
- `evaluation/task_success.py` and `evaluation/metrics.py` are the older `main.py evaluate` path; the README says those runs are "quick, uncalibrated" (README "Results").

---

## 2. Benchmark harness, baselines and reported results

### 2.1 Harness [D]
- `benchmark.harness.evaluate(agent_spec, split, track=None, tasks=None, per_task=20, workers=1, out=None, verbose=True, name=None, suite=False) -> dict` (`benchmark/harness.py:180-232`). Per-worker env + agent; records sorted by `episode_id`, so results do not depend on worker count (checked by `tests/test_benchmark.py::test_parallel_evaluation_matches_sequential`, which passed).
- Result JSON: `benchmark, version, split, physics, track, agent, agent_name, privileged, per_task, summary, episodes, meta` with `meta` = version, `git_commit`, `git_dirty`, timestamps, Python/MuJoCo/NumPy/pygame versions, platform, workers (`benchmark/harness.py:159-177`, `:212-225`).
- **Agent interface** (`benchmark/agents.py:41-53`):
  ```python
  class Agent:
      name = "agent"; track = "state"; privileged = False
      def __init__(self, env: ComputerUseEnv): ...
      def reset(self, instruction: str, seed: int) -> None: ...
      def act(self, obs: dict) -> np.ndarray   # [dx,dy,dz] m (|.|<=0.006), finger 0..1
  ```
  Plugin agents load as `<module>:<Class>` (`benchmark/agents.py:246-248`; `BENCHMARK.md:791-816`).
- **Tracks** (`benchmark/tracks.py:47-69`): `state` (proprioception, device/cursor positions, contact flags, instruction and the **next sub-goal**), `vision` (4 cameras, proprioception, palm touch, instruction; no positions or sub-goals), `vision_subgoal` (diagnostic). `Track.filter` strips everything else before `agent.act` (`:44-45`).
- CLI: `python -m benchmark list|run|report|collect|ablate`, `python -m benchmark.world_model collect|train|evaluate` (`BENCHMARK.md:726-789`).

### 2.2 Agents / baselines in code [D]
`random`, `oracle` (privileged scripted expert), `adaptive` (same control law, non-privileged, identifies dynamics online, `learning/adaptive.py`), `fixed` (same, assumes nominal), `bc:<ckpt>` (MLP, history MLP, or GRU by checkpoint kind), `vbc:<ckpt>` (pixel BC), `rma:<ckpt>` (recurrent policy + privileged dynamics head), `dinovbc:<ckpt>` (frozen DINOv2, needs `transformers`, `learning/vision_dino.py:38`), `smolvla:<ckpt>` (needs `lerobot`, a separate env, `learning/smolvla_agent.py:3-23`) — `benchmark/agents.py:56-249`. `transformers` and `lerobot` are not in `requirements.txt`.

### 2.3 Metrics and statistics [D]
Bench Score = per-task success averaged over tasks; stratified percentile bootstrap 95 % CI (2,000 resamples); IQM; probability of improvement; per-level success; time to success; wrong keys; failed clicks; collisions; failed contacts (`BENCHMARK.md:260-273`; `benchmark/metrics.py`, `benchmark/stats.py`). Protocol requires ≥5 training seeds for learned agents (`BENCHMARK.md:249-252`).

### 2.4 Reported results (quoted as written)
**All published tables in BENCHMARK.md and the README are v1.1 results on the original 9 tasks**, 180 episodes per split (README:60-66 says so). Code now has 13 tasks.

Standard splits, Bench Score (`BENCHMARK.md:307-313`; same `bc`/random/oracle rows in README):

| Agent | test | test_layout | test_visual | test_dynamics | val |
|---|---|---|---|---|---|
| adaptive-expert | 100.0 [100.0, 100.0] | 100.0 [100.0, 100.0] | 100.0 [100.0, 100.0] | 100.0 [100.0, 100.0] | 100.0 [100.0, 100.0] |
| bc (5 seeds) | 91.9 [84.3, 98.0] | 57.1 [45.3, 69.9] | 90.9 [83.6, 97.6] | 80.6 [74.2, 86.1] | 92.2 [84.7, 98.6] |
| random | 0.0 [0.0, 0.0] | 0.0 [0.0, 0.0] | 0.6 [0.0, 1.7] | 0.0 [0.0, 0.0] | 0.0 [0.0, 0.0] |
| oracle (privileged) | 100.0 on every split |

Per-level `bc` (`BENCHMARK.md:351-356`): `test` L1 100 / L2 87 / L3 100 / L4 65; `test_layout` 71 / 55 / 57 / 22; `test_dynamics` 84 / 79 / 100 / 36.

Hard tier (`BENCHMARK.md:441-453`):

| Agent | hard_test | hard_test_ood | hard_val |
|---|---|---|---|
| bc-nominal (zero-shot) | 84.4 [79.3, 89.1] | 7.4 [4.3, 10.8] | – |
| bc | 66.3 [50.3, 81.9] | 13.0 [9.2, 17.0] | 70.1 [54.1, 84.6] |
| bc-history | 29.6 [24.8, 34.3] | 3.6 [1.4, 6.0] | 31.6 [25.7, 37.4] |
| bc-gru | 29.1 [24.7, 34.7] | 4.1 [0.8, 9.7] | 27.3 [22.9, 32.6] |
| bc-dagger | 80.8 [59.6, 98.7] | 15.8 [11.2, 20.4] | 80.4 [58.6, 99.4] |
| bc-history-dagger | 87.8 [66.0, 99.4] | 19.3 [14.4, 24.0] | 88.0 [66.0, 99.7] |
| bc-gru-dagger | 98.8 [96.9, 99.9] | 20.9 [16.2, 26.2] | 99.7 [99.0, 100.0] |
| random | 0.6 [0.0, 1.7] | 0.0 [0.0, 0.0] | 0.0 [0.0, 0.0] |
| fixed-expert | 88.3 [83.9, 92.8] | 1.7 [0.0, 3.9] | 93.3 [90.0, 96.7] |
| adaptive-expert | 100.0 [100.0, 100.0] | 99.4 [98.3, 100.0] | 100.0 [100.0, 100.0] |
| oracle (privileged) | 100.0 [100.0, 100.0] | 100.0 [100.0, 100.0] | 100.0 [100.0, 100.0] |

- Dynamics ablation (`BENCHMARK.md:655-669`): control latency alone takes `bc-gru-dagger` from 98.8 to 32.7 [26.4, 39.2]; "all" gives 14.7 [10.7, 19.4]; `adaptive-expert` 100.0 under every condition.
- Latency cliff on `hard_test_ood` (`BENCHMARK.md:616-622`): `bc-gru-dagger` 40.0 / 15.0 / 7.1 at 40 / 60 / 80 ms.
- Dynamics-prediction (`BENCHMARK.md:705-712`): MLP cursor error @20 steps 14.3 ± 0.2 px on `hard_test`, 31.6 ± 0.4 px on `hard_test_ood`.
- Errors on `test` (`BENCHMARK.md:360-364`): `bc` 0.00 wrong keys, 0.00 failed clicks, 0.00 collisions, 4.3 s; oracle 0.10 failed contacts, 4.2 s.
- Vision track: "No learned agent has been evaluated on it yet" (`BENCHMARK.md:406-407`); a first pixel-BC model "solved 0 of 18 `test` episodes" and is called a compute limit (`BENCHMARK.md:877-884`).

**13-task (v2) results committed but not in BENCHMARK.md** [D: read from `summary.score`, a fraction, in each file; files have `meta.git_commit = null`, Linux, MuJoCo 3.17.0, created 2026-11-26]:
- `docs/figures/table_standard.md:3-7` (matches `results/std-*.json`): bc 85.8 [83.1, 88.5] test, 47.7 [43.8, 51.5] test_layout, 85.4 [82.7, 88.1] test_visual, 76.5 [72.3, 80.4] test_dynamics; random 0.0; oracle 100.0. The `bc` row is **one checkpoint** (`bc:checkpoints/bc_s0.pt`), not 5 seeds, and its interval is over episodes only.
- `results/rma_s{0,1,2}_hard_test.json`: `summary.score` 0.4615…, 0.5192…, 0.3307… (≈46.2, 51.9, 33.1 %); `..._hard_test_ood.json`: ≈4.2, 1.5, 8.1 %. 3 seeds, 260 episodes each.
- README:64-66 claims the "adaptive expert still reaches ~99.6 OOD" and "`rma` improves over `bc-gru` out of distribution" on the 13-task set. **No committed 13-task adaptive result file exists** (`results/adaptive_hard_test_ood.json` has 180 episodes / 9 tasks), and the only `bc-gru` OOD numbers are 9-task, so the `rma` vs `bc-gru` comparison crosses task sets. Treat both claims as unverified.

---

## 3. Link to PULSE and seams for MemSkills

### 3.1 Existing link: none [D]
- `grep -rniE "pulse|ros2|rclpy|safety|telemetry"` over CXR code/docs: no hits. `grep -rniE "computerxrobot|deskworld|computer_env|cxr"` over PULSE: no hits.
- PULSE's own computer-use path is **screen-level, not physical**: `ComputerAugmentedRobot` routes a `use_computer` action to a `CollectiveOSBridge` websocket (`pulse/src/par/robots/computer_bridge.py:12-42`, `src/par/integrations/collectiveos.py:28-48`). It does not drive a keyboard or mouse with an arm.
- CXR has **no safety layer in the loop**: the only constraints are the per-step delta clip and the workspace box clip (`environment/computer_env.py:252-255`). Collisions are counted, never blocked or terminated (`control/contact_detection.py:97`, `:174`).

### 3.2 Natural seams (no change to either repo) [I/P]
| Seam | Where | What attaches |
|---|---|---|
| **A. Harness agent** | `benchmark.agents.Agent` (`reset(instruction, seed)`, `act(obs)`), loaded as `<module>:<Class>` | A MemSkills **wrapper agent** that delegates to any inner agent (`oracle`, `adaptive`, `bc:`…) and records obs/actions. Runs under the official episode lists and scoring. Limitation: it does not see per-step `reward`, `events` or final `metrics`; it only sees the filtered obs. |
| **B. Env wrapper** | `ComputerUseEnv.step/reset/metrics` (`environment/computer_env.py:196-267`, `:364`) | A recorder that wraps the env object (composition, not subclass edit) and calls the harness's `run_episode` logic itself, capturing `StepInfo.events`, `Desktop.state()`, `metrics()` and the expert's `skill` label. This is the richest seam for an **ExperienceRecorder**. |
| **C. Gymnasium** | `gym.Wrapper` over `ComputerXRobot/*-v0` | Standard RL tooling; `info` already carries `ui_state`, `events`, `expected`, `metrics`. Nominal physics only (§1.4). |
| **D. PULSE adapter** | PULSE `RobotInterface` (`get_observation`, `execute`) + `Planner`/`DecisionEngine`/`TelemetryLogger` | A `RobotInterface` whose `execute(Action)` runs a CXR **primitive** (`press_key(c)`, `click(widget, button)`, `drag_to(widget)`) via the scripted control law, and whose `get_observation` maps CXR obs to PULSE `Observation`. This puts PULSE's kernel and telemetry in the loop and lets MemSkills attach at PULSE's documented hooks. Per AGENTS.md rule 11 and contracts §4, **this adapter must not live in MemSkills code** (MemSkills may not execute robot actions); it belongs in PULSE, a third integration repo, or CXR, owned by those maintainers. |

[P] The CXR task API already supplies what skill **decomposition and labelling** need, offline only and never readable by a planner at test time (AGENTS.md rule 14): `Task.expectation()` gives the next sub-goal, and `ScriptedPolicy.skill` names the primitive being executed. A sequence of `(expected_char | click_target)` sub-goals is a natural skill decomposition for the 13 templates (e.g. `write_note` = `click dock:editor` → `right-click editor:text` → `click menu:clear` → `press` × n).

---

## 4. Test run (what I actually ran)

Environment: `python3 -m venv /tmp/cxrv` (Python 3.13.18, Linux x86_64, no GPU). Installed with pip (unpinned, latest): mujoco 4.1.0, numpy 2.5.5, pygame 2.6.1, gymnasium 1.4.0, torch 2.15.0 (the PyPI default wheel; `download.pytorch.org` was blocked by the proxy, so the CPU-only index failed), imageio 2.38.2, imageio-ffmpeg 0.8.2, matplotlib 3.11.2, pytest 9.2.0. The repo was not pip-installed; tests use `tests/conftest.py`'s `sys.path` insert.

1. First attempt (no system EGL): 39 non-rendering tests passed; `tests/test_benchmark.py::test_plugin_agent_and_vision_observations` **failed** with `ImportError: Failed to import OpenGL backend (MUJOCO_GL='egl'): PyOpenGL found no EGL library`. Rendering needs EGL (`environment/__init__.py` sets `MUJOCO_GL=egl` on headless Linux).
2. Installed `libegl1 libegl-mesa0 libosmesa6` via apt (container only; Mesa software EGL). OSMesa still failed; EGL worked.
3. Full suite: `cd /home/user/ext/cxr && PYTHONDONTWRITEBYTECODE=1 CUDA_VISIBLE_DEVICES="" /tmp/cxrv/bin/python -m pytest -q -p no:cacheprovider -rsf`
   **Result: `89 passed in 150.80s`, 0 failed, 0 skipped.** (README:195 says "83 tests, ~3.5 min".) Slowest: `test_vision.py::test_collector_records_vision_inputs_every_second_step` 22.81 s.
4. Smoke evaluation (my run, not a benchmark result): `evaluate('oracle','hard_test_ood',per_task=1)` → score 1.0 on 13 episodes; `evaluate('adaptive','hard_test_ood',per_task=2)` → 1.0 on 26 episodes (all 13 tasks), MuJoCo 4.1.0. Too few episodes to compare with any published number.

Not run: the training/evaluation scripts (`scripts/run_cpu.sh` is documented at ~3 h + ~5 h ablation), vision/DINO/SmolVLA pipelines (need GPU, `transformers`, `lerobot`).

---

## 5. Gaps relevant to MemSkills

| # | Gap | Evidence | Why it matters for MemSkills |
|---|---|---|---|
| G1 | **No persistent experience log.** Result files keep one summary record per episode; demos keep features/targets but drop UI events, desktop state, the expert's skill label and failed episodes by default | `benchmark/harness.py:44-54`; `learning/dataset.py:145-198`, `:201-230` | MemSkills' ExperienceRecorder is new value: per-step records with events, sub-goals, verdicts, denials/failures |
| G2 | **No skill reuse or library.** Each template is hand-coded; the oracle re-derives behaviour from `expectation()` every step; learned agents are monolithic policies | `environment/task_manager.py`; `learning/scripted_policy.py:179-190` | Room for a skill library composed from primitives (`press`, `click`, `right-click`, `drag`); test cross-task transfer (e.g. learn `clear_text` + `type_text`, compose `write_note`, `edit_text`) |
| G3 | **No task-level OOD split.** OOD axes are scene (layout/visual/dynamics) and hidden physics; every test task template is also a train template, only content items are held out | `benchmark/suite.py:52-65`; `environment/task_manager.py:626-692` | MemSkills needs a **held-out-template** split (e.g. train on 9, test on the 4 v2 templates) to measure novelty detection and skill composition. That split would be MemSkills-defined, not official |
| G4 | **No safety layer or unsafe-action metric in the loop.** Collisions are counted, never blocked; no e-stop, no deny/escalate | `environment/computer_env.py:252-255`; `control/contact_detection.py:174` | A PULSE adapter (seam D, owned outside MemSkills) is needed to test safety invariance; "unsafe execution" must be defined (e.g. collisions, workspace hits, wrong destructive UI actions like `menu:clear` on the wrong text) |
| G5 | **Sim only, hand-built desktop.** No real OS, no hardware, no sim-to-real claim | `BENCHMARK.md:858-864` | Every MemSkills result on DeskWorld must be labelled sim |
| G6 | **Claimed vs verified.** Success is verified independently from desktop state (good), but agents have no claim channel, so CXR cannot measure claimed-vs-verified gaps or reward hacking | `environment/task_manager.py:4-6`; `benchmark/agents.py:41-53` | For LLM/skill-planner agents, MemSkills must add a `planner_reported_success` field and compare it with CXR's verdict |
| G7 | **Docs vs code drift.** Published tables are 9-task v1.1; code is 13 tasks with `BENCHMARK_VERSION = "1.1.0"` although `BENCHMARK.md:887-888` says any task change bumps the major version; 13-task files lack `git_commit`; README ~99.6 OOD claim has no committed file | §2.4; `benchmark/__init__.py:17`; `benchmark/suite.py:69` comment | MemSkills must pin a CXR commit and re-run its own baselines on the 13-task set rather than cite the 9-task tables |
| G8 | **Reproducibility.** Seeds are deterministic and worker-independent (verified by test), but dependencies are unpinned (`>=`); published results used MuJoCo 3.16.0/3.17.0, my run used 4.1.0; no lock file; Docker image "has not been built or tested yet" (README:129); git history is a single commit | `requirements.txt`; result `meta`; `git log` | Pin a lock file for MemSkills experiments; record CXR commit + MuJoCo version in every experience |
| G9 | **State track hands over the next sub-goal**; the vision track has no learned result | `BENCHMARK.md:875-876`, `:406-407` | State-track scores measure control, not planning; a skill planner/router is only meaningfully tested on the vision track or with a planner that does not read `expected_char`/`click_target` |
| G10 | **Gymnasium wrapper lacks the hard tier and the 4 v2 per-task IDs** | `environment/gym_env.py:90-97`, `:220-231` | Use the harness/env API (seams A/B), not Gymnasium, for hard-tier experiments |
| G11 | **Tiny test content for some tasks** (`close_window`, `close_via_menu` 1 item; `open_result` 2) | `environment/task_manager.py:650-661`; `BENCHMARK.md:885-886` | Retrieval-based reuse can look perfect by memorising one item; report per-task and treat these as low-evidence |
| G12 | **Spatial memory hooks exist but are unused.** Device poses vary per episode (`ood_layout`), and the state track exposes `keyboard_pos`, `mouse_pos`, `mouse_button`; annotations give key/widget boxes | `environment/variation.py`; `benchmark/tracks.py:47-53`; `environment/annotations.py` | A natural spatial-memory experiment: remember device layout / widget locations across episodes in one scene and measure `test_layout` gains, where BC drops most (57.1 on 9 tasks) |

### Inferences worth testing [I]
- The `adaptive-expert` result (99.4 OOD from online identification vs ≤20.9 for learned agents) suggests that in-episode memory of the agent's own command-response history is the decisive capability on the hard tier. A MemSkills experiment could test whether **cross-episode** memory (cached identified dynamics per "device") adds anything beyond in-episode identification; the honest null hypothesis is that it adds nothing, since dynamics are resampled every episode.
- Because every CXR task is a sequence of `expectation()` sub-goals, the router's novelty signal can be computed at sub-goal level (unseen character, unseen widget, unseen right-click menu item) rather than only at task level.
