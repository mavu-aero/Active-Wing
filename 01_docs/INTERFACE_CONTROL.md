# Interface Control Document (ICD) — V1 → V2 Modularity

> **Purpose:** Lock exact mechanical datums, bolt patterns, and clearances so V1 (FDM 3D-printed) structural parts can be swapped for V2 (CNC-machined 6061-T6 aluminium at UNSW Kirby Makerspace) with **zero redesign** of the mainplane or split flaps.

---

## Interface A — Pylon-to-Mainplane Mounting Bracket
- **Role:** Transfers aerodynamic downforce/drag loads from the mainplane into the twin pylons. Primary candidate for **Topology Optimization + V2 CNC 6061-T6**.
- **Datum Plane:** Flat mounting pad recessed into underside/topside (swan-neck) of mainplane `[TBD: confirm swan-neck vs. bottom-mount in Week 3]`.
- **Fastener Pattern:** 4× **M4** socket-head cap screws on rectangular grid `[TBD: X × Y mm]`.
- **Alignment Feature:** 2× **Ø4.0 mm** dowel pin holes (slip/press fit).
- **V1 Material / Threads:** PETG/PLA+ with M4 brass heat-set inserts (OD 6.0 mm, L 6.0 mm).
- **V2 Material / Threads:** CNC 6061-T6 aluminium with tapped M4×0.7 holes.
- **CNC Constraint:** 2.5/3-axis accessible pockets, min internal corner radius ≥ 3.2 mm (for Ø6 mm endmill).

---

## Interface B — Flap Bellcrank & Hinge Axis
- **Role:** Converts servo pushrod linear motion into independent left/right split-flap rotation. Secondary candidate for **Topology Optimization + V2 CNC 6061-T6**.
- **Geometry Constraint:** Planar **2.5D profile**, constant thickness **5.0 mm** (waterjet/2.5-axis CNC friendly).
- **Pivot Shaft:** **Ø5.0 mm** stainless dowel / shoulder bolt riding in **MR105ZZ or 685ZZ** flanged ball bearings (5 mm ID × 10/11 mm OD).
- **Pushrod Attachment:** M3 ball-link clevis hole at lever radius `[TBD: e.g., 20 mm / 25 mm]`.
- **Encoder Coupling:** Coaxial diametrically magnetized magnet mount (Ø6 × 2.5 mm) aligned to AS5600 sensor PCB at ≤ 1.5 mm air gap.

---

## Interface C — Rig Baseplate Mount
- **Role:** Anchors twin pylons and servo housing to the benchtop test rig.
- **Fastener Pattern:** 4× **M5** bolts per pylon foot `[TBD: spacing mm]`.
- **V1 Baseplate:** 6–10 mm acrylic or plywood (~400 × 250 mm).
- **V2 Baseplate:** CNC aluminium plate (with optional future load-cell / strain-gauge mount footprint).

---

## Revision History
| Rev | Date | Changes |
| :--- | :--- | :--- |
| 0.1 | 2026-12-13 | Initial interface definitions created prior to Week 3 CAD freeze. |
