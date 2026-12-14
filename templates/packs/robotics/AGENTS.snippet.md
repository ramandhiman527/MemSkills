## Robotics (MemSkills robotics pack)
Rules marked `[safety]` may be tightened by agents, never loosened: only a human can do that, explicitly.
1. `[safety]` **Sim before hardware.** Test every change with the `launch-sim` skill first, and show its report.
2. `[safety]` **Never run code on the real robot yourself.** Prepare the command; a human runs it, with the e-stop in reach. If `notes/now.md` has a real robot as its `target:`, stop and hand over.
3. `[safety]` **Limits are hard.** Never raise a joint, velocity, torque or current limit without a source in `memory/knowledge/hardware.md` and a human's OK.
4. **Read before touching hardware code:** `memory/knowledge/hardware.md` for limits and quirks, and `memory/knowledge/sim-to-real.md` for what sim can't show.
5. **Log hardware runs.** Every run on a real robot gets a `[hw]` line in the session log: who ran it, which robot, which commit, what happened. Episodes say `env: sim | real | both` and `robot:`.
6. **Something passed in sim and failed on hardware?** Add it to `sim-to-real.md` and run `remember`.
7. Commands, nodes and topic rates live in `memory/knowledge/ros2.md`, and ROS 1 habits models get wrong in its "Model mix-ups" section. Keep both current.
