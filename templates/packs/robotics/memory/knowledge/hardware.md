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
- <Joint 3 range is ±170°, not ±180°. [src: vendor datasheet p.12 · YYYY-MM-DD]>
- <Max base velocity: 1.2 m/s.>

## Calibration
- <Camera intrinsics: path, date taken, how to redo it.>

## Quirks
- <The IMU on robot-a drifts above 40 °C; let it warm up for 10 min.>

## Safety
- <E-stop location and procedure. Who may run code on the real robot.>
