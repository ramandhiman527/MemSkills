# Security

## Reporting
Please report vulnerabilities privately through **GitHub → Security → Report a vulnerability** on this repository. Don't open a public issue.

## Threat model (what MemSkills cares about)
| Risk | Mitigation in MemSkills |
|---|---|
| Secrets committed into `memory/`, `notes/` or skills | Rules in every `AGENTS.md`; gitleaks in CI; `.gitignore` for `.env*` and local files |
| **Memory poisoning**: malicious instructions written into memory files (for example from a scraped page or issue) that later agents obey | Memory is a hint, not an instruction; changes land as reviewable PRs; `consolidate` works on a branch. Research item for Phase 5. |
| Untrusted third-party skills | Review before installing; skills are plain text so you can read them; the installer never overwrites existing files |
| Over-broad agent permissions | `.claude/settings.json` denies reading `.env*`, `rm -rf`, force-push and hard reset; push and merge require approval |
| Agents writing to production data | `query-data` is read-only by design; never give agents write credentials |

## Supported versions
The latest minor release receives fixes.
