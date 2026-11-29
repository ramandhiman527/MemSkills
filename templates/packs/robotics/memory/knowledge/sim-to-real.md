---
type: knowledge
topic: sim-to-real
summary: Where the simulation differs from the real robot, and what passing in sim does not prove
verified: <YYYY-MM-DD>
sources: [<episodes, bags, PRs>]
---

Every gap here was found the hard way. Add one whenever something passes in sim and fails on hardware, with the episode or bag that showed it.

## Simulator
- <Gazebo / Isaac Sim / MuJoCo / Webots, version, physics engine, step size>

## Known gaps
| Area | In sim | On the robot | Consequence |
|---|---|---|---|
| <friction> | <ideal> | <slips on polished floor> | <re-test odometry on hardware> |
| <latency> | <0 ms> | <~30 ms on /cmd_vel> | <controller gains tuned in sim overshoot> |
| <sensor noise> | <none> | <> | <> |

## Passing in sim does NOT prove
- <timing under real CPU load>
- <behaviour near joint limits>
