# PROJECT STATUS — Active Rear Wing (HIL Adaptive Split-Flap)

> **Command Center Dashboard** | Synced with [`PROJECT_PLAN.md`](PROJECT_PLAN.md), [`01_docs/DECISION_LOG.md`](01_docs/DECISION_LOG.md), [`01_docs/INTERFACE_CONTROL.md`](01_docs/INTERFACE_CONTROL.md), and [`01_docs/bom_and_cost/BOM_COST_TRACKER.csv`](01_docs/bom_and_cost/BOM_COST_TRACKER.csv)
> **Last Updated:** 2026-12-16 | **Current Phase:** Phase 1 (V1 Build) — **Sprint 1 (Dec 13–20)**

---

## 1. Executive Snapshot

| Metric | Status |
| :--- | :--- |
| **Current Sprint** | **Sprint 1 (Dec 13–20):** Setup, Breadboard HIL & P2S Stage 0 Coupons |
| **Overall Health** | On Track — Master planning, folder structure, and GitHub sync (`mavu-aero/Active-Wing`) complete |
| **Locked Decisions** | 15/15 Baselines locked (`DEC-001` to `DEC-007` in `01_docs/DECISION_LOG.md`) |
| **Next Major Gate** | Bambu Lab P2S Arrival (~Dec 18) → Stage 0 Tolerance Coupons |
| **V1 Hardware Freeze** | Feb 12, 2027 *(Flight to Sydney: Feb 13 \| Ski Week Off: Jan 12–18)* |
| **V1 Est. BOM (Planned + Deferred)** | **S$212.00** (`S$0.00` spent; `S$196.00` planned for SG run + `S$16.00` deferred spars) |

---

## 2. 5-Swimlane Tracker (Sprint 1: Dec 13–20)

| Swimlane | Sprint 1 Objective | Status | Next Immediate Action |
| :--- | :--- | :---: | :--- |
| **CFD / FEA Sim** | Intro to Ansys Fluent cert → `CFD-000` (2D Re-independence) & `CFD-001` (2D airfoil/slot trade study) | **Up Next** | Start Ansys Fluent certification modules on Main PC |
| **HIL Coding** | Pre-cache Monza, Silverstone, Suzuka (`05_hil_software/fastf1_cache/`) & draft Python mode logic | Queued | Spin up HIL Python chat / cache sessions |
| **Electrical / Firmware** | VS Code + PlatformIO (`framework = arduino`) on owned ESP32; USB-Serial echo & PWM test | **In Progress** | Cirkit ESP32 sim verified (`04_firmware/schematics/PINOUT.md`); flash `04_firmware/esp32_controller/` to physical ESP32 after CFD |
| **Mechanical / CAD** | Prep Stage 0 tolerance coupons (bearing seats, M3/M4 inserts, AS5600 mount); CSWA prep | Queued | Model Stage 0 test coupons before P2S arrives |
| **Mfg & Procurement** | Receive Bambu P2S (~Dec 18), print Stage 0 coupons, execute SG hardware run | Queued | Plan Sim Lim / Shopee / RC shop hardware run |

---

## 3. Milestone Roadmap

- [x] **Phase 0 (Dec 13):** Systems & Mechanical planning complete; master docs, ICD, BOM tracker, and GitHub repo live.
- [ ] **Sprint 1 (Dec 13–20):** Ansys Fluent prep (`CFD-000`/`CFD-001`), FastF1 cache, ESP32 PlatformIO setup, SG hardware run, P2S Stage 0 coupons.
- [ ] **Sprint 2 (Dec 21–Jan 3):** Stage 1 "Iron Bird" single-flap HIL testbed + 2D airfoil lock + start 3D wing CAD & 3D CFD.
- [ ] **Sprint 3 (Jan 4–11):** Full `400 mm` wing CAD freeze, lock Interfaces A/B/C & spar (`BOM-07`), FEA + Topology Optimization.
- [ ] **Ski Week Off (Jan 12–18):** Rest & ski *(SIN↔ZRH `[OFFLINE FLIGHT]` blocks: CSWA/CAD polish, MATLAB Onramp, CFD/FEA CSV post-processing, booklet layout)*.
- [ ] **Sprint 4 (Jan 19–Feb 1):** Full V1.0 print & assembly, custom harness, encoder calibration, full-lap HIL replays, V1.1 rapid iteration.
- [ ] **Sprint 5 (Feb 2–12):** `TEST_PLAN_V1.md` verification (step-response, lap RMSE, static load vs. FEA), Simulink fit (stretch), Unlisted YouTube demo, flat-pack for Feb 13 flight.
- [ ] **Phase 2 (UNSW Term 1):** Kirby Makerspace CNC 6061-T6 swap (Interfaces A & B + baseplate), V1 vs. V2 comparison, final Canva + LaTeX Design Booklet.

---

## 4. BOM & Purchasing Status (V1)

*Source of truth: [`01_docs/bom_and_cost/BOM_COST_TRACKER.csv`](01_docs/bom_and_cost/BOM_COST_TRACKER.csv)*

- **Owned (1):** `BOM-01` ESP32 Starter Kit (`S$0.00`)
- **To Buy — SG Hardware Run (10 items, Est. `S$196.00`):**
  - `BOM-02` ESP32 Screw-Terminal Breakout (`~S$8`)
  - `BOM-03` 2× Digital Metal-Gear PWM Servos (`6V, ≥6–10 kg·cm, ≤0.18 s/60°`, low-profile `≤30 mm` preferred; `~S$36`)
  - `BOM-04` 2× AS5600 12-bit I2C Encoders + diametric magnets *(fallback: 10k linear pots)* (`~S$14`)
  - `BOM-05` `6V 5A` DC Wall Adapter + screw-terminal barrel jack + `1000 µF` cap + WAGO 221s (`~S$20`)
  - `BOM-06` Compact USB-C Soldering Iron + lead-free solder + heat-shrink (`~S$30`)
  - `BOM-08` 4× M3 Pushrods & Ball-Link Clevises (`~S$14`)
  - `BOM-09` MR105ZZ / 685ZZ Flanged Bearings (pack of 10; `~S$10`)
  - `BOM-10` M3/M4 Socket-Head Hardware + Brass Heat-Set Inserts (`~S$22`)
  - `BOM-11` 1 kg PETG / PETG-CF / ASA Filament (`~S$30`)
  - `BOM-12` Baseplate / Chassis Enclosure material (`~S$12`)
- **Deferred to CAD/FEA (1):** `BOM-07` 2× Primary Wing Spars — CF vs. aluminium (`~S$16`)
- **Future V2 (1):** `BOM-13` 6061-T6 Aluminium Stock (`~S$35`)

---

## 5. Active Blockers, Risks & Open TBDs

| Type | Item | Impact / Notes | Target Resolution |
| :--- | :--- | :--- | :--- |
| **Lead Time** | Bambu Lab P2S delivery (~Dec 18) | Gates Stage 0 tolerance coupon prints | ~Dec 18 |
| **Procurement** | SG hardware run (servos, AS5600, PSU, iron, bearings, filament) | Needed before Stage 1 Iron Bird build; confirm exact servo dimensions before finalizing DRS pod CAD | End of Sprint 1 (Dec 20) |
| **Design TBD** | `INTERFACE_CONTROL.md` dimensions (single vs. twin swan-neck, M4/M5 patterns, bellcrank lever radius) | Must lock before full-wing print & V2 CNC compatibility | Sprint 3 CAD Freeze (Jan 11) |
| **Design TBD** | Primary Wing Spar sizing (`BOM-07`) | Depends on 2D airfoil thickness (`CFD-001`) & 3D peak loads | Sprint 3 (Jan 11) |
| **Cert Balance** | Parallel certs (CSWA, Ansys CFD/FEA, MATLAB/Simulink) | Keep weekly scope realistic; use `[OFFLINE FLIGHT]` blocks for cert modules & post-processing | Ongoing |
