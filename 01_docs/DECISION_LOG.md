# Engineering Decision Log (ADR)

> **How to use:** Log every meaningful architectural, mechanical, electrical, or software trade-off the day you make it (4–6 lines max). This feeds directly into your final Engineering Design Booklet and internship interviews.

---

## Decision Matrix Template (Use for Major Component Choices)

| Criterion (Weight) | Option A | Option B | Option C |
| :--- | :---: | :---: | :---: |
| Performance / Accuracy (30%) | /5 | /5 | /5 |
| Weight / Packaging (25%) | /5 | /5 | /5 |
| Cost & SG Availability (20%) | /5 | /5 | /5 |
| V1→V2 Modularity / Ease of Build (25%) | /5 | /5 | /5 |
| **Weighted Total** | **0.0** | **0.0** | **0.0** |

---

## Logged Decisions

### DEC-001 — Target Wing Scale & Modular Print Envelope
- **Date:** 2026-12-08
- **Status:** Accepted
- **Context:** Need a visually impactful portfolio test rig that prints on a home FDM printer (likely Bambu A1 Mini 180 mm³ or A1/P1S 256 mm³) and survives SIN↔SYD luggage transport.
- **Options Considered:** (1) 1:3 scale (~320 mm span), (2) 1:2.5 scale (~400 mm span), (3) 1:2 scale (~500 mm span).
- **Decision:** **~1:2.5 scale (400 mm total span, 200 mm left/right split flaps)** with max printed segment ≤ 170 mm joined over dual continuous carbon fiber spar rods.
- **Rationale:** Balances portfolio presence, manageable servo torque, A1 Mini compatibility, and flat-pack disassembly for travel.

### DEC-002 — Microcontroller Platform
- **Date:** 2026-12-08
- **Status:** Accepted
- **Context:** Need fast USB-Serial HIL telemetry, PWM servo control, and dual rotary encoder feedback.
- **Options Considered:** (1) Arduino Nano/Uno, (2) ESP32 DevKitC, (3) STM32 / Teensy 4.0.
- **Decision:** **ESP32 DevKitC** (upgradeable later if needed).
- **Rationale:** Dual hardware I2C buses (`Wire`, `Wire1`) natively support two fixed-address (`0x36`) AS5600 magnetic encoders without an I2C multiplexer, with ample CPU headroom and low cost in Singapore.

### DEC-003 — Non-Wind-Tunnel V1 Hardware Validation Strategy
- **Date:** 2026-12-08
- **Status:** Accepted
- **Context:** Neither home nor UNSW has an accessible wind tunnel for this rig.
- **Decision:** Validate aerodynamics virtually via **Ansys Fluent (2D→3D CFD)** and validate hardware physically via **(1) DRS step-response/latency**, **(2) full-lap FastF1 HIL tracking RMSE**, and **(3) static dead-weight structural load testing** against FEA predictions.
- **Rationale:** Rigorously connects CFD → FEA → physical hardware verification using motorsport/aerospace HIL methodology.

### DEC-004 — Dual-PC Collaboration & Documentation Architecture
- **Date:** 2026-12-13
- **Status:** Accepted
- **Context:** Project spearheaded on Laptop while Ansys CFD/FEA runs on Main PC; OneDrive is full and unreliable for Git/Ansys.
- **Decision:** Private **GitHub repo** (outside OneDrive) for code, Markdown docs, CSVs, and SOLIDWORKS CAD; local SSD only for heavy Ansys solver files (committing only CSV/PNG outputs); **Unlisted YouTube** for demo videos; author-written **Engineering Design Booklet (PDF)** at phase end.
- **Rationale:** Clean offline-flight workflow, zero sync corruption, and recruiter-ready portfolio outputs.
