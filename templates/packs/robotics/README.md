# Robotics pack

Memory and a skill for coding agents working on ROS 2 robot software. It helps them remember hardware quirks, test in sim before hardware, and record what sim can't show.

```bash
./install.sh --project ~/code/my-robot --pack robotics
```

| Adds to your project | What it is |
|---|---|
| `.agents/skills/launch-sim/` | Skill: build, launch the sim, health-check nodes and topic rates, run a scenario, record a bag, report |
| `memory/knowledge/ros2.md` | Workspace, build and launch commands, nodes, topics and expected rates |
| `memory/knowledge/hardware.md` | Limits, calibration, quirks, safety |
| `memory/knowledge/sim-to-real.md` | Where the sim differs from the real robot |
| `AGENTS.md` section | Rules: sim before hardware; agents never run code on the real robot |
| `memory/INDEX.md` lines | So `recall` finds the three knowledge files |
| `.gitignore`: `notes/sim/` | Sim logs and bags stay out of git |

Like the rest of MemSkills it never overwrites a file, and it's safe to re-run.

## After installing
1. Fill the `<placeholders>` in the three knowledge files. Start with `ros2.md`, because `launch-sim` needs it.
2. Set each file's `verified:` to today once it's true.
3. Ask your agent to "launch the sim", or run `/launch-sim`.

Works with any simulator that starts from `ros2 launch` (Gazebo, Isaac Sim, MuJoCo, Webots). Commands follow the ROS 2 Jazzy docs; see the skill's Sources section.
