# Engineering Design Booklet — Portfolio Blueprint

> **Authored by Aadit** (compiled in Canva / Figma or Overleaf → exported as a 10–16 page visual PDF for Motorsport & Aerospace internship applications).

## Target Page Outline
1. **Cover Page:** Studio CAD render + project title + key metrics banner + QR code to Unlisted YouTube HIL demo & GitHub repo.
2. **Executive Summary & System Architecture:** One-page overview of the 4 active aero modes, FastF1 HIL closed-loop diagram, and V1→V2 modularity.
3. **Requirements & Trade-Off Analysis:** Summary of key engineering decisions from `../DECISION_LOG.md` (scale, airfoil, ESP32, encoder choice).
4. **Aerodynamic Design & CFD (Ansys Fluent):** 2D multi-element optimization + 3D 4-mode aero map ($C_L$, $C_D$, $L/D$) & pressure/velocity contours.
5. **Structural Design, FEA & Topology Optimization:** Peak Airbrake/Downforce FEA stress/deflection + before/after mass reduction on CNC-constrained pylon bracket & bellcrank.
6. **Mechatronics, Electronics & HIL Software:** ESP32 schematic, dual-I2C AS5600 architecture, FastF1 telemetry mode-switching logic & safety limits.
7. **Hardware Validation Results:** DRS step-response plot, full-lap FastF1 Commanded vs. Actual tracking RMSE plot, and static dead-weight load test vs. FEA.
8. **Rapid Prototyping, Cost & Mass Budget:** Key print/fitment lessons (`../PROTOTYPING_LOG.md`), BOM cost breakdown (`../bom_and_cost/BOM_COST_TRACKER.csv`), and measured mass rollup.
9. **V1 (FDM) → V2 (UNSW CNC Aluminium) Comparison & Future Work:** Measured weight, stiffness, and backlash improvements.
