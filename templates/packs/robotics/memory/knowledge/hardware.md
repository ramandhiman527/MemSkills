---
type: knowledge
topic: hardware
summary: The physical robot - limits, calibration, quirks and safety rules agents must respect
verified: <YYYY-MM-DD>
sources: [<datasheets, calibration files, incident episodes>]
---

Read before changing anything that reaches a motor, sensor driver or controller. Hardware changes, so re-verify often. End each fact with `[src: … · YYYY-MM-DD]`.

## Robots
| Name | Model | Serial / ID | Notes |
|---|---|---|---|
| <robot-a> | <arm / AMR / quadruped> | <> | <> |

## Limits (hard, from datasheets or measurement)
Tie each limit to the config that enforces it with a `[check: …]`, so `python3 memory/lint.py` fails if the config and the fact drift apart.
- <Joint 3 range is ±170°, not ±180°. [src: vendor datasheet p.12 · YYYY-MM-DD] [check: <config/arm.yaml> contains "<joint3_max: 2.967>"]>
- <Max base velocity: 1.2 m/s. [check: <config/base.yaml> contains "<max_vel_x: 1.2>"]>

## Calibration
- <Camera intrinsics: path, date taken, how to redo it.>
- Recurring calibration and maintenance live in `notes/followups.md` with triggers, so they come back by themselves:
  `- [ ] Re-calibrate the wrist camera on robot-a | when: <YYYY-MM-DD> | owner: <human> | why: intrinsics drift`
  `- [ ] Re-verify hardware.md limits | changed: config/** | added: <YYYY-MM-DD> | owner: recall | why: limits live in config`

## Quirks
- <The IMU on robot-a drifts above 40 °C; let it warm up for 10 min.>

## Safety
- <E-stop location and procedure. Who may run code on the real robot.>
