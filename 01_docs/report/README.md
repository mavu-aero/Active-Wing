# Engineering Design Booklet — Portfolio Blueprint

> **Authored by Aadit** | Designed in **Canva** (visual layout & beautification) with **LaTeX** (crisp rendered math equations) → exported as a 10–16 page recruiter PDF for Motorsport & Aerospace internship applications.

## Target Page Outline
1. **Cover Page:** Studio CAD render + project title + key metrics banner + QR code to Unlisted YouTube HIL demo & GitHub repo (`mavu-aero/Active-Wing`).
2. **Executive Summary & System Architecture:** One-page overview of the 4 active aero modes, FastF1 HIL closed-loop diagram, and V1→V2 modularity.
3. **Requirements, Packaging & Trade-Off Analysis:** Weighted Decision Matrix for Central F1 DRS Pod (`DEC-003`), tight `1:2.5` showpiece packaging challenge, and key trade-offs from `../DECISION_LOG.md`.
4. **Aerodynamic Design & CFD (Ansys Fluent):**
   - **Reynolds-Number Scaling & FIA `50 m/s` Wind-Tunnel Justification** (why matching full-scale $Re$ at 1:2.5 scale hits compressibility, how FIA 60%-scale tunnels operate above the turbulent $Re$-independence threshold, backed by our **2D $Re$-independence sweep** at 30 / 50 / 80 m/s!).
   - 2D airfoil & slot trade study + 3D 4-mode aero map ($C_L$, $C_D$, $L/D$) & pressure/velocity contours.
5. **Structural Design, FEA & Topology Optimization:** Peak Airbrake/Downforce FEA stress/deflection + before/after mass reduction on CNC-constrained swan-neck pylon bracket & bellcrank.
6. **Mechatronics, Electronics & HIL Software:** ESP32 schematic, dual-I2C encoder architecture, FastF1 telemetry mode-switching logic & safety limits.
7. **Hardware Validation Results:** DRS/Airbrake step-response plot, full-lap FastF1 Commanded vs. Actual tracking RMSE plot, static dead-weight load test vs. FEA, and Simulink model comparison.
8. **Rapid "Fail as You Fly" Prototyping, Cost & Mass Budget:** Stage 0 Coupons → Stage 1 Iron Bird → Stage 2 V1.0→V1.1 lessons (`../PROTOTYPING_LOG.md`), BOM cost breakdown (`../bom_and_cost/BOM_COST_TRACKER.csv`), and measured mass rollup.
9. **V1 (FDM) → V2 (UNSW CNC Aluminium) Comparison & Future Work:** Measured weight, stiffness, and backlash improvements.
