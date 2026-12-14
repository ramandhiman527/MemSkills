---
type: knowledge
topic: ros2
summary: ROS 2 workspace, build and launch commands, key nodes and topics with expected rates
verified: <YYYY-MM-DD>
sources: [<package.xml, launch files, PRs>]
---

Used by `launch-sim`. Keep every line checkable; end each fact with `[src: <file | PR | URL> · YYYY-MM-DD]`.

## Workspace
- ROS 2 distro: <e.g. jazzy>
- Workspace root: <e.g. ~/ros2_ws>
- Build: `<colcon build --symlink-install>`
- Packages we own: <pkg_a, pkg_b>

## Launch
- Sim: `<ros2 launch my_robot_bringup sim.launch.py world:=warehouse>`
- Startup time before topics are live: <e.g. 15 s>
- Real robot: `<ros2 launch my_robot_bringup robot.launch.py>`. Humans run this, never the agent.

## Nodes that must be running
- <`/controller_manager`, `/robot_state_publisher`, …>

## Key topics
| Topic | Type | Expected rate | Notes |
|---|---|---|---|
| <`/joint_states`> | <`sensor_msgs/msg/JointState`> | <100 Hz> | <> |
| <`/scan`> | <`sensor_msgs/msg/LaserScan`> | <10 Hz> | <> |

## Frames and conventions
- <base frame, odom frame, map frame; units and axis conventions>
