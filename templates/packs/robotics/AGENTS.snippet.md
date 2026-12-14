## Robotics (MemSkills robotics pack)
1. **Sim before hardware.** Test every change with the `launch-sim` skill first, and show its report.
2. **Never run code on the real robot yourself.** Prepare the command; a human runs it, with the e-stop in reach.
3. **Read before touching hardware code:** `memory/knowledge/hardware.md` for limits and quirks, and `memory/knowledge/sim-to-real.md` for what sim can't show.
4. **Limits are hard.** Never raise a joint, velocity, torque or current limit without a source in `hardware.md` and a human's OK.
5. **Something passed in sim and failed on hardware?** Add it to `sim-to-real.md` and run `remember`.
6. Commands, nodes and topic rates live in `memory/knowledge/ros2.md`. Keep it current.
