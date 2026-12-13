# Simulation Log — CFD (Ansys Fluent) & FEA (Ansys Mechanical)

> **Dual-PC Note:** Heavy solver files (`.cas`, `.dat`, `.rst`, `*_files/`) stay local on the Main PC SSD (excluded by `.gitignore`). Commit only summary CSVs, aero maps, contour PNGs, and Topology-Optimized `.STEP`/`.STL` exports.

---

## 1. CFD Aero Map Summary (Ansys Fluent)
*Reference Conditions:* $V_\infty = \text{[TBD m/s]}$, $\rho = 1.225\text{ kg/m}^3$, Turbulence Model = $k\text{-}\omega\text{ SST}$.

| Run ID | Dim (2D/3D) | Mode | Flap AoA (L / R) | $C_L$ | $C_D$ | $L/D$ | Peak Downforce (N) | Peak Drag (N) | Notes / Plot Ref |
| :--- | :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| `CFD-001` | 2D | Baseline Sweep | TBD | — | — | — | — | — | Slot gap / overlap study |
| `CFD-002` | 3D | DRS | TBD | — | — | — | — | — | Low-drag target |
| `CFD-003` | 3D | High-Speed DF | TBD | — | — | — | — | — | Baseline downforce |
| `CFD-004` | 3D | Asymmetric | TBD | — | — | — | — | — | Roll/yaw moment delta |
| `CFD-005` | 3D | Airbrake | TBD | — | — | — | — | — | Peak structural load case |

---

## 2. Structural FEA & Topology Optimization (Ansys Mechanical)
| Case ID | Component | Load Case | Material | Max Von Mises (MPa) | Safety Factor | Max Deflection (mm) | Mass Before → After (g) | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| `FEA-001` | Pylon Bracket (Int. A) | Peak Airbrake + DF | PETG / 6061-T6 | — | — | — | — | 2.5/3-axis CNC draw constraint |
| `FEA-002` | Flap Bellcrank (Int. B) | Peak Flap Torque | PETG / 6061-T6 | — | — | — | — | 5 mm planar 2.5D profile |
