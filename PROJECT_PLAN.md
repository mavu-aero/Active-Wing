# PROJECT PLAN — HIL Adaptive Split-Flap Active Aero Rear Wing

> **Master Baseline Document** | Single Source of Truth for Command Center & Build Chats  
> **Project Lead:** Aadit (`mavu-aero/Active-Wing`)  
> **Target Portfolio:** Motorsport (Primary) | Aviation & Space (Backup)  
> **Timeline:** Phase 1 (V1): Dec 13 – Feb 12 (Flight to Sydney: Feb 13 | Ski Week Off: Jan 12–18) | Phase 2 (V2): UNSW Term 1  
> *Note: All baselines below are controlled living decisions—any pivot driven by CFD, FEA, or rapid hardware testing is logged in `01_docs/DECISION_LOG.md`.*

---

## 1. Project Overview & Goals

Build a **scale (`1:2.5`, `400 mm` span), modular Hardware-in-the-Loop (HIL) active-aero rear wing showpiece & test rig** inspired by modern F1 rear wings and driven in real time by actual circuit telemetry from the **FastF1 Python API**.

- **Operating Modes:** DRS (low drag), High-Speed Downforce, Asymmetric Cornering (independent left/right split-flap actuation), and Airbrake.
- **Closed-Loop HIL Pipeline:** Python (`FastF1` telemetry + mode controller) → ESP32 Microcontroller → Metal-gear digital servos (in central F1 DRS pod) → Rotary encoder feedback logging **Commanded vs. Actual** flap angles.
- **Engineering Analysis:**
  - **CAD:** SOLIDWORKS (primary) + 1–2 structural parts optimized via **Topology Optimization (Ansys Mechanical)** or **Generative Design (Fusion Education)** with 2.5/3-axis CNC constraints.
  - **CFD & FEA:** Ansys Fluent (4-mode aero map + Reynolds-independence check) & Ansys Mechanical (peak structural load cases).
  - **Controls (Stretch):** MATLAB/Simulink actuator & control-loop model validated against physical step-response logs.
- **Core Design Priorities:** Minimize weight & drag from Day 1; clean showpiece packaging (zero exposed wire mess); rapid "fail as you fly" hardware iteration; modular V1 (FDM) → V2 (UNSW CNC 6061-T6 aluminium) upgradeability.

---

## 2. Locked Project Baselines (All 15 Decisions Finalized)

| # | Area | Locked Baseline |
| :---: | :--- | :--- |
| 1 | **3D Printer** | **Bambu Lab P2S** (enclosed, `256 × 256 × 256 mm`, arriving ~Dec 18; max part ≤ `240 mm`; PETG / PETG-CF / ASA ready) |
| 2 | **Schedule & Travel** | **Switzerland Ski Week Off:** Jan 12–18 \| **V1 Hardware Freeze:** Feb 12 \| **Flight to Sydney:** Feb 13 |
| 3 | **Parallel Certs** | **CSWA + Ansys CFD** (early V1) → **MATLAB Onramp + Ansys FEA** (mid V1/flights) → **MATLAB Simulink** (late V1/V2) |
| 4 | **Scale & Span** | **`1:2.5` scale (`400 mm` span, `~200 mm` chord)** — 2× `200 mm` mainplane halves + 2× `200 mm` **1-piece** split flaps |
| 5 | **Pylon Mount** | **F1-inspired Swan-Neck** baseline (single vs. twin finalized in CAD/CFD chat) |
| 6 | **Airfoil** | **2D Ansys Fluent Trade Study** (Eppler E423 / S1223 / NACA 4412 baseline, TE ≥ 1.2 mm) in dedicated Aero/CFD chat |
| 7 | **Primary Spar** | **Deferred to CAD/FEA** *(Req: 2-piece mainplane disassembles flat for luggage & meets load-test stiffness; CF vs. alu sized after airfoil/loads)* |
| 8 | **Actuation Linkage** | **Central F1-Style DRS Pod + Short Pushrods & Bellcranks** (ESP32 & PSU hidden in base "chassis" enclosure) |
| 9 | **Microcontroller** | **ESP32** *(already owned — S\$0 starter kit cost)* |
| 10 | **Actuators** | **Functional Spec:** 2× metal-gear digital PWM servos (6V, ≥ 6–10 kg·cm, ≤ 0.18 s/60°); prefer low-profile (`≤ 30 mm` tall) for slim DRS pod; exact SKU picked at SG shop |
| 11 | **Angle Feedback** | Primary: **AS5600 12-bit magnetic rotary encoders** \| Fallback: **10 kΩ linear pots** *(open to innovative alternatives in electronics chat)* |
| 12 | **Power & Tools** | **`6V 5A` DC wall adapter** + screw-terminal barrel adapter + **ESP32 screw-terminal breakout** + **compact USB-C soldering iron** (clean harnesses & heat-set inserts) |
| 13 | **Firmware IDE** | **VS Code + PlatformIO** (`framework = arduino`; seamless upgrade path to STM32/Teensy + full MATLAB/Simulink compatibility) |
| 14 | **CFD Flow Speed** | **FIA Wind-Tunnel Standard (`40–50 m/s`, $Re \approx 5.5\text{–}6.8\times 10^5$)** + 2D Reynolds-independence study |
| 15 | **Final Booklet Tool** | **Canva** (visual layout & beautification) + **LaTeX** (crisp math equations), authored by Aadit |

---

## 3. System Architecture & Requirements

### 3.1 Active Aero Operating Modes
| Mode | Left / Right Flap AoA | FastF1 Telemetry Trigger |
| :--- | :--- | :--- |
| **1. DRS (Low Drag)** | Both ~5°–10° | `DRS >= 10` (active DRS zone) |
| **2. High-Speed Downforce** | Both ~30°–35° | Default baseline (non-DRS, non-braking, low lateral accel) |
| **3. Asymmetric Cornering** | Differential (±10°–15° L/R split) | Cornering detected via speed + track curvature (derived from FastF1 `X, Y`) |
| **4. Airbrake (Max Drag)** | Both ~60°–70° | Heavy braking (`Brake == True` + deceleration above threshold) |

### 3.2 Packaging & Showpiece Architecture
- **Base Pedestal ("Chassis"):** Houses ESP32 (on screw-terminal breakout), power rail, and `1000 µF` decoupling cap; only **1× USB-C** and **1× 6V DC jack** exit cleanly at the rear.
- **Central F1 DRS Pod:** Houses 2× compact metal-gear servos driving short, rigid pushrods & bellcranks to left/right split flaps.
- **Endplates / Splitter:** Concealed recessed pockets for coaxial AS5600 encoders with hidden wire channels routed down into the base.

### 3.3 Simulation & Non-Wind-Tunnel V1 Hardware Validation
1. **CFD (Ansys Fluent — Main PC):** 2D airfoil + slot trade study & Reynolds-independence check (30 / 50 / 80 m/s) → 3D 4-mode aero map at **40–50 m/s** ($C_L$, $C_D$, $L/D$, pressure loads).
2. **FEA & Topology Optimization (Ansys Mechanical — Main PC):** Peak Airbrake/Downforce load cases → Topology Optimization on **swan-neck pylon bracket (Interface A)** and **flap bellcrank (Interface B)** with 2.5/3-axis CNC draw constraints.
3. **Physical V1 Hardware Verification (`06_testing/test_plans/TEST_PLAN_V1.md`):**
   - **Test 1:** DRS & Airbrake step-response (rise time, overshoot, settling time, steady-state error).
   - **Test 2:** Full-lap FastF1 HIL replay (Monza + Silverstone/Suzuka — Commanded vs. Actual RMSE & phase lag).
   - **Test 3:** Static dead-weight structural load test simulating CFD peak loads vs. FEA deflection prediction.

---

## 4. Explicit V1 → V2 Modular Interface Specification
*Full dimensional tolerances frozen during CAD in [`01_docs/INTERFACE_CONTROL.md`](01_docs/INTERFACE_CONTROL.md).*

- **Interface A — Swan-Neck Pylon-to-Mainplane Bracket:** Standardized flat pad, **4× M4** bolt pattern + **2× Ø4 mm** alignment pins (V1: M4 brass heat-set inserts in PETG; V2: tapped M4 in CNC 6061-T6).
- **Interface B — Flap Bellcrank & Hinge:** Planar 2.5D profile (`5 mm` constant thickness for 2.5-axis CNC), **Ø5 mm** pivot in **MR105ZZ / 685ZZ** flanged bearings, fixed pushrod clevis hole radii.
- **Interface C — Rig Baseplate:** Standardized M5 pylon mount footprint for drop-in transfer from V1 baseplate to V2 aluminium baseplate.

---

## 5. Development Philosophy: 5-Swimlane Parallel "Fail as You Fly" Model

To prevent burnout on any single subsystem and catch hardware bugs early, work rotates continuously across **5 parallel swimlanes**:
1. **Mechanical / CAD** *(SOLIDWORKS + CSWA)*
2. **Electrical / Firmware** *(ESP32 + PlatformIO)*
3. **HIL Coding** *(Python + FastF1 + MATLAB/Simulink)*
4. **CFD / FEA Simulation** *(Main PC Ansys Fluent/Mechanical + Ansys Certs)*
5. **Manufacturing & Rapid Testing** *(Bambu P2S + Benchtop Validation)*

### 3-Stage Rapid Hardware Ladder
- **Stage 0 — Tolerance & Interface Coupons (Starts ~Dec 18 on P2S arrival):** 20-min test prints for bearing press-fits, heat-set insert bores, and encoder magnet alignment.
- **Stage 1 — Single-Flap "Iron Bird" Testbed (Late Dec – Early Jan):** Print a 40 mm wing slice (1 hinge, 1 bellcrank, 1 servo, 1 pushrod, 1 encoder) hooked to **live FastF1 telemetry** to kill backlash/binding bugs early.
- **Stage 2 — Full Split-Flap Wing V1.0 → V1.1 (Mid Jan – Feb 12):** Full 400 mm assembly using proven Stage 1 joints, followed by rapid V1.1 upgrades and full hardware verification.

---

## 6. Phased Roadmap

> **`[OFFLINE FLIGHT]`** = 100% offline tasks sized for ~40+ hrs of SYD↔SIN↔ZRH daytime flights.

### Phase 1 — V1 Build (Dec 13 – Feb 12 | Flight to Sydney: Feb 13)

- [ ] **Sprint 1 (Dec 13–20) — Setup, Breadboard HIL & P2S Stage 0 Coupons**
  - [ ] *HIL Coding:* Pre-cache Monza, Silverstone, Suzuka sessions into `05_hil_software/fastf1_cache/`; start Python mode logic.
  - [ ] *Electrical:* Set up VS Code + PlatformIO with owned ESP32 kit; verify USB-Serial echo & PWM test.
  - [ ] *Aero/Sim (Cert: Ansys CFD):* Start 2D airfoil trade study (E423 / S1223 / NACA 4412) + 2D $Re$-independence check on Main PC.
  - [ ] *Mfg (P2S arrives ~Dec 18):* Print **Stage 0 tolerance coupons** (bearing seats, heat-set inserts, encoder mount).
  - [ ] *Procurement:* SG hardware run (servos per #10 spec, encoders/pots, 6V 5A PSU + screw terminals, USB-C iron, bearings, M3/M4 hardware, PETG filament).

- [ ] **Sprint 2 (Dec 21–Jan 3) — Stage 1 "Iron Bird" Single-Flap HIL Rig**
  - [ ] *Mech/CAD (Cert: CSWA):* Design & print **Stage 1 Iron Bird** (40 mm wing slice + central pod mockup + bellcrank + pushrod).
  - [ ] *Electrical & HIL:* Hook live FastF1 telemetry → ESP32 → Iron Bird servo → encoder feedback; tune end-stops & slew limits.
  - [ ] *Aero/Sim:* Finalize 2D airfoil & slot geometry; begin 3D wing CAD & 3D 4-mode Ansys Fluent aero map (`40–50 m/s`).
  - [ ] *Rapid Iteration:* Log every backlash/fitment fix in `01_docs/PROTOTYPING_LOG.md`.

- [ ] **Sprint 3 (Jan 4–11) — Full Wing CAD Freeze, FEA & Topology Opt**
  - [ ] *Mech/CAD:* Model full `400 mm` split-flap wing (2× 200 mm mainplane + 2× 200 mm 1-piece flaps + endplates + swan-neck + DRS pod + base enclosure); lock **Interfaces A, B, C** in `INTERFACE_CONTROL.md`; size spar (#7).
  - [ ] *Sim (Cert: Ansys FEA + MATLAB Onramp):* Run 3D CFD peak loads into Ansys Mechanical FEA & Topology Optimization on swan-neck bracket & bellcrank.
  - [ ] *Mfg:* Start early prints of base enclosure / endplates if CAD is ready before departure.

- [ ] **Switzerland Ski Week Off (Jan 12–18)**
  - [ ] Rest & ski!
  - [ ] **`[OFFLINE FLIGHT]`** *(SIN↔ZRH flights)*: Polish SOLIDWORKS drawings/CSWA prep, MATLAB Onramp, post-process CFD/FEA CSVs, or draft Canva booklet layout/LaTeX equations.

- [ ] **Sprint 4 (Jan 19–Feb 1) — Full V1.0 Assembly, Rapid V1.1 Iteration & HIL Calibration**
  - [ ] *Mfg:* Print full V1.0 wing, swan-neck, DRS pod, bellcranks, and base enclosure on P2S.
  - [ ] *Assembly:* Install heat-set inserts, bearings, spars, custom-length soldered wire harness, servos, and encoders.
  - [ ] *HIL & Firmware:* Calibrate left/right encoder zero-points; run full-lap Monza & Silverstone/Suzuka closed-loop replays; iterate any mechanical weak points to **V1.1**.

- [ ] **Sprint 5 (Feb 2–Feb 12) — Hardware Verification, Demo Video & Pack**
  - [ ] *Testing (`TEST_PLAN_V1.md`):* Execute DRS/Airbrake step-response, full-lap tracking RMSE, and static dead-weight load test vs. FEA deflection.
  - [ ] *Controls (Cert: MATLAB Simulink):* Fit Simulink actuator model to real step-response CSV (stretch).
  - [ ] *Docs & Media:* Finalize V1 `BOM_COST_TRACKER.csv` (actual SGD + measured mass); shoot & upload Unlisted YouTube HIL demo video.
  - [ ] *Pack (Feb 12):* Disassemble 2-piece wing along spars for safe Feb 13 flight to Sydney.
  - [ ] **`[OFFLINE FLIGHT]`** *(Feb 13 SIN→SYD)*: Write V1 sections of your **Canva + LaTeX Engineering Design Booklet** in your own voice.

### Phase 2 — V2 Upgrade (UNSW Term 1)
- [ ] **Milestone 2.1 (Weeks 1–3):** UNSW Kirby Makerspace CNC induction; 2.5/3-axis CAM toolpaths for Topology-Optimized swan-neck bracket & bellcranks (`6061-T6`).
- [ ] **Milestone 2.2 (Weeks 4–6):** Machine aluminium parts; drop-in swap onto V1 wing via locked Interfaces A & B; upgrade baseplate.
- [ ] **Milestone 2.3 (Weeks 7–10):** Re-run static load & HIL repeatability tests; publish **V1 (FDM) vs. V2 (CNC Aluminium)** weight, stiffness & backlash comparison + Simulink validation; finalize **Canva + LaTeX Engineering Design Booklet (PDF)** & public GitHub portfolio `README.md`.
