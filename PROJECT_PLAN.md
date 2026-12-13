# PROJECT PLAN — HIL Adaptive Split-Flap Active Aero Rear Wing

> **Master Baseline Document** | Single Source of Truth for Command Center & Build Chats  
> **Project Lead:** Aadit  
> **Target Portfolio:** Motorsport (Primary) | Aviation & Space (Backup)  
> **Timeline:** Phase 1 (V1): Dec 8 – Feb 9 (9 weeks, incl. 1 week off in Switzerland) | Phase 2 (V2): UNSW Term 1  

---

## 1. Project Overview & Goals

Build a **scale, modular Hardware-in-the-Loop (HIL) active-aero rear wing test rig** driven in real time by actual circuit telemetry from the **FastF1 Python API**.

- **Operating Modes:** DRS (low drag), High-Speed Downforce, Asymmetric Cornering (independent left/right split-flap actuation), and Airbrake.
- **Closed-Loop HIL Pipeline:** Python (`FastF1` telemetry + mode controller) → ESP32 Microcontroller → Metal-gear digital servos → Coaxial rotary encoder feedback logging **Commanded vs. Actual** flap angles.
- **Engineering Analysis:**
  - **CAD:** SOLIDWORKS (primary) + 1–2 structural parts optimized via **Topology Optimization (Ansys Mechanical)** or **Generative Design (Fusion Education)** with 2.5/3-axis CNC manufacturing constraints.
  - **CFD & FEA:** Ansys Fluent (4-mode aero map + pressure loads) & Ansys Mechanical (structural load cases).
  - **Controls (Stretch):** MATLAB/Simulink plant & actuator dynamics model.
- **Core Design Priorities:** Minimize weight and aerodynamic drag from Day 1; modular V1 (FDM) → V2 (CNC 6061-T6 aluminium) upgradeability without redesigning the wing; recruiter-ready documentation and visual Engineering Design Booklet.

---

## 2. Open Configuration Items (`[TBD]` — Confirm in Command Center)

- [ ] **3D Printer Model & Build Volume:** `[TBD — Baseline designed conservatively for ≤ 170×170×170 mm (Bambu A1 Mini safe); can reduce wing joints if A1/P1S (256 mm) is chosen]`
- [ ] **Switzerland Week-Off Dates & Flight Dates:** `[TBD — Currently slotted as Week 5 placeholder]`
- [ ] **Parallel Certifications / Commitments:** `[TBD — e.g., CSWA/CSWP, Ansys Innovation Courses]`
- [ ] **Feedback Sensor Hardware (Pending SG Stock):** `[TBD — Primary: AS5600 12-bit magnetic encoders | Fallback: 10 kΩ linear potentiometers]`
- [ ] **Workspace Move Before `git init`:** `[ ] Move project folder out of OneDrive to C:\Projects\active-rear-wing before initializing Git + GitHub`

---

## 3. System Architecture & Requirements

### 3.1 Mechanical & Aerodynamic Requirements
| Parameter | Target Specification | Notes |
| :--- | :--- | :--- |
| **Scale & Span** | ~1:2.5 scale, **400 mm total span** | Two independent 200 mm left/right split flaps; desktop & luggage friendly |
| **Total Chord** | ~200 mm (Mainplane ~120 mm, Flap ~90 mm) | ~10–15 mm slot overlap; final gap/overlap tuned via 2D CFD |
| **Baseline Airfoil** | Inverted **Eppler E423** or **NACA 4412** | Thickened trailing edge (≥ 1.2 mm) for 0.4 mm FDM nozzle & clean CFD mesh |
| **Max Printed Part Size** | **≤ 170 × 170 × 170 mm** | Fits Bambu A1 Mini with margin; flat-packs for SIN↔SYD luggage |
| **Primary Structural Spar** | 2× continuous **Ø6 mm or Ø8 mm carbon fiber rods** | Carries bending load across modular mainplane segments |
| **Actuation Linkage** | Central base/pylon servos → **pushrods + bellcranks** | Minimizes wingtip mass & drag; creates CNC-optimizable structural parts |

### 3.2 Active Aero Operating Modes
| Mode | Left / Right Flap AoA | FastF1 Telemetry Trigger |
| :--- | :--- | :--- |
| **1. DRS (Low Drag)** | Both ~5°–10° | `DRS >= 10` (active DRS zone) |
| **2. High-Speed Downforce** | Both ~30°–35° | Default baseline (non-DRS, non-braking, low lateral accel) |
| **3. Asymmetric Cornering** | Differential (±10°–15° L/R split) | Cornering detected via speed + track curvature (derived from FastF1 `X, Y`) |
| **4. Airbrake (Max Drag)** | Both ~60°–70° | Heavy braking (`Brake == True` + deceleration above threshold) |

### 3.3 Electrical, Controls & Software Architecture
- **Microcontroller:** **ESP32 DevKitC** (USB-Serial @ 115200–921600 baud). Uses dual hardware I2C buses (`Wire`, `Wire1`) so two fixed-address `0x36` AS5600 encoders run without an I2C multiplexer.
- **Actuators:** 2× high-torque metal-gear digital PWM servos (**DS3218 20 kg·cm** or **MG996R**) with 25T aluminium horns.
- **Power Architecture:** Dedicated **6V ≥ 4–5A regulated DC power supply** for the servo rail + **1000 µF decoupling capacitor** + common GND with ESP32. *Never power servos from the ESP32 USB 5V pin.*
- **Angle Feedback:**
  - *Primary:* 2× **AS5600** 12-bit contactless magnetic rotary encoders (coaxial on flap hinges with diametrically magnetized magnets).
  - *Fallback:* 2× **10 kΩ linear rotary potentiometers** on ESP32 ADC1 pins.
- **PC HIL Stack (Python):** `FastF1` (pre-cached locally for offline flights) → Mode Controller → Serial TX/RX at 20–50 Hz → Live Matplotlib/PyQtGraph telemetry dashboard + CSV logger (`t, theta_L_cmd, theta_R_cmd, theta_L_act, theta_R_act`).
- **ESP32 Firmware (C++ / PlatformIO or Arduino):** Parses target angles, enforces **hard software end-stops** and **slew-rate limiting**, outputs servo PWM, reads encoders at 50–100 Hz, and streams feedback packets back to Python.

### 3.4 Simulation & V1 Hardware Validation Strategy (No Wind Tunnel Required)
1. **Virtual Aerodynamics (Ansys Fluent — Main PC):**
   - 2D multi-element parametric sweep (slot gap, overlap, AoA) → 3D wing across all 4 modes → generate **$C_L$, $C_D$, $L/D$ aero map** and pressure loads.
2. **Structural FEA & Optimization (Ansys Mechanical / Fusion — Main PC):**
   - Import CFD peak pressure loads (Airbrake & Max Downforce) into structural FEA → run **Topology Optimization** on **pylon-to-mainplane bracket** and **flap bellcrank** with 2.5/3-axis CNC constraints.
3. **Physical V1 Hardware Verification (Benchtop Rig — Singapore):**
   - **Test 1 — Step-Response & Bandwidth:** DRS open/close rise time, overshoot, settling time, steady-state error.
   - **Test 2 — Full-Lap FastF1 HIL Replay:** Monza (DRS/Airbrake) & Silverstone/Suzuka (Asymmetric Cornering) — quantify Commanded vs. Actual tracking RMSE and phase lag.
   - **Test 3 — Static Dead-Weight Structural Load Test:** Apply CFD-derived equivalent peak loads using calibrated weights; measure tip/flap deflection & confirm zero servo slip.

---

## 4. Explicit V1 → V2 Modular Interface Specification
*Full dimensional tolerances tracked in [`01_docs/INTERFACE_CONTROL.md`](01_docs/INTERFACE_CONTROL.md).*

- **Interface A — Pylon-to-Mainplane Bracket:** Standardized flat mounting pad with **4× M4 bolt pattern** + **2× Ø4 mm alignment pin holes**. V1 uses M4 brass heat-set inserts in PETG/PLA+; V2 uses tapped M4 holes in CNC 6061-T6 aluminium.
- **Interface B — Flap Bellcrank & Hinge:** Planar 2.5D profile (constant 5 mm thickness for easy 2.5-axis CNC milling in V2), **Ø5 mm pivot shaft** in **MR105ZZ / 685ZZ** flanged bearings, fixed pushrod clevis hole radii (e.g., 20 mm / 25 mm).
- **Interface C — Rig Baseplate:** Standardized M5 bolted footprint allowing drop-in transfer from V1 desktop baseplate (acrylic/plywood) to V2 aluminium baseplate.

---

## 5. Documentation & Dual-PC GitHub Workflow

### 5.1 Documentation Cadence (3-Speed Rhythm)
- **As You Go (2 mins, raw bullets):** Log trade-offs in `01_docs/DECISION_LOG.md`, print/fitment issues in `01_docs/PROTOTYPING_LOG.md`, purchases in `01_docs/bom_and_cost/BOM_COST_TRACKER.csv`, and drop raw photos/screenshots into `01_docs/media/`.
- **Weekly (20–30 mins):** Update progress checkboxes here, sync with Command Center chat, verify key plots/data are committed.
- **Phase End & Offline Flights (Authored by Aadit):** Compile verified numbers, plots, and renders into a polished **10–16 page visual Engineering Design Booklet (PDF)** in Canva/Figma (or Overleaf) with a QR code linking to an **Unlisted YouTube** HIL demo video and this GitHub repo.

### 5.2 Laptop ↔ Main PC Workflow (Zero OneDrive)
- **Laptop (Project Lead + HIL + Travel):** Day-to-day planning, Python HIL, ESP32 firmware, documentation, CAD modeling, and benchtop testing.
- **Main PC (Simulation Workstation):** Heavy Ansys Fluent (CFD) and Ansys Mechanical (FEA / Topology Opt) solves.
- **Sync Habit:** Keep repo outside OneDrive (e.g., `C:\Projects\active-rear-wing`) on both machines. Always **`git pull` before starting** and **`git push` when stopping**. `.gitignore` blocks multi-GB Ansys solver files and `.mp4` videos; only lightweight `.STEP` inputs, aero-map `.csv`s, and `.png` plots sync via GitHub.

---

## 6. Preliminary Singapore BOM (V1)
*Full live cost & mass tracker in [`01_docs/bom_and_cost/BOM_COST_TRACKER.csv`](01_docs/bom_and_cost/BOM_COST_TRACKER.csv).*
*Local SG Vendors: **Sim Lim Tower (B1 / 3F)**, **Sgbotic**, **Cytron**, **Shopee / Amazon SG**.*

- **Electronics & Power (~S\$40–60):** 1–2× ESP32 DevKitC, 6V 5A DC PSU + barrel breakout + 1000 µF cap, breadboard/jumper/22 AWG wire kit.
- **Actuation & Sensing (~S\$34–52):** 2× DS3218 (or MG996R) metal-gear servos + 25T aluminium horns; 2× AS5600 magnetic encoders (*fallback: 2× 10 kΩ linear potentiometers*).
- **Mechanical & Structure (~S\$58–85):** 2× Ø6/8 mm carbon fiber spar rods (500 mm), M3 pushrods & ball-link clevises, MR105ZZ/685ZZ bearings, M3/M4 socket-head hardware + brass heat-set inserts, acrylic/plywood baseplate.
- **Filament (~S\$22–45):** 1–2 kg PETG or PLA+ (matte black / CF-look).
- **Estimated V1 Total:** **~S\$155–S\$245 SGD** (excl. 3D printer).

---

## 7. Phased Roadmap

> **`[OFFLINE FLIGHT]`** = Can be executed 100% offline during ~40+ hrs of SYD↔SIN↔ZRH daytime flights.

### Phase 1 — V1 Build (Dec 8 – Feb 9 | 9 Weeks)

- [ ] **Week 1 (Dec 8–14) — Architecture Freeze & Procurement**
  - [ ] Move repo out of OneDrive to `C:\Projects\active-rear-wing` & push initial commit to private GitHub repo.
  - [ ] Confirm 3D printer, Switzerland dates, and parallel certs.
  - [ ] Source V1 BOM in Singapore (Sim Lim Tower / Amazon SG / Shopee).
  - [ ] Pre-cache 2–3 FastF1 race sessions (Monza, Silverstone, Suzuka) into `05_hil_software/fastf1_cache/`.
  - [ ] Lock baseline airfoil & run initial 2D CFD baseline.

- [ ] **Week 2 (Dec 15–21) — Breadboard HIL Prototype**
  - [ ] Wire ESP32 + servos + external 6V PSU + encoders on breadboard; document in `04_firmware/schematics/PINOUT.md`.
  - [ ] Write minimal ESP32 serial receiver + software end-stops/slew limiter.
  - [ ] **`[OFFLINE FLIGHT]`** Build Python FastF1 mode controller (DRS, Downforce, Asymmetric, Airbrake) & live plotter using cached sessions.
  - [ ] Milestone: Live benchtop servos tracking real F1 telemetry.

- [ ] **Week 3 (Dec 22–28) — Primary Wing & Modular Linkage CAD**
  - [ ] **`[OFFLINE FLIGHT]`** Model mainplane segments (≤ 170 mm), split flaps, endplates, and CF spar channels in SOLIDWORKS.
  - [ ] **`[OFFLINE FLIGHT]`** Design & lock **Interfaces A, B, and C** (`INTERFACE_CONTROL.md`) for pylon bracket, bellcranks, and baseplate.
  - [ ] Export `.STEP` files to `02_cad/exports_step/` and push to GitHub for Main PC simulation.

- [ ] **Week 4 (Dec 29–Jan 4) — CFD Aero Map & Structural FEA / Topology Optimization**
  - [ ] Run 3D Ansys Fluent CFD across all 4 modes on Main PC; export $C_L$, $C_D$, $L/D$ aero map & pressure contours.
  - [ ] Run Ansys Mechanical FEA on peak Airbrake/Downforce loads.
  - [ ] Run Topology Optimization (2.5/3-axis CNC constraints) on pylon bracket & bellcrank; export optimized geometry.
  - [ ] **`[OFFLINE FLIGHT]`** Post-process simulation CSVs, generate clean plots, update `SIM_LOG.md`, and advance parallel certs.

- [ ] **Week 5 (Jan 5–11) — Switzerland Week Off *(Placeholder — shift to confirmed dates)***
  - [ ] Rest & travel.
  - [ ] **`[OFFLINE FLIGHT]`** *(Optional)* Polish SOLIDWORKS drawings, write Engineering Design Booklet outline, or prep certs on flights.

- [ ] **Week 6 (Jan 12–18) — FDM Printing & Mechanical Assembly**
  - [ ] Print wing segments, endplates, brackets, and bellcranks; log print iterations/tolerances in `PROTOTYPING_LOG.md`.
  - [ ] Install M3/M4 heat-set inserts, MR105ZZ bearings, CF spars, servos, encoders, and pushrods.
  - [ ] Dry-fit full mechanical sweep and verify zero binding across all 4 modes.

- [ ] **Week 7 (Jan 19–25) — Full HIL Integration & Calibration**
  - [ ] Calibrate AS5600 zero-points and map servo PWM ↔ true flap angle.
  - [ ] Tune slew-rate limits, end-stops, and serial loop rate (20–50 Hz).
  - [ ] Run first full-lap closed-loop HIL replays (Monza + Silverstone/Suzuka) with live Commanded vs. Actual logging.

- [ ] **Week 8 (Jan 26–Feb 1) — Hardware Verification & Structural Testing**
  - [ ] Execute V1 Test Plan (`06_testing/test_plans/TEST_PLAN_V1.md`):
    - [ ] Step-response & DRS latency test.
    - [ ] Full-lap HIL tracking RMSE & phase-lag analysis.
    - [ ] Static dead-weight load test vs. FEA deflection prediction.
  - [ ] Generate final validation plots & record raw demo video clips.

- [ ] **Week 9 (Feb 2–Feb 9) — V1 Freeze, Booklet Draft & Pack for Sydney**
  - [ ] Finalize V1 BOM cost & measured mass budget (`BOM_COST_TRACKER.csv`).
  - [ ] Edit & upload V1 HIL demo video to Unlisted YouTube.
  - [ ] **`[OFFLINE FLIGHT]`** Draft V1 sections of the **Engineering Design Booklet** (in your own voice) on SIN→SYD flight.
  - [ ] Disassemble wing along CF spars for safe luggage transport to Sydney.

### Phase 2 — V2 Upgrade (UNSW Term 1)
- [ ] **Milestone 2.1 (Weeks 1–3):** Complete UNSW Kirby Makerspace CNC induction; generate 2.5/3-axis CAM toolpaths for Topology-Optimized pylon bracket & bellcranks (6061-T6 aluminium).
- [ ] **Milestone 2.2 (Weeks 4–6):** Machine aluminium brackets/bellcranks; drop-in swap onto V1 wing via locked Interfaces A & B; upgrade rig baseplate.
- [ ] **Milestone 2.3 (Weeks 7–10):** Re-run static load & HIL repeatability tests; publish **V1 (FDM) vs. V2 (CNC Aluminium)** weight, stiffness, and backlash comparison + optional MATLAB/Simulink model; finalize **Engineering Design Booklet (PDF)** and public GitHub portfolio `README.md`.

---

## 8. Immediate Next Steps (Command Center Handoff)
1. Move this folder out of OneDrive to `C:\Projects\active-rear-wing` and run `git init` + push to your private GitHub repo.
2. Confirm `[TBD]` items in Section 2 (printer model, Switzerland dates, parallel certs).
3. Start **Week 1 Procurement** using `01_docs/bom_and_cost/BOM_COST_TRACKER.csv`.
