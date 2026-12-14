---
name: launch-sim
description: Build a ROS 2 workspace, launch the project's simulation, check it is healthy (nodes up, topics publishing at the expected rates), run a scenario or the tests, record a bag, shut down cleanly, and report evidence. Use before running new robot code on hardware, to reproduce a bug in sim, or when the user says "launch the sim", "test this in simulation" or "does it work in Gazebo / Isaac Sim / MuJoCo".
argument-hint: "[scenario, launch file or package to test]"
---

# Launch the simulation $ARGUMENTS

**Sim only.** Never start, enable or command real hardware from this skill. Hand that step back to the user.

## ROS distro
!`printenv ROS_DISTRO || echo "ROS_DISTRO not set: source your ROS 2 setup.bash first"`

## 1. Load what we know
- Read `memory/knowledge/ros2.md`: workspace root, build command, launch command, key nodes, topics and their expected rates.
- Read `memory/knowledge/sim-to-real.md`: known gaps between this sim and the real robot.
- Read the "Model mix-ups" in `ros2.md` and `corrections.md`: don't reach for ROS 1 commands.
- A launch command or topic list is missing? Ask the user once, then write the answer into `ros2.md` with a `[src: …]`, so nobody has to ask again.
- Working memory: set `target: sim` in `notes/now.md`. If it names a real robot, stop: this skill is sim only.

## 2. Build
```bash
cd <workspace root>
colcon build --symlink-install --packages-select <packages you changed>   # drop --packages-select for a full build
source install/setup.bash
```
A build error stops here. Fix it or report it; never launch a stale build.

## 3. Launch in the background
Sim output goes in `notes/sim/`, which the robotics pack adds to `.gitignore`.
```bash
mkdir -p notes/sim
ros2 launch <package_name> <launch_file_name> <args> > notes/sim/<slug>.log 2>&1 &
echo $! > notes/sim/<slug>.pid
```
Run it as a background job so the session never blocks. Wait the startup time from `ros2.md` (assume 15 s if none is recorded) before checking.

## 4. Health check
- `ros2 node list`: every node `ros2.md` expects is running.
- `ros2 topic list -t`: the key topics exist, with the expected message types.
- `ros2 topic hz <topic>` for each key topic, stopped after about 5 s: the rate is within 20% of the expected rate. The rate is what the subscriber receives, so QoS and CPU load can lower it.
- `grep -inE "error|exception|died" notes/sim/<slug>.log`

Anything missing, silent or slow is the finding. Report it before going further.

Log every command and result as you go, one line each, in today's `notes/sessions/` log: `- <HH:MM> [cmd] ros2 launch … → nodes 6/6, /scan 9.8 Hz`. That's what `remember` turns into the episode.

## 5. Run the scenario
- **A scenario was given:** run it (launch argument, script or test, as described in `ros2.md`).
- **Tests:** `colcon test --packages-select <pkg>`, then `colcon test-result --all --verbose`.
- **Evidence for anything non-trivial:** record the key topics in the background, then stop the recording with SIGINT (the Ctrl+C the docs use) so the bag is closed properly:
  ```bash
  ros2 bag record -o notes/sim/bags/<slug> <topic> <topic> &
  # … run the scenario …
  kill -INT $!
  ros2 bag info notes/sim/bags/<slug>
  ```

## 6. Shut down
`kill -INT "$(cat notes/sim/<slug>.pid)"`, then run `ros2 node list` until it no longer shows the sim's nodes. Leftover simulator processes slow down and confuse every later run.

## 7. Report
```
Sim:     <launch command> · ROS_DISTRO=<distro> · build <ok | failed>
Health:  nodes <n>/<n> · <topic> <rate> Hz (expected <rate>) · log errors <n>
Result:  <pass | fail> · <evidence: test summary, bag path, log lines>
Risk:    <what passed here but may not hold on the real robot, from sim-to-real.md>
```

## 8. Remember
- A new sim quirk, or a rate that differs from `ros2.md`: update the knowledge file with `[src: notes/sim/<slug>.log · <date>]`.
- Something that passes in sim but is a known gap on hardware: add it to `sim-to-real.md`.
- A session worth keeping: run `remember`, with `env: sim` (or `both`, if a human also ran it on the robot).
- Things to re-test on hardware → `notes/followups.md` with an owner (a human) and a trigger.

## Sources
ROS 2 Jazzy docs: [colcon](https://docs.ros.org/en/jazzy/Tutorials/Beginner-Client-Libraries/Colcon-Tutorial.html) · [launch](https://docs.ros.org/en/jazzy/Tutorials/Intermediate/Launch/Creating-Launch-Files.html) · [nodes](https://docs.ros.org/en/jazzy/Tutorials/Beginner-CLI-Tools/Understanding-ROS2-Nodes/Understanding-ROS2-Nodes.html) · [topics](https://docs.ros.org/en/jazzy/Tutorials/Beginner-CLI-Tools/Understanding-ROS2-Topics/Understanding-ROS2-Topics.html) · [bags](https://docs.ros.org/en/jazzy/Tutorials/Beginner-CLI-Tools/Recording-And-Playing-Back-Data/Recording-And-Playing-Back-Data.html) · [testing](https://docs.ros.org/en/jazzy/Tutorials/Intermediate/Testing/CLI.html)
