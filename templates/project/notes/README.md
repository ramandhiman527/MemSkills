# notes/

Working, session and prospective memory for agents and humans. Plain markdown, committed to git (except `sessions/` and `sim/`), so any session, agent or teammate can pick up the thread.

| File | Written by | Purpose |
|---|---|---|
| `now.md` | every agent, every step | **Working memory**: the current goal, step, target (sim or robot), verified results. Re-read after each step and after compaction |
| `sessions/<date>-<slug>.md` | every agent, hooks | **Session memory**: append-only log, distilled by `/remember`. Git-ignored |
| `plan-<slug>.md` | `/plan-first`, `/orchestrate` | Plan + verification per step |
| `climb-<slug>.md` | `/hill-climb` | Baseline and iteration log |
| `context-<date>.md` | `/sync-context` | Weekly brief from GitHub and connectors |
| `feedback/clusters.md` | `/cluster-feedback` | Ranked user-feedback themes |
| `followups.md` | any skill | **Prospective memory**: items with `when:` / `changed:` triggers; `python3 memory/lint.py --due` lists what's due. Tag `[loop-ok]` to let `/loop` pick one up |
| `rules-changelog.md` | `/update-rules` | Why each rule in AGENTS.md exists |
| `parked/<slug>.md` | `/unstick` | Tasks to retry when a new model ships |

Rules
- Update the relevant note after each PR.
- No secrets and no customer personal data here: this folder is public if the repo is.
- Delete plans once shipped; the PR is the record.
