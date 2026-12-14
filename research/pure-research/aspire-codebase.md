# ASPIRE codebase study: release vs paper, and what MemSkills can reuse

> **Paper:** "ASPIRE: Agentic /Skills Discovery for Robotics", Lu, Wu, Kou, Lin, Fu, Xiao, Mandlekar, Xu, Shi, Goldberg, Chen, Chowdhury, Kautz, Zhu, Fan, Wang (NVIDIA, UMich, UIUC, UC Berkeley, CMU). arXiv:2607.00272 (v2, cs.RO, 20 Oct 2026). The author list is from the repo's BibTeX and the paper text. The expansion of the acronym in the abstract is "Agentic Skill Programming through Iterative Robot Exploration".
> **Code:** https://github.com/NVlabs/ASPIRE. `main` @ `fa00f0e` (2026-10-15) and branch `v0.1` @ `317a72e` (2026-10-15), both shallow-cloned to `/home/user/ext/aspire` and `/home/user/ext/aspire-v0.1` on 2026-12-14. I ran no install scripts and executed no code from either repo.
> **How I read the paper:** full text came through alphaXiv. arxiv.org is blocked from this session, so I did not check the arXiv page directly (see "Unverified").
> **Author/role:** robotics-researcher subagent, 2026-12-14. Companion note: [../notes/P16-aspire.md](../notes/P16-aspire.md).

Labels used below: **[D]** = demonstrated, with the source named (a paper section, a repo file, or a number I saw). **[I]** = my inference from reading the code. **[P]** = a proposal for MemSkills.

---

## 1. Map of the release

### 1.1 Two branches, two architectures
- **[D] `main`** (package `cap-harness` 0.1.0, `pyproject.toml`) is a refactored harness. It contains `src/cap_harness/` (runtime, recorder, adapters for LIBERO-Pro, Robosuite, BEHAVIOR-1K and the real YAM arm, HTTP providers, MCP agent server) and agent skills under `.claude/skills/{iterative-debugging,evosearch}`, mirrored for Codex in `.codex/skills/`. Its README states the 2026-10 "v1.0" results.
- **[D] `v0.1`** is the paper-era tree: `aspire/sim/` and `aspire/real/`. Four of the paper experiments are linked from `main`'s README **only into `v0.1`**: zero-shot transfer, library-size scaling, inference-time scaling, and the Robosuite debugging-token ablation ("training-law"). It also holds the original Python `SkillLibrary` (`aspire/sim/cap/skills/library.py`).
- **[I]** To reproduce the paper fully you need both branches. They do not share one harness. `v0.1` is built "on top of Cap-Gym" (`aspire/sim/.claude/memory/MEMORY.md`) and has its own LLM client and trial runner.

### 1.2 Skill library: format and storage
There are three different meanings of "skill" in the repo:

| Where | Format | How it is stored | How an entry gets in |
|---|---|---|---|
| **[D]** `main`: `.claude/skills/iterative-debugging/skills/{grasp,localize,transport,manipulation,task-exploration}.md`, plus `behavior/skills/*.md` | Markdown with YAML front matter (`name`, `description`). Each entry is a subsection with **trigger → code snippet → evidence**. Snippets may use only the public CaP API (no imports, no NumPy) | Plain files in git. The campaign records `skill_library_sha` (`scripts/campaign.py --skill-library-sha`) | Subagent proposes it in `skill_report.json` → a **verifier** reproduces it → the coordinator edits the file (`skills/README.md`) |
| **[D]** `v0.1`: `aspire/sim/cap/skills/library.py` | Python dataclass `Skill{name, code, docstring, occurrences, source_tasks, promoted}`, kept in `.capx_skills.json` | One JSON file | Functions are **AST-extracted from successful trial code, keyed by function name**. A skill is auto-promoted at `occurrences >= 2` (`get_promoted_skills(min_occurrences=2)`). The latest code overwrites older code under the same name |
| **[D]** `main`: `.agents/skills/{cap-tool-usage,manipulation-tasks}` plus `examples/yam_real/*/TASK_CONTEXT.md` | Prose recipes for the real robot | Files | Per the README, "distilled from demo sessions, not a new real-robot validation" |

- **[D]** The Markdown library shipped on `main` is mostly the **seed scaffold**, not a library grown by a campaign. `grasp.md` describes itself as a "structural skeleton… Task-specific strategies… are discovered through experiment and added here". In `transport.md` and `manipulation.md`, most "evidence" mentions are placeholders such as "Add a subsection here (trigger → code → evidence)".
- **[I]** The library that produced the paper's numbers (the "trained model", in the README's own framing) is not released as a frozen artefact. The library-size experiment needs the git tags `snapshot-N0 … snapshot-N90` (`v0.1/.../zeroshot-transfer/commit-convention.md`, `inference-time-scaling/main-agent-prompt.md`). `git ls-remote` shows **no tags at all**, only `main` and `v0.1`.

### 1.3 How a skill is validated (`main`)
- **[D]** `verifier-prompt.md`: a fresh agent re-solves **the same task**. It may read only the shared library and `proposed_skills.md`, and it is barred from the proposer's code, from `examples/` and from progress files. Budget: seeds **51–55**, **at most 2 attempts**. Pass: **≥ 4 of 5** seeds with `task_success: true`. Output is `verification_report.json`: `verdict` ∈ {verified, refuted, void}, plus a per-proposal `disposition` ∈ {sound, defective, untested} and `gaps[]`.
- **[D]** The verifier prompt is candid about limits. Passing shows that "the skill *transmits*… It does **not** mean the skill generalizes". The isolation "rests on you following the rule, not on the path being unavailable". Nothing enforces it at filesystem level.
- **[D]** Grading after promotion: every subagent marks each section it consulted as `useful | misleading | wrong | not-applicable` in `skill_report.json` (schema_version 1, with `skill_library_sha`, `consulted[]`, `proposed_edits[]`). `scripts/lint_skills.py` checks promoted entries: snippets the sandbox would reject, helpers that are never defined, loops with no stated tick cost.

### 1.4 Closed-loop execution engine and trace format (`main`)
- **[D]** Sandbox (`src/cap_harness/runtime.py`): the program is parsed, an AST validator forbids private/dunder names and attributes and all imports except `math`, and the program is `exec`'d with a frozen builtins map and the injected tool namespace. The code comment says "process isolation is still required for untrusted code". The README warns that the *coding agent itself* runs LLM-generated Python with full import access and is "not a security sandbox".
- **[D]** Primitive API (`docs/api-reference.md`), in two layers. `shared_atomic`: `get_observation`, `segment_text` (SAM3), `mask_to_point_cloud`, `generate_grasps` (Contact-GraspNet), `solve_ik` (PyRoki or cuRobo), `plan_motion`, `step`, `execute_trajectory`, `set_gripper`. `shared_high_level`: `localize_object`, `select_grasp`, `move_to_pose`, `open/close_gripper`, `go_home`. Each benchmark adds its own namespace (`libero.*`, `robosuite.*`, `behavior.*`).
- **[D]** Run artefact contract (`docs/run-artifacts.md`, recorder `src/cap_harness/artifacts.py::RunRecorder`). Each run gets a new, immutable directory `<output-root>/<seed>/<run-id>/` containing:
  - `run.json`: identity, capture settings, lifecycle status `in_progress|finalized`.
  - `outcome.json`: program status, `task_success`, `termination_reason` from a fixed enum (`program_completed`, `task_succeeded`, `step_limit`, `program_error`, `provider_error`, `harness_error`, …), and a `timing` block with disjoint buckets.
  - `manifest.json`: SHA-256 of every file.
  - `source/`: the exact program and its provenance.
  - `episode/`: one action and state record per tick.
  - `trace/events.jsonl` and spans: **parent-linked program and provider spans with typed inputs and outputs**.
  - `media/keyframes/`: RGB before and after each motion call.
  - `media/overlays/`: SAM masks.
  - `evaluation/protocol.json`.
  - Large arrays are deduplicated under `payloads/` by hash. Credentials are redacted. `--model-trace` imports LLM request/response logs.
- **[D]** Privileged information is separated from what the program sees. "Reward, benchmark success, and protocol predicates never appear in generated-program results, API traces, or per-step records". Success comes from `adapter.check_success()` on the host (`src/cap_harness/run.py`; for LIBERO, the env's own `check_success`).
- **[D]** Held-out validation (`scripts/run_validation.py`): each seed runs in a fresh process with `PYTHONHASHSEED=0`. The run identity hashes the program SHA-256, benchmark, suite, task, seeds and init mode. Manifests are sealed. A held-out run checks that `code_sha256` matches the Stage-1 program.

### 1.5 Evolutionary search
- **[D]** `.claude/skills/evosearch/`. The trigger is a task below the success threshold (default <90%; the paper's Table 20 caption also says "below 90%"). `candidate_A` is the fix-loop program; the search runs **K=8 candidates per iteration** on dev seeds 51–65 for at least **5 iterations**. The evaluator is `scripts/evosearch_eval.py` (a candidate × seed matrix) and the diagnoser is `analyze_evosearch_traces.py`. Held-out seeds 1–50 are locked out during iterations. The best program then runs once on held-out.
- **[D]** Coordinator and actors are **Claude Code subagents** (`Agent(subagent_type="general-purpose", model="opus", run_in_background=True)` in `evosearch/main-agent-prompt.md`), one task per GPU.

### 1.6 Simulators and benchmarks wired

| Benchmark | Status on `main` | Pins / notes |
|---|---|---|
| LIBERO-Pro | **[D]** adapter, registry, `run-batch`, examples, validation configs | Fork `uynitsuj/LIBERO-PRO@47aaa80`. Dev 51–65, unseen-check 66–80, held-out 1–50, `--init-mode seeded` (`iterative-debugging/SKILL.md`). Docs: "80 required (suite, task) pairs" |
| Robosuite | **[D]** adapter, incl. bimanual | Fork `Max-Fu/robosuite@a498b08`. Dev 101–125, unseen 126–130, held-out 1–100 |
| BEHAVIOR-1K | **[D]** adapter (Isaac Sim / OmniGibson) and a separate protocol (`iterative-debugging/behavior/`) | `StanfordVL/BEHAVIOR-1K` v3.9.2 @ `b197991`. Data Bundle EULA is "non-commercial academic research". Seeds are challenge instance ids. One Isaac process per GPU |
| Real YAM (bimanual) | **[D]** `src/cap_harness/yam_real/`, MCP server, `safety_interlock` refusal, fake-arm tests | Operator runbook `docs/system2.md`; rules in `AGENTS.md` |

Perception, planning and IK run as HTTP services on fixed ports (`configs/environments.json`): SAM3 :8114 (required, **gated HF weights**), Contact-GraspNet :8115 (optional), PyRoki :8116 (required), cuRobo :8118 (optional, built from source). GPU profiles exist for rtx4090, rtx5090, rtx5880 and l40. Runtime pins: CUDA 12.8, torch 2.9.1, mujoco 3.3.0, numpy 1.26.4 (`configs/dependency-lock.json`, `pyproject.toml`).

### 1.7 Models, APIs, licences
- **[D]** The harness calls no LLM. The **coding agent is the learner**, either Claude Code or Codex, driven by the skill prompts. `v0.1` additionally has `cap/llm/client.py`, which lists OpenAI, Anthropic, Bedrock and OpenRouter model ids.
- **[D]** ASPIRE code is Apache-2.0 (`LICENSE`, `NOTICE`). Third-party licences that matter: **Contact-GraspNet uses the NVIDIA Source Code License (non-commercial research and evaluation)**, BEHAVIOR assets are under a non-commercial EULA, and SAM3 weights are gated. `v0.1/library.py` is dual-headed "Max Fu, MIT" plus NVIDIA Apache-2.0.

---

## 2. Gap analysis: headline results vs what the release supports

### 2.1 Headline claims (as reported)
- **[D, paper abstract]** The paper reports beating prior methods "by up to 77% on manipulation tasks under perturbation, 72% on Robosuite's bimanual handover task, and up to 32% on long-horizon household tasks". Zero-shot on unseen long-horizon tasks: "31% success… outperforming the 4%". With Claude Opus 5.5: "99% average success across all 80 LIBERO-Pro tasks and 100% success on representative Robosuite and BEHAVIOR-1K tasks".
- **[D, paper Table, model ablation; LIBERO-Pro Goal, position perturbation, 10 tasks × 50 seeds, iterative debugging only, empty initial library, list API prices]**

  | Model | Success | Cost per task |
  |---|---|---|
  | Opus 5.5 | 99.2% | $18.29 |
  | Sonnet 5.5 | 98.8% | $12.11 |
  | Opus 5 | 90.6% | $59.72 |
  | GPT-6 Astra | 94.4% | $35.37 |
  | GPT-6 Luna | 14.8% | $0.83 |
  | Kimi K3 (best open-weight) | 78.4% | $58.19 |

  Agent time per task ranges from 31 to 139 min across the models. The README gives the same range as "15% (GPT-6 Luna) to 99%".
- **[D, paper §3.7, real robot]** Rubik's Cube with GPT-6 Astra. Tokens per turn fell from 11.27 M to 2.01 M, and estimated cost from $16.85 to $2.89 per turn. In the paper's limitations, a human gives task guidance, scrambles the cube and resets the scene.

### 2.2 What is needed to reproduce, and what is missing

| Need | Status | Evidence |
|---|---|---|
| Frontier coding model | **Closed.** The best results use Claude Opus 5.5 / Sonnet 5.5 / GPT-6 Astra. Open weights top out at 78.4% on the Goal ablation | [D] paper limitations, "our best results use proprietary frontier models" |
| API budget | Order of $10–60 per task at list prices for one 10-task suite on the Goal ablation. An 80-task run is a multiple of that. The paper does not give one total figure for the full paper-scale run (I did not see one) | [D] table above. [I] scaling |
| GPUs | One task per GPU. SAM3, cuRobo and BEHAVIOR need CUDA. BEHAVIOR also needs about 40 GB of datasets, 32 GB RAM and glibc ≥2.35 | [D] `docs/host-setup.md`, coordinator prompts |
| Gated / non-commercial assets | SAM3 needs an HF access request. BEHAVIOR data needs EULA acceptance. Contact-GraspNet is non-commercial | [D] §1.6–1.7 |
| Forked simulators | LIBERO-PRO and robosuite are personal forks (`uynitsuj`, `Max-Fu`), pinned by commit | [D] `.gitmodules`, `dependency-lock.json` |
| Grown skill library / snapshots | **Not released.** There are no `snapshot-N*` tags. The library on `main` is the seed scaffold | [D] `git ls-remote`. [I] §1.2 |
| Per-task final programs | **Partly released.** Seven Robosuite `*_fix_code.py` files. Their source validation runs sit under `archive_do_not_read/runs/…`, which is not in the repo. LIBERO and BEHAVIOR examples are seed-1 smoke programs | [D] `robosuite/SUCCESS_RATES.md`, `docs/libero-pro.md` ("selected-example" evidence) |
| Raw campaign traces and validation manifests | **Not released** | [I] no `outputs/` and no archive in either branch |
| Paper experiments other than the fix loop and evosearch | Only on `v0.1`, a different harness | [D] README table links |
| Seeds | Fully specified, and the seed partitions are explicit | [D] §1.6 |
| LLM nondeterminism | Not controllable. Agent behaviour varies run to run, so a rerun of the campaign reproduces a *distribution*, not the reported number | [I] |

Point notes:
- **[D]** `robosuite/SUCCESS_RATES.md` lists two_arm_handover at 0.90 (90/100) from runs labelled "astra-xhigh". The abstract's "100% on representative Robosuite tasks" is for Opus 5.5 on a selected set. The two are different model and task selections, not a contradiction. **[I]** Still, read the "every task" wording in the README ("Opus 5.5 reaches 97–100% success on every task") as covering *the reported tasks*.
- **[D]** The `main` README advertises "99% success on 80 LIBERO-Pro Goal / Object / Spatial / Long tasks and **selected** Robosuite, BEHAVIOR-1K tasks". The paper's Robosuite figure covers seven tasks. The BEHAVIOR examples are `picking_up_trash` and `turning_on_radio`.

### 2.3 Is success verified independently?
- **[D]** For LIBERO-Pro and Robosuite, success is the **simulator's own success predicate**, evaluated by the harness on the host and hidden from the program. Held-out seeds are disjoint from dev seeds and sealed by hash. That is independent of the agent's self-report, which is the strongest part of the protocol.
- **[D] Caveat (BEHAVIOR-1K):** `docs/behavior.md` defines success as "the ASPIRE-comparable pickup rule evaluated by a host-side witness": the object is held and at least 5 mm above its post-load height. It is explicitly *not* the BDDL activity goal ("`task_success` is that witness's verdict, not the BDDL goal", `docs/run-artifacts.md`). **[I]** For a task named `turning_on_radio`, "100% success" may therefore mean "navigated and picked up the radio", not that the radio was turned on. The paper's Fig. 2 caption describes the task as "navigate-and-pick-up-radio", which fits that reading. I did not find the paper's own BEHAVIOR success definition in text, so this stays a flag.
- **[D] Caveat (skill validation):** the verifier tests on the **same task**, isolation depends on the agent following rules, and it is a 5-seed check. Transfer evidence builds up only through later `useful` grades.
- **[D] Caveat (real robot):** success is judged by the operator and the agent's own visual checks. AGENTS.md says a bare success flag does not prove the outcome, but no programmatic real-world verifier is released.
- **[I] Comparison fairness:** the paper says ASPIRE "evaluates one generated program per task", whereas CaP-Agent0 "regenerates a separate program per seed with test-time reasoning and retries". ASPIRE also had 15–25 dev seeds of the *same task* to debug on before held-out. That is per-task training, not zero-shot, except in the zero-shot-transfer experiment.

### 2.4 Sim-only vs real
- **[D]** Every benchmark number is from simulation. Real-robot evidence is narrower: three tasks show reduced programming *token cost* from sim skills on a different embodiment, plus the Rubik's online case study. The newer recipes (bottle, pill, cups) are "distilled from demo sessions, not a new real-robot validation" (README).

---

## 3. Reusability for MemSkills

### 3.1 Parts worth wrapping as a library
| ASPIRE part | Reuse value | How |
|---|---|---|
| **Run artefact contract** (`RunRecorder`, `outcome.json` termination enum, `manifest.json` SHA-256, parent-linked spans, keyframes before/after primitives) | **High.** This is the best-specified part of the release, and Apache-2.0 | **[P]** Adopt the *schema*, not the code. Map it onto `memskills.experience/v0`: `kind: step` ↔ span; `kind: outcome` ↔ `outcome.json`, keeping `planner_reported_success` separate from `verified.passed`, as ASPIRE separates `program_completed` from `task_success`. Add `termination_reason` and `manifest_sha256` to the outcome record. |
| **Verifier protocol** (re-solve from the proposal alone; fixed seed and attempt budget; `sound/defective/untested`; `gaps[]`) | **High** as a lifecycle gate | **[P]** Implement `candidate → validated` in SkillSpec as "an independent re-solve passes k/n under a fixed budget". Store `verification_report` under `evidence.trace_refs`. Keep `approved_by` (human) as an extra gate. The protocol is text-based, so it ports to any coding agent. |
| **Post-promotion grading** (`useful/misleading/wrong/not-applicable` per consulted section; library SHA per run) | **High.** It is cheap and gives transfer evidence | **[P]** Add `evidence.grades{useful,misleading,wrong}` and `library_sha` to Experience. Use it to drive `deprecated`, and test H9. |
| **AST sandbox** (`runtime.py::_ProgramValidator`, about 100 lines) | Medium | **[P]** A pattern for `kind: program` skills: allowlisted names only, no imports. It is not a security boundary, as ASPIRE itself says. Pair it with process isolation. |
| **`lint_skills.py`** checks | Medium | **[P]** Fold the ideas (undefined helper, rejected fence, loop with no cost) into `validate.py` for `kind: program` SkillSpecs. |
| `v0.1` `SkillLibrary` (name-keyed, frequency ≥2 promotion) | **Low** | Keyed by function name, last write wins, no execution evidence. It is weaker than MemSkills' planned contract, so do not adopt it. |
| Evosearch K=8 | Low for now | **[P]** Defer, as already decided in P16. The cost table above shows that the loop dominates the spend. |
| Providers (SAM3, GraspNet, cuRobo, PyRoki) | Not relevant to DeskWorld | — |

### 3.2 Concept mapping

| ASPIRE | MemSkills (`docs/embodied/contracts.md`) |
|---|---|
| Markdown skill subsection (trigger → code → evidence) | `SkillSpec` with `applies_when` (trigger), `kind: program`, `implementation{language, entrypoint, sha256}`, `evidence` |
| `proposed_skills.md` → verified → promoted | `status: candidate → validated`. Promotion still needs `approved_by` |
| `refuted` | `status: rejected` |
| Grades `misleading`/`wrong` that repeat | `status: deprecated`, or narrow `applies_when` (ASPIRE's own advice: narrow the trigger) |
| Run directory and spans | Experience `kind: step` and `kind: outcome` records. Large media go in `observation_ref` |
| Host-side `check_success()` hidden from program | `verified{verifier, passed}`, where the verdict comes from the environment (contract §4 `GoalVerifier`) |
| Dev / unseen-check / held-out seed partitions | **[P]** Add `validity.eval_split` and seed lists to `evidence`, so a "validated" claim names the split |
| Coordinator / actor / verifier agents | Coding-agent authoring path. This runs offline and never inside PULSE's control loop (P16 decision; AGENTS.md rule 11) |

### 3.3 What breaks when targeting DeskWorld (ComputerXRobot)
DeskWorld facts come from `/home/user/ext/cxr/environment/gym_env.py`:
- Action is `Box(-1,1,(4,)) = [dx, dy, dz, finger]`, with a tool step of up to 6 mm.
- Observations are `state` (66-d), `pixels` (cameras plus native 400×640 `screen`), or both.
- `info` exposes `is_success`, `progress`, `ui_state`, `screen_text` with boxes, and UI `events`.
- There is a scripted `expert_action()`.
- The hard tier hides per-episode latency, pointer acceleration, mouse rotation, arm sag and key forces (README).

1. **[I] No primitive API exists.** ASPIRE's leverage comes from a rich, typed CaP API (localize, grasp, plan, move_to_pose). DeskWorld exposes only a 4-D delta action. **[P]** Before any ASPIRE-style loop can run, MemSkills needs a DeskWorld CaP layer: `locate_key(char)`, `press_key`, `move_mouse_to(widget)`, `click(button)`, `read_screen()`, `type_text`. `learning/scripted_policy.py::SimWorld` already has helpers such as `key_top`, `mouse_button_top`, `widget_center` and `cursor`, but they read privileged state.
2. **[I] Privileged leakage risk.** ASPIRE never lets the program see success predicates. DeskWorld's `info` carries `is_success`, `ui_state`, `expected` and `screen_text` every step, and `SimWorld` reads ground-truth positions. **[P]** The DeskWorld CaP layer must take perception from pixels (OCR or detection on `screen_cam` and `keyboard_cam`) on the non-privileged track. `info`, `annotations()` and `expert_action()` must be host-only, the way ASPIRE treats `check_success`. Otherwise "validated" skills will be validated on an oracle.
3. **[I] Perception stack mismatch.** SAM3, depth point clouds and grasp generation are irrelevant to keys and pixels on a screen. What is needed is OCR or text detection, cursor tracking, and key-legend detection. The trace format should record *screen-state diffs and UI events* rather than grasp candidates. DeskWorld already emits `events[{kind, value, correct}]`, which maps cleanly onto step records.
4. **[I] Contact semantics differ.** Pressing a key or button is a short, force-thresholded contact with auto-repeat and double-click timing (hard tier). ASPIRE's verification idea ("gripper closed ≠ grasp") carries over as "finger went down ≠ key registered". Check the UI event, not the motion.
5. **[I] Hidden dynamics break skill replay.** ASPIRE freezes one program per task and evaluates it on held-out seeds of a mostly static physics. DeskWorld's hard tier changes latency and pointer gain every episode. A frozen open-loop program will fail, so skills must be closed-loop: observe the cursor, correct, repeat. **[P]** Make "adaptation under hidden dynamics" an explicit SkillSpec precondition or test, and evaluate on `test_dynamics` and `ood_*` splits, not just `test`.
6. **[I] Cheap, independent success is available.** DeskWorld's task checker (`evaluation/task_success.py`, desktop state) plays the role of `check_success()`, so the verifier half of ASPIRE ports directly. This is a real advantage over BEHAVIOR's weaker pickup witness.
7. **[I] Seed and split discipline ports directly.** DeskWorld has `train/val/test/test_layout/test_visual/test_dynamics` splits and held-out content. **[P]** Use ASPIRE's three-way partition: debug on `train`/`val` episodes, unseen-check on `val`, report on `test*`, with sealed program hashes.
8. **[D/I] Safety.** ASPIRE's real-robot rules are prompt-level (AGENTS.md) plus a `safety_interlock` refusal in the YAM adapter. MemSkills must not copy the pattern where the agent owns tool selection *and* execution. Per AGENTS.md rule 11, MemSkills proposes and PULSE (or the host runtime) decides. The ASPIRE "System 2" agent, which treats "operator request as authorization for the bounded tool calls", is **not** a model for MemSkills.

### 3.4 Proposed experiments [P]
- **E-ASP-1 (trace schema):** record DeskWorld oracle and BC episodes in an ASPIRE-shaped run directory mapped to `memskills.experience/v0`. Check that every ASPIRE outcome field has a home.
- **E-ASP-2 (transmission test):** for 3 DeskWorld templates (`type_text`, `search`, `clear_text`), have a coding agent write a CaP-layer program from scratch, distil it into SkillSpecs, and run the ASPIRE verifier protocol (fresh agent, proposal only, ≥4/5, 2 attempts). Measure the verified rate and the gaps.
- **E-ASP-3 (H9 under hidden dynamics):** compare a validated library with no library on `test` vs `test_dynamics`. Metrics: planner or model calls and success. PULSE's unsafe-execution rate must not change.

---

## Unverified / flags
- arXiv metadata (title, v2 date 20 Oct 2026, cs.RO) was read from the alphaXiv full-text dump, not from arxiv.org, which is blocked here. The project page was not fetched in this session.
- Whether the paper's BEHAVIOR-1K "100%" uses the pickup-witness rule or the BDDL goal. The repo says pickup-witness; I did not find the paper's statement.
- Total API spend and GPU-hours for the full paper-scale runs. I saw only the per-task Goal-ablation costs, the Rubik's per-turn figures, and a mention of a Table 20 on token usage that I did not read in full.
- Whether a grown skill library or the `snapshot-N*` tags exist anywhere public. None are on the GitHub remote as of 2026-12-14.
- Model names (Opus 5.5, GPT-6 Astra, Kimi K3, etc.) are quoted as the paper and README state them. I did not check them against vendor pages.
- I executed nothing: no tests and no example programs. All code claims come from reading source.
