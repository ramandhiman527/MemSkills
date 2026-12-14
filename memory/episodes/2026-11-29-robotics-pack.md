---
type: episode
topic: robotics-pack
summary: Added opt-in packs (install.sh --pack) and a robotics pack with the launch-sim skill and ROS 2 memory templates
verified: 2026-11-29
sources: [install.sh, templates/packs/robotics/, scripts/validate.py]
agent: Claude Code (Opus 5.5)
---
## Goal
Make MemSkills useful for robotics repos without adding robotics-only skills to everyone's core install.

## Outcome
Shipped on `feat/robotics-pack`, stacked on `feat/memory-index-checks` (PR #2). `--pack robotics` adds `launch-sim`, three knowledge templates (listed in INDEX, Stats bumped), an AGENTS.md section and `notes/sim/` in `.gitignore`. Re-runs change nothing. `validate.py` checks pack skills, and CI smoke-tests the pack.

## What worked
- Packs under `templates/packs/<name>/` that mirror the project layout, so `copy_tree` and `copy_dir` do most of the work.
- Reading the ROS 2 docs' source from GitHub (`ros2/ros2_documentation`, branch `jazzy`) with `gh api`.

## What failed and why
- docs.ros.org sits behind bot protection (Anubis), so WebFetch can't read it. Use the GitHub source instead.
- `--once` is documented for `ros2 topic pub`, not `ros2 topic echo`, so the skill doesn't use it.
- The validator only checks `!` lines that start with ``!` ``. A mid-line dynamic command would skip the fallback check.
- Under `bash -e`, a line `! cmd` never fails the step unless it's the last line. Use `if cmd; then exit 1; fi`.

## Lessons
- Domain-specific skills belong in a pack, not in `.agents/skills/`.
- A pack that adds knowledge files must also add INDEX lines, or `recall` never finds them.

## Follow-ups
- Make the `!` fallback check match dynamic commands anywhere in a line.
- More robotics skills: `analyze-rosbag`, `tune-controller`.
