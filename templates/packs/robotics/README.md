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
| `AGENTS.md` section | `[safety]` rules (sim before hardware; agents never run code on the real robot; limits need a source), plus `[hw]` logging of real-robot runs |
| `memory/INDEX.md` lines | So `recall` finds the three knowledge files |
| `.gitignore`: `notes/sim/` | Sim logs and bags stay out of git |

Like the rest of MemSkills it never overwrites a file, and it's safe to re-run.

## How each memory type covers robotics
| Memory | In this pack |
|---|---|
| Working | `notes/now.md` `target: sim \| <robot>`; `launch-sim` refuses a real robot |
| Session | `[cmd]` lines for sim runs, `[hw]` lines for every real-robot run (who, robot, commit, result) |
| Semantic | `hardware.md` limits with `[check: config/... contains "..."]`, so config drift fails the lint |
| Episodic | `env: sim \| real \| both` and `robot:`; `recall` never treats sim results as hardware evidence |
| Procedural | `launch-sim`, and `[safety]` rules agents can tighten but never loosen |
| Prospective | Calibration and maintenance in `notes/followups.md` with `when:` / `changed: config/**` triggers |
| Parametric | "Model mix-ups" in `ros2.md`: ROS 1 habits (catkin, `devel/`) models carry into ROS 2 |
| Cache | Logs and bags in `notes/sim/`, git-ignored; rebuild summaries from the bag, never trust a stale one |

## After installing
1. Fill the `<placeholders>` in the three knowledge files. Start with `ros2.md`, because `launch-sim` needs it.
2. Set each file's `verified:` to today once it's true.
3. Ask your agent to "launch the sim", or run `/launch-sim`.

Works with any simulator that starts from `ros2 launch` (Gazebo, Isaac Sim, MuJoCo, Webots). Commands follow the ROS 2 Jazzy docs; see the skill's Sources section.
