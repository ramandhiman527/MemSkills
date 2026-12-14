# Security review and PR register

Last updated: 2026-12-02. Evidence base: `develop` at `338abdb` and the heads of PRs #2, #3, #4 fetched with `git fetch origin pull/N/head`. Every statement below is tagged **[verified]** (checked against code, git or a command run on this date), **[not verified]**, or **[proposed]**.

## 1. Authentication architecture

**There is none. [verified]** MemSkills is a kit of Markdown skills, templates and three small scripts. On `develop` (80 tracked files):

- The only executable files are `install.sh`, `scripts/doctor.sh`, `scripts/validate.py`, `.claude/hooks/format.sh`. No server, no HTTP handler, no database, no dependency manifest (`package.json`, `requirements*`, `pyproject.toml`, `go.mod`).
- `git grep -nE 'jwt\.|verify_token|createSession|express-session|passport\.|OAuth2|bcrypt|argon2|Authorization:'` outside `docs/` and `research/` returns nothing. The broader word search for `session|login|password|token` matches only prose (for example the *session* memory type, and a `.env` deny rule).
- There are therefore no sessions, access or refresh tokens, login flows or authorization checks to document, and none are described here. Writing an authentication design for this repo would be invention.

**What does exist, and is the repo's real security surface [verified]:**

| Surface | Where | Control |
|---|---|---|
| Agent permissions | `.claude/settings.json` L34-47 | `ask` for `git push`, `gh pr merge`; `deny` for reading `.env`/`.env.*`, `rm -rf`, force-push, `reset --hard` |
| Secrets in git | `.github/workflows/validate.yml` L46-49 | `gitleaks/gitleaks-action@v2` runs on every PR and push to `main`/`develop` |
| Installer | `install.sh` | Never overwrites existing files; `--pack` names validated against `^[a-z0-9-]+$` and an existing directory (PR #3, L37) |
| Memory as untrusted input | `SECURITY.md` threat model | Memory is a hint, not an instruction; changes land as reviewable PRs |
| Vulnerability reporting | `SECURITY.md` | GitHub private vulnerability reporting |

**Identity and access on GitHub (the only "auth" in practice):** the repo is public and owned by `ramandhiman527`. Branch-protection and required-check settings could not be read: the session's GitHub integration returns 403 `Resource not accessible by integration` for the collaborators endpoint, review submission and PR creation. **[not verified]**: whether `main`/`develop` are protected, and whether CI is a required check.

## 2. PR register

Author of all open PRs: GitHub user `Anurag9Dhiman` (commits authored as "Anurag Dhiman"). A GitHub user search for "Anurag Dhiman" returns nine accounts; this one is the only one with PRs on this repo. **[assumption: this is the intended person.]**

PRs #2, #3 and #4 form a **stack**: each head contains the previous PR's commit. All three target `develop`. Merge order must be #2, #3, #4.

| PR | Head SHA | Purpose | Verdict | Merge status |
|---|---|---|---|---|
| [#1](https://github.com/ramandhiman527/MemSkills/pull/1) | `2752a61` | v0.1.0 foundation (by `ramandhiman527`, not in scope of the Anurag review) | merged to `main` as `338abdb` | merged **[verified]** |
| [#2](https://github.com/ramandhiman527/MemSkills/pull/2) | `c63aee7` | `validate.py` checks `memory/INDEX.md` against memory files (`check_memory` L182, `check_index` L213, `as_date` L170) | no findings | **open, not merged** |
| [#3](https://github.com/ramandhiman527/MemSkills/pull/3) | `b16c91b` | Opt-in packs (`install.sh --pack`, `install_pack` L76) and a robotics pack with `launch-sim` | no findings | **open, not merged** |
| [#4](https://github.com/ramandhiman527/MemSkills/pull/4) | `78c262b` | Memory Model v0.2: eight memory types, `memory/lint.py`, Claude Code hooks, 23 unit tests | 1 Low finding (F-1) | **open, not merged** |

### Verification performed (2026-12-02) **[verified]**
For each PR head in a clean worktree: `python3 scripts/validate.py` → 0 errors, 0 warnings; `bash -n install.sh`; `shellcheck -S warning` (the level CI uses) clean; installer into a fresh git repo exits 0 and a second run adds nothing. For #4 additionally: `python3 -m unittest discover -s scripts -p "test_*.py"` → 23 tests OK; the "Memory hooks smoke test" CI steps run by hand pass. A simulated `--no-ff` merge of #2 → #3 → #4 onto `develop` has no conflicts, and the result is tree-identical to #4's head and passes all of the above.

Not run: `gitleaks` (binary download was blocked in this environment; `git grep` secret patterns over the history were clean earlier). macOS and Windows behaviour is untested.

### Why nothing was merged
1. **No CI has run on any of the three PRs [verified]:** `check_runs` is empty and the combined status is `pending` for each head. These are fork PRs; a maintainer probably has to approve the workflow run first **[not verified]**. Local replay is not a substitute for the required check.
2. **The session's integration cannot submit reviews or merge [verified]:** `pull_request_review_write` returned `Resource not accessible by integration` for #2, #3 and #4, so no GitHub review exists. The review text was prepared and is recorded in section 3.

### Review findings

| ID | PR | Severity | Finding | Evidence | Status |
|---|---|---|---|---|---|
| F-1 | #4 | Low | Hook log-line injection: `field()` (`.claude/hooks/memory.sh` L14) returns JSON values unescaped, and `log end "$(field reason) …"` (L54) writes them into `notes/sessions/*.md` (L34). A value containing a newline forges extra `[end]` lines. | Reproduced: `{"reason":"x\n- 00:00 [end] forged"}` yields two `[end]` lines for one event. Value comes from Claude Code and the file is git-ignored, hence Low. | Fix written and tested, **not merged** (see F-1 fix) |
| I-1 | #4 | Info | `install.sh` never overwrites `.claude/settings.json`, so existing installs do not get the new hooks. Documented in the PR body. | PR #4 "Notes for the reviewer" | Accepted |
| I-2 | all | Info | `shellcheck` default severity reports SC2015 (info) in `scripts/doctor.sh` L48. Pre-existing on `main`; CI uses `-S warning`, so it does not fail. | `shellcheck install.sh scripts/doctor.sh` exits 1 on `main`; with `-S warning` exits 0 | No action |

Checked and found sound (#4): the `[check: …]` fact-check sandbox resolves the path with symlinks followed and then requires it to be inside the repo (`templates/project/memory/lint.py` L219, L239-241); only `exists` and `contains` are supported; the `git()` helper uses a fixed argv list with no shell (L98-105).

### F-1 fix
`docs/reviews/0001-hook-newline-fix.patch`: `git format-patch` output against PR #4's head. It pipes both `field()` branches through `tr '\r\n' '  '` and adds a regression assertion to the "Memory hooks smoke test" step in `.github/workflows/validate.yml`. Red/green **[verified]**: the extracted workflow step run under `bash -e` exits 1 with PR #4's hook and 0 with the fix. `shellcheck -S warning` and `bash -n` are clean. The assertion uses `if … then exit 1; fi` because a mid-script `! cmd` never fails a `bash -e` step (a lesson recorded in PR #3's own episode). Apply after #4 merges: `git am docs/reviews/0001-hook-newline-fix.patch`.

## 3. Review text prepared for GitHub (could not be posted)
- **#2: approve.** Reviewed `check_memory`/`check_index` in full; no correctness or security issues; the one-day UTC slack on `date.today()` is correct. Merge when CI is green.
- **#3: approve.** Contains #2's commit plus `b16c91b`. `--pack` validated before use; installer idempotent; `launch-sim` is sim-only and hands hardware steps to a human. Merge after #2, when CI is green.
- **#4: approve with F-1.** All checks above pass; F-1 is non-blocking and fixed by the patch. Merge after #2 and #3, when CI is green.

## 4. Next tasks (prioritised)

| # | Priority | Task | Depends on | Acceptance criteria |
|---|---|---|---|---|
| 1 | P0 | Approve and run the workflow on PRs #2-#4 (fork-PR approval) and confirm all required checks pass | repo owner | A check run exists for each head SHA; `validate` job and gitleaks are green |
| 2 | P0 | Merge #2 → #3 → #4 into `develop`, in order, with merge commits | 1; review submitted from an account with write access | `develop` contains `78c262b`; `git log --first-parent develop` shows three merge commits; `validate.py` and the unit tests pass on the merged head |
| 3 | P1 | Apply `docs/reviews/0001-hook-newline-fix.patch` after #4 lands | 2 | `.claude/hooks/memory.sh` flattens newlines; the CI hook step contains the forged-line assertion and passes |
| 4 | P1 | Read and record the real branch-protection settings for `main` and `develop`; require the `validate` check and one review | repo owner | Settings screenshot or `gh api repos/ramandhiman527/MemSkills/branches/develop/protection` output stored in this file |
| 5 | P1 | Give the review integration pull-request write permission, or do reviews and merges with an owner token | repo owner | `pull_request_review_write` and `merge_pull_request` succeed on a test PR |
| 6 | P2 | Port the `[check: …]` sandbox and hook behaviour into the TypeScript `memskills lint` (Phase 2) with the same traversal and injection tests | 2 | Parity tests: `../../etc/passwd`, `$(touch pwned)`, forged log lines all rejected |
| 7 | P2 | Test installer and hooks on macOS and Windows (`date`, `sed -i`, `find` differ) | none | CI matrix or a documented manual run with results |
| 8 | P2 | Run gitleaks locally or in CI and keep the result | none | Gitleaks report with 0 findings referenced from this file |
| 9 | P3 | If a server component (for example a hosted `memskills` service) is ever added, write its authentication design first (see the `auth-and-authorization` checklist: authN mechanism, authZ model, enforcement point, fail-closed, audit log) | product decision | A design doc exists before any endpoint is merged |

## 5. Phases
- **Phase 1, v0.1 ✅ (2026-11-29):** foundation; merged as PR #1 (`338abdb`). Evidence: `CHANGELOG.md` 0.1.0, `ROADMAP.md`.
- **Phase 2, v0.2 ⏳:** memory automation. PRs #2-#4 deliver part of it (INDEX checks, packs, memory types, hooks) and are **reviewed but not merged**. The TypeScript CLI, weekly consolidate task, DeepSeek/Prime path verification and macOS/Windows testing are **not started**. Nothing in Phase 2 is complete.
