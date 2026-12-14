# sessions/ (session memory)

One append-only log per working session: `YYYY-MM-DD-<slug>.md`. It's the raw record that `remember` turns into an episode. Git ignores these logs (only this README is committed), so they can be noisy.

```markdown
---
type: session
started: 2026-11-29
distilled: no        # remember sets this to the episode file it wrote
---
- 14:02 [goal] Fix the odometry drift on the AMR
- 14:10 [cmd] colcon build --packages-select amr_base → ok
- 14:31 [fail] raising the wheel-radius param didn't help: drift is in the IMU fusion
- 14:50 [decision] switch EKF to 2D mode, because the robot never leaves the floor
- 15:20 [hw] human ran robot.launch.py on robot-a @ a1b2c3d → drift 4 cm/10 m (was 30)
- 16:05 [end] prompt_input_exit · 3 files changed
```

Tags: `goal` · `cmd` (command and result) · `result` · `fail` (what didn't work, and why) · `decision` (and why) · `hw` (anything done on real hardware: who ran it, which robot, which commit, what happened) · `compact` · `end`.

Rules
- Append, never rewrite. One line per event and keep it short.
- Log failures: they're the most valuable lines.
- `python3 memory/lint.py` warns about logs older than a day that haven't been distilled.
- In Claude Code, hooks add the `[compact]` and `[end]` lines for you. Other agents add them by hand.
