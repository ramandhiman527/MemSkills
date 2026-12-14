# Contributing

Thanks for helping. MemSkills is a toolkit and a research project, so contributions can be code, docs, compatibility reports or papers.

## Branches
```
main      ← releases only (tagged vX.Y.Z)
develop   ← integration: open PRs here
feat/*  research/*  memory/*  docs/*  fix/*   ← your work
```

## Before you open a PR
```bash
python3 scripts/validate.py                     # must pass
bash -n install.sh && ./install.sh --project "$(mktemp -d)" --agents all >/dev/null
```
- Added, renamed or removed a skill? Update the **README skills table**, **CHANGELOG (Unreleased)**, and `templates/project/AGENTS.md` if it's user-facing.
- Changed agent behaviour or paths? Update `docs/agents/README.md` **and** `memory/knowledge/agent-compatibility.md`, citing the source and date.
- Changed the memory format? Update `docs/memory-architecture.md` and bump its version line.

## Writing a skill
- Folder: `.agents/skills/<verb-noun>/SKILL.md`. The folder name equals `name`.
- `description` ≤ 1024 characters. Lead with the use case, then the trigger phrases.
- Plain markdown steps that work in any agent. Claude-only frontmatter (`effort`, `allowed-tools`…) is fine as an extra.
- Dynamic `` !`cmd` `` lines must end with `|| echo "<fallback>"`.
- Give it a clear stop condition and a short report format.

## Writing a pack
A pack is for skills and memory that only one kind of project needs (robotics, say), so the core install stays general. Layout, all optional:
```
templates/packs/<name>/
├── README.md                      what it adds (not installed)
├── .agents/skills/<skill>/SKILL.md
├── memory/knowledge/<topic>.md    templates with <placeholders>; listed in the user's INDEX on install
├── AGENTS.snippet.md              appended to AGENTS.md; its first line must be a unique heading
└── gitignore                      lines appended to .gitignore
```
Pack skills follow the same rules as core skills, and get a row in the README **Packs** table. Add an installer smoke test for the pack in `.github/workflows/validate.yml`.

## Compatibility reports
Use the *Agent compatibility report* issue template: agent, version, OS, what loaded, what didn't. These move agents from ❓ to ✅.

## Research contributions
- Papers: use the `add-paper` skill or the *Paper* issue template. Links must be verified; no citations from memory.
- Experiments: use the *Experiment proposal* template and follow `research/experiments/README.md`.

## Code of conduct
Be kind, be specific, assume good faith. Critique ideas, not people.
