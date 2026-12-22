# Simulation Log — CFD (Ansys Fluent) & FEA (Ansys Mechanical)

> **Dual-PC Note:** Heavy solver files (`.cas`, `.dat`, `.rst`, `*_files/`) stay local on the Main PC SSD (excluded by `.gitignore`). Commit only summary CSVs, aero maps, contour PNGs, and Topology-Optimized `.STEP`/`.STL` exports.

---

## 1. CFD Aero Map Summary (Ansys Fluent)
- **Scale & Chord:** `1:2.5` scale (`400 mm` span, `~200 mm` total chord).
- **Reference Flow Conditions (FIA Wind-Tunnel Standard):** $V_\infty = 40\text{–}50\text{ m/s}$ ($Re \approx 5.5\text{–}6.8\times 10^5$, $M < 0.15$), $\rho = 1.225\text{ kg/m}^3$, Turbulence Model = $k\text{-}\omega\text{ SST}$.
- **Report Deliverable Note:** Include full Reynolds-number scaling derivation & `CFD-000` 2D $Re$-independence verification in the final Engineering Design Booklet.

| Run ID | Dim (2D/3D) | Mode / Study | $V_\infty$ (m/s) | Flap AoA (L / R) | $C_L$ | $C_D$ | $L/D$ | Peak Downforce (N) | Peak Drag (N) | Notes / Plot Ref |
| :--- | :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| `CFD-000` | 2D | **Re-Independence Check** | 30 / 50 / 80 | Baseline | — | — | — | — | — | Proves $C_L, C_D$ stability above turbulent threshold |
| `CFD-001` | 2D | Airfoil & Slot Trade Study (4 Combos) | 50 | `5°–65°` sweep | **`2.950`** *(peak @ 35°)* | `0.0306`–`0.3406` | `59.6` *(peak @ 15°)* | `361.4` *(2D-scaled)* | `41.7` *(65°)* | **Winner (`DEC-008`):** Combo 4 (`E423` + `S1223 RTL`), peak torque `3.53 kg·cm`; plots in `03_solutions/comparison_plots/` & `comparison_1_vs_4/` |
| `CFD-002` | 3D | DRS | 50 | TBD | — | — | — | — | — | Low-drag target |
| `CFD-003` | 3D | High-Speed Downforce | 50 | TBD | — | — | — | — | — | Baseline downforce |
| `CFD-004` | 3D | Asymmetric Cornering | 40 | TBD | — | — | — | — | — | Roll/yaw moment delta |
| `CFD-005` | 3D | Airbrake | 50 | TBD | — | — | — | — | — | Peak structural load case |

---

## 2. Structural FEA & Topology Optimization (Ansys Mechanical)
| Case ID | Component | Load Case | Material | Max Von Mises (MPa) | Safety Factor | Max Deflection (mm) | Mass Before → After (g) | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| `FEA-001` | Swan-Neck Bracket (Int. A) | Peak Airbrake + DF | PETG / 6061-T6 | — | — | — | — | 2.5/3-axis CNC draw constraint |
| `FEA-002` | Flap Bellcrank (Int. B) | Peak Flap Torque | PETG / 6061-T6 | — | — | — | — | 5 mm planar 2.5D profile |
