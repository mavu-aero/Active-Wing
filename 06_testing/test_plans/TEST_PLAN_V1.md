# V1 Hardware Verification & Test Plan (Non-Wind-Tunnel)

> Save all raw CSV test logs and generated validation plots in `../logs/`.

---

## Test 1 — Step-Response & DRS Actuation Dynamics
- **Objective:** Measure closed-loop actuator speed, overshoot, and accuracy across mode transitions.
- **Procedure:** Command step inputs: Downforce (30°) → DRS (8°) → Downforce (30°) → Airbrake (65°), repeated 5× per flap while logging AS5600 feedback at 50–100 Hz.
- **Metrics:** 10–90% rise time (ms), settling time (±1°), overshoot (°), steady-state error (°), left/right symmetry delta.

## Test 2 — Full-Lap FastF1 HIL Replay
- **Objective:** Validate real-time closed-loop tracking under realistic F1 circuit telemetry.
- **Circuits:** Monza (high-speed DRS + heavy airbrake zones) and Silverstone/Suzuka (sustained asymmetric cornering).
- **Metrics:** Full-lap Commanded vs. Actual RMSE (°), max transient tracking error (°), phase lag (ms), zero dropped serial packets.

## Test 3 — Static Dead-Weight Structural Load Test
- **Objective:** Physically verify structural stiffness, mount integrity, and servo holding torque against CFD/FEA predictions without a wind tunnel.
- **Procedure:** Apply calibrated dead-weights equivalent to CFD-predicted peak downforce/drag loads (Airbrake & Max Downforce) to mainplane and locked flaps; measure tip/flap deflection with calipers/dial indicator and verify encoder holds angle with zero slip.
- **Metrics:** Measured vs. FEA-predicted deflection (mm), angle drift under peak load (°), permanent deformation = 0 mm.
