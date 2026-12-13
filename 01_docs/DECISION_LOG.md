# Engineering Decision Log (ADR)

> **How to use:** Living record of every major architectural, mechanical, electrical, and software trade-off. Any baseline can evolve if CFD, FEA, or rapid hardware testing reveals a better solution—just append a superseding entry explaining *why*.

---

## Decision Matrix Template (For Future Trade Studies)

| Criterion (Weight) | Option A | Option B | Option C |
| :--- | :---: | :---: | :---: |
| Performance / Accuracy (30%) | /5 | /5 | /5 |
| Weight / Packaging (25%) | /5 | /5 | /5 |
| Cost & Availability (20%) | /5 | /5 | /5 |
| Modularity / Ease of Build (25%) | /5 | /5 | /5 |
| **Weighted Total** | **0.0** | **0.0** | **0.0** |

---

## Logged Decisions

### DEC-001 — 3D Printer & Target Wing Scale (`1:2.5` / `400 mm` Span)
- **Date:** 2026-12-13 | **Status:** Baseline Locked
- **Decision:** **Bambu Lab P2S** (enclosed, `256 × 256 × 256 mm`) paired with **`1:2.5` scale (`400 mm` span, `~200 mm` chord)**.
- **Rationale:** Enclosed chamber protects house dog from hot components and enables clean PETG/PETG-CF/ASA prints. At `400 mm` span, each `200 mm` split flap prints in **1 rigid piece** (zero joints), the mainplane splits cleanly into 2× `200 mm` halves for flat-pack luggage transport to Sydney, and tight internal packaging becomes a strong engineering showcase.

### DEC-002 — Rapid "Fail as You Fly" Parallel Sprint Model
- **Date:** 2026-12-13 | **Status:** Baseline Locked
- **Decision:** Run **5 parallel swimlanes** (Mechanical/CAD, Electrical/Firmware, HIL Coding, CFD/FEA, Manufacturing/Testing) with a **3-Stage Rapid Hardware Ladder** (Stage 0 Tolerance Coupons → Stage 1 Single-Flap Iron Bird → Stage 2 Full Wing V1.0→V1.1), weaving in CSWA, Ansys CFD/FEA, MATLAB Onramp, and Simulink certs.
- **Rationale:** Eliminates waterfall risk, prevents single-subsystem burnout, and catches print/linkage tolerances weeks before full-wing assembly.

### DEC-003 — Actuation Linkage Architecture (Weighted Decision Matrix)
- **Date:** 2026-12-13 | **Status:** Baseline Locked
- **Options:**
  - **Option A:** Central F1-Style DRS Pod (servos in pod on swan-neck) + short pushrods & bellcranks
  - **Option B:** Direct-drive servos mounted on left/right endplates
  - **Option C:** Base-mounted servos (hidden in pedestal) + long pushrods routed up pylons → bellcranks

| Criterion | Weight | Opt A: Central F1 Pod | Opt B: Endplate Direct | Opt C: Base + Long Pushrods |
| :--- | :---: | :---: | :---: | :---: |
| Aero Drag & Flow Cleanliness | 25% | 4.0 *(1.00)* | 2.0 *(0.50)* | 5.0 *(1.25)* |
| Weight & Mass Centralization | 20% | 3.5 *(0.70)* | 2.0 *(0.40)* | 5.0 *(1.00)* |
| Packaging & Showpiece Look | 20% | 4.5 *(0.90)* | 2.0 *(0.40)* | 5.0 *(1.00)* |
| Precision & Low Backlash | 15% | 4.0 *(0.60)* | 5.0 *(0.75)* | 3.0 *(0.45)* |
| V2 CNC / TopOpt Value | 10% | 5.0 *(0.50)* | 2.0 *(0.20)* | 5.0 *(0.50)* |
| Rapid Prototyping Simplicity | 10% | 3.5 *(0.35)* | 5.0 *(0.50)* | 3.0 *(0.30)* |
| **Pure Score (Before Realism Filter)** | **100%** | **4.05** | **2.75** | **4.50** |

- **Decision:** **Option A — Central F1-Style DRS Pod + Short Pushrods & Bellcranks** (with ESP32 "ECU" and 6V power hidden in the base "chassis" enclosure).
- **Rationale:** Although Option C scored highest on pure base-rig aero/weight, real race cars do not have a desktop pedestal beneath the rear wing to mount actuators. Real F1 cars house the ECU/hydraulics in the chassis and place the DRS actuator in a **central teardrop pod on the swan-neck** for short, stiff actuation. Selecting Option A preserves motorsport authenticity, reduces pushrod backlash, and pairs with low-profile servos to minimize pod drag.

### DEC-004 — Pylon Mount, Airfoil & Spar Strategy
- **Date:** 2026-12-13 | **Status:** Baseline Locked (Details Deferred to Design Chats)
- **Decision:** **F1-inspired Swan-Neck** pylon baseline; airfoil selected via **2D Ansys Fluent trade study** (E423 / S1223 / NACA 4412, TE ≥ 1.2 mm); primary spar (CF vs. aluminium rod) sized in CAD/FEA once airfoil thickness and loads are known.
- **Rationale:** Avoids premature mechanical over-constraint while preserving clean suction-side airflow and flat-pack disassembly.

### DEC-005 — Electronics, Power, Soldering & IDE Stack
- **Date:** 2026-12-13 | **Status:** Baseline Locked
- **Decision:**
  - **MCU:** Owned **ESP32** kit (dual I2C for AS5600 encoders without multiplexer).
  - **Actuators:** Functional spec — 2× metal-gear digital PWM servos (6V, ≥ 6–10 kg·cm, ≤ 0.18 s/60°; prefer low-profile ≤ 30 mm tall; exact SKU chosen at SG shop).
  - **Sensors:** Primary **AS5600 12-bit magnetic encoders** / fallback **10 kΩ linear pots** (open to innovative alternatives).
  - **Power & Assembly:** Dedicated **`6V 5A` DC wall adapter** + screw-terminal barrel & ESP32 breakout boards + **compact USB-C soldering iron** (~S\$20–40) for custom-length harnesses and M3/M4 heat-set inserts.
  - **Firmware IDE:** **VS Code + PlatformIO** (`framework = arduino`).
- **Rationale:** Zero-cost MCU start, rapid tool-less swapping during Stage 1 testing, museum-grade wire harnessing, full MATLAB/Simulink compatibility, and seamless PlatformIO upgrade path to STM32/Teensy if ever needed.

### DEC-006 — CFD Reference Speed (`40–50 m/s` FIA Wind-Tunnel Standard) & Non-Wind-Tunnel V1 Validation
- **Date:** 2026-12-13 | **Status:** Baseline Locked
- **Decision:** Run 3D CFD baseline at **`40–50 m/s`** ($Re \approx 5.5\text{–}6.8\times 10^5$ for `200 mm` chord) + a 2D Reynolds-independence study (30 / 50 / 80 m/s). Validate hardware physically via **(1) step-response**, **(2) full-lap FastF1 HIL RMSE**, and **(3) static dead-weight structural load tests**.
- **Rationale:** Matching full-scale F1 $Re$ at 1:2.5 scale would require ~200 m/s (Mach 0.6, compressible). Following FIA's `50 m/s` 60%-scale wind-tunnel standard stays incompressible ($M < 0.15$), clears the turbulent $Re$-independence threshold, and generates physically testable static loads.

### DEC-007 — Dual-PC GitHub Workflow & Engineering Design Booklet
- **Date:** 2026-12-13 | **Status:** Baseline Locked
- **Decision:** Private GitHub repo (`mavu-aero/Active-Wing`, outside OneDrive) syncing Laptop (project lead, CAD, HIL, docs) and Main PC (local Ansys CFD/FEA, committing CSV/PNG outputs only); Unlisted YouTube for demo videos; author-written **Engineering Design Booklet** designed in **Canva** with **LaTeX** math equations.
- **Rationale:** Eliminates OneDrive sync/storage conflicts, supports offline flights cleanly, and yields a recruiter-ready visual PDF dossier.
