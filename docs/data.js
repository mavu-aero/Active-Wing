window.ARW_DATA = {
    "meta":  {
                 "projectName":  "Active Rear Wing",
                 "subtitle":  "1:2.5 Scale HIL Adaptive Split-Flap Aero Rig",
                 "repo":  "mavu-aero/Active-Wing",
                 "lead":  "Aadit",
                 "generatedAt":  "2026-12-22T14:45:24Z",
                 "startDate":  "2026-12-13",
                 "v1FreezeDate":  "2027-02-12",
                 "sydneyFlightDate":  "2027-02-13",
                 "skiWeekStart":  "2027-01-12",
                 "skiWeekEnd":  "2027-01-18",
                 "p2sArrivalDate":  "2026-12-18",
                 "wipLimit":  2,
                 "processedAirfoils":  [
                                           "EPPLER E423_inv",
                                           "NASA LS(1)-0413_inv",
                                           "Selig S1223 RTL_inv",
                                           "WORTMANN FX 63-137_inv"
                                       ]
             },
    "sprints":  [
                    {
                        "id":  "P0",
                        "name":  "Phase 0: Baseline \u0026 Architecture",
                        "start":  "2026-12-13",
                        "end":  "2026-12-13",
                        "phase":  "V1",
                        "isOff":  false,
                        "status":  "done"
                    },
                    {
                        "id":  "S1",
                        "name":  "Sprint 1: Setup, Breadboard HIL \u0026 Stage 0",
                        "start":  "2026-12-13",
                        "end":  "2026-12-20",
                        "phase":  "V1",
                        "isOff":  false,
                        "status":  "active"
                    },
                    {
                        "id":  "S2",
                        "name":  "Sprint 2: Stage 1 Iron Bird Single-Flap Rig",
                        "start":  "2026-12-21",
                        "end":  "2027-01-03",
                        "phase":  "V1",
                        "isOff":  false,
                        "status":  "queued"
                    },
                    {
                        "id":  "S3",
                        "name":  "Sprint 3: Full Wing CAD Freeze, FEA \u0026 TopOpt",
                        "start":  "2027-01-04",
                        "end":  "2027-01-11",
                        "phase":  "V1",
                        "isOff":  false,
                        "status":  "queued"
                    },
                    {
                        "id":  "SKI",
                        "name":  "Switzerland Ski Week Off (+ Offline Flights)",
                        "start":  "2027-01-12",
                        "end":  "2027-01-18",
                        "phase":  "V1",
                        "isOff":  true,
                        "status":  "queued"
                    },
                    {
                        "id":  "S4",
                        "name":  "Sprint 4: Full V1.0 Assembly \u0026 V1.1 Iteration",
                        "start":  "2027-01-19",
                        "end":  "2027-02-01",
                        "phase":  "V1",
                        "isOff":  false,
                        "status":  "queued"
                    },
                    {
                        "id":  "S5",
                        "name":  "Sprint 5: Hardware Verification, Video \u0026 Pack",
                        "start":  "2027-02-02",
                        "end":  "2027-02-12",
                        "phase":  "V1",
                        "isOff":  false,
                        "status":  "queued"
                    },
                    {
                        "id":  "P2",
                        "name":  "Phase 2: UNSW V2 CNC 6061-T6 Upgrade",
                        "start":  "2027-02-15",
                        "end":  "2027-04-30",
                        "phase":  "V2",
                        "isOff":  false,
                        "status":  "queued"
                    }
                ],
    "trlSubsystems":  [
                          {
                              "id":  "aero",
                              "name":  "Aero / CFD",
                              "trl":  2,
                              "targetTrl":  5,
                              "stageNote":  "4 airfoil profiles processed; 2D Fluent trade study active"
                          },
                          {
                              "id":  "mech",
                              "name":  "Mechanical / CAD",
                              "trl":  1,
                              "targetTrl":  5,
                              "stageNote":  "15/15 baselines locked; Stage 0 tolerance coupons next"
                          },
                          {
                              "id":  "elec",
                              "name":  "Electrical / Firmware",
                              "trl":  1,
                              "targetTrl":  5,
                              "stageNote":  "ESP32 owned; PlatformIO setup \u0026 PWM smoke test queued"
                          },
                          {
                              "id":  "hil",
                              "name":  "HIL Telemetry / Controls",
                              "trl":  1,
                              "targetTrl":  5,
                              "stageNote":  "FastF1 cache \u0026 4-mode state machine queued"
                          },
                          {
                              "id":  "mfg",
                              "name":  "Mfg / Hardware Rig",
                              "trl":  1,
                              "targetTrl":  5,
                              "stageNote":  "Bambu Lab P2S arriving ~Dec 18; SG hardware run planned"
                          }
                      ],
    "tasks":  [
                  {
                      "id":  "T-001",
                      "title":  "Lock 15 project baselines, ICD, BOM \u0026 GitHub repo",
                      "swimlane":  "Systems",
                      "sprint":  "P0",
                      "status":  "done",
                      "weight":  3,
                      "critical":  true,
                      "offline":  false,
                      "completedDate":  "2026-12-13",
                      "notes":  "DEC-001 to DEC-007 locked"
                  },
                  {
                      "id":  "T-002",
                      "title":  "Aerofoil literature review \u0026 2-element combo screening",
                      "swimlane":  "CFD / FEA",
                      "sprint":  "S1",
                      "status":  "done",
                      "weight":  3,
                      "critical":  true,
                      "offline":  false,
                      "completedDate":  "2026-12-15",
                      "notes":  "CFD001 reviews in 01_docs/"
                  },
                  {
                      "id":  "T-003",
                      "title":  "Pre-process 4 candidate aerofoil profiles for Fluent",
                      "swimlane":  "CFD / FEA",
                      "sprint":  "S1",
                      "status":  "done",
                      "weight":  2,
                      "critical":  true,
                      "offline":  false,
                      "completedDate":  "2026-12-16",
                      "notes":  "4 profiles in 02_Processed/"
                  },
                  {
                      "id":  "T-004",
                      "title":  "Run CFD-000 (2D Re-independence) \u0026 CFD-001 (2D airfoil trade)",
                      "swimlane":  "CFD / FEA",
                      "sprint":  "S1",
                      "status":  "active",
                      "weight":  5,
                      "critical":  true,
                      "offline":  false,
                      "completedDate":  null,
                      "notes":  "30/50/80 m/s; TE \u003e= 1.2 mm"
                  },
                  {
                      "id":  "T-005",
                      "title":  "Pre-cache Monza, Silverstone \u0026 Suzuka in FastF1 + mode logic",
                      "swimlane":  "HIL Coding",
                      "sprint":  "S1",
                      "status":  "queued",
                      "weight":  3,
                      "critical":  false,
                      "offline":  false,
                      "completedDate":  null,
                      "notes":  "05_hil_software/fastf1_cache/"
                  },
                  {
                      "id":  "T-006",
                      "title":  "Init ESP32 PlatformIO project; verify USB-Serial \u0026 PWM test",
                      "swimlane":  "Electrical",
                      "sprint":  "S1",
                      "status":  "queued",
                      "weight":  3,
                      "critical":  false,
                      "offline":  false,
                      "completedDate":  null,
                      "notes":  "framework = arduino"
                  },
                  {
                      "id":  "T-007",
                      "title":  "Model \u0026 print Stage 0 tolerance coupons on Bambu P2S",
                      "swimlane":  "Mechanical",
                      "sprint":  "S1",
                      "status":  "queued",
                      "weight":  3,
                      "critical":  true,
                      "offline":  false,
                      "completedDate":  null,
                      "notes":  "Bearing seats, M3/M4 inserts, AS5600 mount (gated by ~Dec 18 P2S)"
                  },
                  {
                      "id":  "T-008",
                      "title":  "Execute SG hardware run (servos, AS5600, 6V 5A PSU, iron, PETG)",
                      "swimlane":  "Mfg / Test",
                      "sprint":  "S1",
                      "status":  "queued",
                      "weight":  4,
                      "critical":  true,
                      "offline":  false,
                      "completedDate":  null,
                      "notes":  "Est. S$196; confirm servo dims for DRS pod CAD"
                  },
                  {
                      "id":  "T-009",
                      "title":  "Design \u0026 print Stage 1 Iron Bird (40 mm single-flap slice)",
                      "swimlane":  "Mechanical",
                      "sprint":  "S2",
                      "status":  "queued",
                      "weight":  5,
                      "critical":  true,
                      "offline":  false,
                      "completedDate":  null,
                      "notes":  "1 hinge, 1 bellcrank, 1 servo, 1 pushrod, 1 encoder"
                  },
                  {
                      "id":  "T-010",
                      "title":  "Close HIL loop on Iron Bird: FastF1 -\u003e ESP32 -\u003e Servo -\u003e AS5600",
                      "swimlane":  "HIL Coding",
                      "sprint":  "S2",
                      "status":  "queued",
                      "weight":  5,
                      "critical":  true,
                      "offline":  false,
                      "completedDate":  null,
                      "notes":  "Tune end-stops \u0026 slew limits; log backlash fixes"
                  },
                  {
                      "id":  "T-011",
                      "title":  "Finalize 2D airfoil + slot geometry; start 3D 4-mode Fluent map",
                      "swimlane":  "CFD / FEA",
                      "sprint":  "S2",
                      "status":  "queued",
                      "weight":  5,
                      "critical":  true,
                      "offline":  false,
                      "completedDate":  null,
                      "notes":  "CFD-002 to CFD-005 at 40-50 m/s"
                  },
                  {
                      "id":  "T-012",
                      "title":  "Full 400 mm split-flap wing CAD freeze \u0026 lock Interfaces A/B/C",
                      "swimlane":  "Mechanical",
                      "sprint":  "S3",
                      "status":  "queued",
                      "weight":  8,
                      "critical":  true,
                      "offline":  false,
                      "completedDate":  null,
                      "notes":  "Size primary spar (BOM-07); flat-pack 2x200 mm halves"
                  },
                  {
                      "id":  "T-013",
                      "title":  "Run FEA-001/002 peak loads \u0026 Topology Optimization (CNC draw)",
                      "swimlane":  "CFD / FEA",
                      "sprint":  "S3",
                      "status":  "queued",
                      "weight":  5,
                      "critical":  true,
                      "offline":  false,
                      "completedDate":  null,
                      "notes":  "Swan-neck bracket (Int. A) \u0026 bellcrank (Int. B)"
                  },
                  {
                      "id":  "T-014",
                      "title":  "Start early P2S prints of base enclosure \u0026 endplates",
                      "swimlane":  "Mfg / Test",
                      "sprint":  "S3",
                      "status":  "queued",
                      "weight":  2,
                      "critical":  false,
                      "offline":  false,
                      "completedDate":  null,
                      "notes":  "Before Jan 12 departure"
                  },
                  {
                      "id":  "T-015",
                      "title":  "Offline flight block: CSWA prep, MATLAB Onramp \u0026 CFD CSV post-proc",
                      "swimlane":  "Systems",
                      "sprint":  "SKI",
                      "status":  "queued",
                      "weight":  3,
                      "critical":  false,
                      "offline":  true,
                      "completedDate":  null,
                      "notes":  "SIN\u003c-\u003eZRH flights; draft Canva booklet + LaTeX"
                  },
                  {
                      "id":  "T-016",
                      "title":  "Print full V1.0 wing, swan-neck, DRS pod \u0026 base on Bambu P2S",
                      "swimlane":  "Mfg / Test",
                      "sprint":  "S4",
                      "status":  "queued",
                      "weight":  6,
                      "critical":  true,
                      "offline":  false,
                      "completedDate":  null,
                      "notes":  "PETG / PETG-CF / ASA matte black"
                  },
                  {
                      "id":  "T-017",
                      "title":  "Assemble V1.0: heat-set inserts, bearings, spars \u0026 soldered harness",
                      "swimlane":  "Electrical",
                      "sprint":  "S4",
                      "status":  "queued",
                      "weight":  5,
                      "critical":  true,
                      "offline":  false,
                      "completedDate":  null,
                      "notes":  "Zero exposed wire mess; 1x USB-C + 1x 6V DC exit"
                  },
                  {
                      "id":  "T-018",
                      "title":  "Calibrate L/R AS5600 zero-points, full-lap replays \u0026 V1.1 fixes",
                      "swimlane":  "HIL Coding",
                      "sprint":  "S4",
                      "status":  "queued",
                      "weight":  5,
                      "critical":  true,
                      "offline":  false,
                      "completedDate":  null,
                      "notes":  "Monza + Silverstone/Suzuka closed-loop replays"
                  },
                  {
                      "id":  "T-019",
                      "title":  "Execute TEST_PLAN_V1 (Step-response, Lap RMSE, Static Load vs FEA)",
                      "swimlane":  "Mfg / Test",
                      "sprint":  "S5",
                      "status":  "queued",
                      "weight":  6,
                      "critical":  true,
                      "offline":  false,
                      "completedDate":  null,
                      "notes":  "Save raw CSVs in 06_testing/logs/"
                  },
                  {
                      "id":  "T-020",
                      "title":  "Finalize actual BOM/mass, shoot Unlisted YouTube demo \u0026 flat-pack",
                      "swimlane":  "Systems",
                      "sprint":  "S5",
                      "status":  "queued",
                      "weight":  4,
                      "critical":  true,
                      "offline":  false,
                      "completedDate":  null,
                      "notes":  "V1 Hardware Freeze Feb 12; Flight Feb 13"
                  },
                  {
                      "id":  "T-021",
                      "title":  "Offline flight block: Author V1 Engineering Design Booklet (Canva/LaTeX)",
                      "swimlane":  "Systems",
                      "sprint":  "S5",
                      "status":  "queued",
                      "weight":  3,
                      "critical":  false,
                      "offline":  true,
                      "completedDate":  null,
                      "notes":  "Feb 13 SIN-\u003eSYD flight"
                  },
                  {
                      "id":  "T-022",
                      "title":  "UNSW Kirby Makerspace CNC induction \u0026 6061-T6 CAM toolpaths",
                      "swimlane":  "Mechanical",
                      "sprint":  "P2",
                      "status":  "queued",
                      "weight":  4,
                      "critical":  false,
                      "offline":  false,
                      "completedDate":  null,
                      "notes":  "Interfaces A \u0026 B drop-in swap"
                  },
                  {
                      "id":  "T-023",
                      "title":  "Machine V2 aluminium parts, re-test V1 vs V2 \u0026 publish portfolio",
                      "swimlane":  "Mfg / Test",
                      "sprint":  "P2",
                      "status":  "queued",
                      "weight":  5,
                      "critical":  false,
                      "offline":  false,
                      "completedDate":  null,
                      "notes":  "Weight, stiffness \u0026 backlash delta + Simulink fit"
                  }
              ],
    "interfaces":  [
                       {
                           "id":  "INT-A",
                           "name":  "Swan-Neck Pylon-to-Mainplane Bracket",
                           "datum":  "4x M4 + 2x Ø4 mm pins",
                           "v1":  "PETG + M4 heat-set",
                           "v2":  "CNC 6061-T6 tapped M4",
                           "lockTarget":  "2027-01-11",
                           "status":  "TBD"
                       },
                       {
                           "id":  "INT-B",
                           "name":  "Flap Bellcrank \u0026 Hinge Axis",
                           "datum":  "5.0 mm planar 2.5D, Ø5 mm MR105ZZ",
                           "v1":  "PETG + ball-link",
                           "v2":  "CNC 6061-T6 2.5-axis",
                           "lockTarget":  "2027-01-11",
                           "status":  "TBD"
                       },
                       {
                           "id":  "INT-C",
                           "name":  "Rig Baseplate Mount",
                           "datum":  "4x M5 per pylon foot",
                           "v1":  "6-10 mm acrylic/printed",
                           "v2":  "CNC aluminium baseplate",
                           "lockTarget":  "2027-01-11",
                           "status":  "TBD"
                       }
                   ],
    "tests":  [
                  {
                      "id":  "TEST-01",
                      "name":  "Step-Response \u0026 DRS Actuation Dynamics",
                      "metrics":  "10-90% rise time, settling (+/-1°), overshoot, L/R symmetry",
                      "status":  "Queued"
                  },
                  {
                      "id":  "TEST-02",
                      "name":  "Full-Lap FastF1 HIL Replay (Monza \u0026 Silverstone)",
                      "metrics":  "Commanded vs Actual RMSE (°), phase lag (ms), 0 dropped packets",
                      "status":  "Queued"
                  },
                  {
                      "id":  "TEST-03",
                      "name":  "Static Dead-Weight Structural Load Test",
                      "metrics":  "Measured vs FEA deflection (mm), angle drift (°), 0 mm permanent set",
                      "status":  "Queued"
                  }
              ],
    "risks":  [
                  {
                      "id":  "RSK-01",
                      "title":  "Bambu Lab P2S delivery delay",
                      "category":  "Lead Time",
                      "likelihood":  2,
                      "impact":  3,
                      "mitigation":  "Pre-model Stage 0 coupons \u0026 progress CFD/ESP32 in parallel",
                      "target":  "2026-12-18"
                  },
                  {
                      "id":  "RSK-02",
                      "title":  "Servo dimensions mismatch DRS pod envelope",
                      "category":  "Procurement",
                      "likelihood":  2,
                      "impact":  2,
                      "mitigation":  "Confirm physical SKU dims during Sprint 1 SG hardware run before freezing pod CAD",
                      "target":  "2026-12-20"
                  },
                  {
                      "id":  "RSK-03",
                      "title":  "Interface A/B/C tolerance drift between V1 \u0026 V2",
                      "category":  "Design TBD",
                      "likelihood":  2,
                      "impact":  3,
                      "mitigation":  "Validate press-fits on Stage 0 coupons; freeze ICD by Jan 11",
                      "target":  "2027-01-11"
                  },
                  {
                      "id":  "RSK-04",
                      "title":  "Primary spar sizing blocked until 2D airfoil + 3D loads",
                      "category":  "Design TBD",
                      "likelihood":  1,
                      "impact":  2,
                      "mitigation":  "Complete CFD-001 in Sprint 1; size CF vs alu rod in Sprint 3",
                      "target":  "2027-01-11"
                  },
                  {
                      "id":  "RSK-05",
                      "title":  "Parallel cert load vs hardware build schedule",
                      "category":  "Scope",
                      "likelihood":  2,
                      "impact":  2,
                      "mitigation":  "Timebox cert modules into ~40 hrs of [OFFLINE FLIGHT] blocks",
                      "target":  "Ongoing"
                  }
              ],
    "certs":  [
                  {
                      "id":  "CERT-01",
                      "name":  "Ansys CFD (Fluent)",
                      "window":  "Early V1",
                      "progress":  15,
                      "status":  "Active"
                  },
                  {
                      "id":  "CERT-02",
                      "name":  "SOLIDWORKS CSWA",
                      "window":  "Early V1",
                      "progress":  0,
                      "status":  "Queued"
                  },
                  {
                      "id":  "CERT-03",
                      "name":  "MATLAB Onramp",
                      "window":  "Mid V1 / Flights",
                      "progress":  0,
                      "status":  "Queued"
                  },
                  {
                      "id":  "CERT-04",
                      "name":  "Ansys FEA (Mechanical)",
                      "window":  "Mid V1 / Flights",
                      "progress":  0,
                      "status":  "Queued"
                  },
                  {
                      "id":  "CERT-05",
                      "name":  "MATLAB Simulink",
                      "window":  "Late V1 / V2",
                      "progress":  0,
                      "status":  "Queued"
                  }
              ],
    "bom":  [
                {
                    "id":  "BOM-01",
                    "phase":  "V1",
                    "subsystem":  "Electronics",
                    "component":  "ESP32 Starter Kit",
                    "spec":  "ESP32 + breadboard + jumpers (already owned)",
                    "qty":  1,
                    "estUnitSgd":  0,
                    "estTotalSgd":  0,
                    "actualUnitSgd":  0,
                    "actualTotalSgd":  0,
                    "estMassG":  25,
                    "actualMassG":  null,
                    "vendor":  "Owned",
                    "status":  "Owned",
                    "notes":  "Zero-cost start for Sprint 1"
                },
                {
                    "id":  "BOM-02",
                    "phase":  "V1",
                    "subsystem":  "Electronics",
                    "component":  "ESP32 Screw-Terminal Breakout Board",
                    "spec":  "Matches owned ESP32 pin count",
                    "qty":  1,
                    "estUnitSgd":  8,
                    "estTotalSgd":  8,
                    "actualUnitSgd":  null,
                    "actualTotalSgd":  null,
                    "estMassG":  25,
                    "actualMassG":  null,
                    "vendor":  "Shopee / Sim Lim",
                    "status":  "Planned",
                    "notes":  "Clean tool-less wiring inside base"
                },
                {
                    "id":  "BOM-03",
                    "phase":  "V1",
                    "subsystem":  "Actuation",
                    "component":  "Digital Metal-Gear PWM Servos",
                    "spec":  "6V \u003e=6-10kg-cm \u003c=0.18s/60deg (Prefer low-profile \u003c=30mm; fallback DS3218/MG996R)",
                    "qty":  2,
                    "estUnitSgd":  18,
                    "estTotalSgd":  36,
                    "actualUnitSgd":  null,
                    "actualTotalSgd":  null,
                    "estMassG":  100,
                    "actualMassG":  null,
                    "vendor":  "SG Shop / Shopee / Amazon SG",
                    "status":  "Planned",
                    "notes":  "Exact SKU picked at hardware run"
                },
                {
                    "id":  "BOM-04",
                    "phase":  "V1",
                    "subsystem":  "Sensing",
                    "component":  "Angle Feedback Sensors",
                    "spec":  "Primary: AS5600 12-bit I2C pre-soldered + diametric magnet (Fallback: 10k linear pot)",
                    "qty":  2,
                    "estUnitSgd":  7,
                    "estTotalSgd":  14,
                    "actualUnitSgd":  null,
                    "actualTotalSgd":  null,
                    "estMassG":  10,
                    "actualMassG":  null,
                    "vendor":  "Shopee / Cytron / Sgbotic",
                    "status":  "Planned",
                    "notes":  "Open to innovative alternatives"
                },
                {
                    "id":  "BOM-05",
                    "phase":  "V1",
                    "subsystem":  "Power",
                    "component":  "6V 5A DC Wall Adapter + Screw-Terminal Barrel Jack",
                    "spec":  "Dedicated servo rail + 1000uF cap + WAGO 221 connectors",
                    "qty":  1,
                    "estUnitSgd":  20,
                    "estTotalSgd":  20,
                    "actualUnitSgd":  null,
                    "actualTotalSgd":  null,
                    "estMassG":  0,
                    "actualMassG":  null,
                    "vendor":  "Sim Lim Tower",
                    "status":  "Planned",
                    "notes":  "Off-wing PSU; zero-solder clamp"
                },
                {
                    "id":  "BOM-06",
                    "phase":  "V1",
                    "subsystem":  "Tools",
                    "component":  "Compact USB-C Soldering Iron + Lead-Free Solder + Heat-Shrink",
                    "spec":  "Basic adjustable USB-C iron or Pinecil V2",
                    "qty":  1,
                    "estUnitSgd":  30,
                    "estTotalSgd":  30,
                    "actualUnitSgd":  null,
                    "actualTotalSgd":  null,
                    "estMassG":  0,
                    "actualMassG":  null,
                    "vendor":  "Shopee / Sim Lim",
                    "status":  "Planned",
                    "notes":  "For clean harnesses \u0026 heat-set inserts"
                },
                {
                    "id":  "BOM-07",
                    "phase":  "V1",
                    "subsystem":  "Structure",
                    "component":  "Primary Wing Spars (TBD in CAD/FEA)",
                    "spec":  "CF or Aluminium rods sized after airfoil \u0026 loads",
                    "qty":  2,
                    "estUnitSgd":  8,
                    "estTotalSgd":  16,
                    "actualUnitSgd":  null,
                    "actualTotalSgd":  null,
                    "estMassG":  40,
                    "actualMassG":  null,
                    "vendor":  "SG RC / Hardware Shop",
                    "status":  "Deferred_CAD",
                    "notes":  "Must allow flat-pack disassembly"
                },
                {
                    "id":  "BOM-08",
                    "phase":  "V1",
                    "subsystem":  "Linkages",
                    "component":  "M3 Pushrods \u0026 Ball-Link Clevises",
                    "spec":  "Short stiff links for central F1 DRS pod",
                    "qty":  4,
                    "estUnitSgd":  3.5,
                    "estTotalSgd":  14,
                    "actualUnitSgd":  null,
                    "actualTotalSgd":  null,
                    "estMassG":  15,
                    "actualMassG":  null,
                    "vendor":  "RC Shop / Shopee",
                    "status":  "Planned",
                    "notes":  "Low-slop ball links"
                },
                {
                    "id":  "BOM-09",
                    "phase":  "V1",
                    "subsystem":  "Bearings",
                    "component":  "Miniature Flanged Ball Bearings",
                    "spec":  "MR105ZZ or 685ZZ (pack of 10)",
                    "qty":  1,
                    "estUnitSgd":  10,
                    "estTotalSgd":  10,
                    "actualUnitSgd":  null,
                    "actualTotalSgd":  null,
                    "estMassG":  20,
                    "actualMassG":  null,
                    "vendor":  "Shopee / Bearing Shop",
                    "status":  "Planned",
                    "notes":  "5mm flap pivot shafts"
                },
                {
                    "id":  "BOM-10",
                    "phase":  "V1",
                    "subsystem":  "Fasteners",
                    "component":  "M3 \u0026 M4 Socket-Head Hardware + Brass Heat-Set Inserts",
                    "spec":  "Assortment + M3/M4 inserts (or captive hex nuts)",
                    "qty":  1,
                    "estUnitSgd":  22,
                    "estTotalSgd":  22,
                    "actualUnitSgd":  null,
                    "actualTotalSgd":  null,
                    "estMassG":  40,
                    "actualMassG":  null,
                    "vendor":  "Sim Lim / Shopee",
                    "status":  "Planned",
                    "notes":  "Enables V1-\u003eV2 modularity"
                },
                {
                    "id":  "BOM-11",
                    "phase":  "V1",
                    "subsystem":  "Materials",
                    "component":  "FDM Filament (1kg spool for Bambu P2S)",
                    "spec":  "PETG or PETG-CF / ASA (Matte Black)",
                    "qty":  1,
                    "estUnitSgd":  30,
                    "estTotalSgd":  30,
                    "actualUnitSgd":  null,
                    "actualTotalSgd":  null,
                    "estMassG":  350,
                    "actualMassG":  null,
                    "vendor":  "Shopee / Local SG",
                    "status":  "Planned",
                    "notes":  "Enclosed P2S handles PETG/ASA cleanly"
                },
                {
                    "id":  "BOM-12",
                    "phase":  "V1",
                    "subsystem":  "Test Rig",
                    "component":  "Base Pedestal / Chassis Enclosure Baseplate",
                    "spec":  "6-10mm Acrylic/Plywood or P2S printed chassis enclosure",
                    "qty":  1,
                    "estUnitSgd":  12,
                    "estTotalSgd":  12,
                    "actualUnitSgd":  null,
                    "actualTotalSgd":  null,
                    "estMassG":  0,
                    "actualMassG":  null,
                    "vendor":  "Hardware / Printed",
                    "status":  "Planned",
                    "notes":  "Hides ESP32 + power wiring"
                },
                {
                    "id":  "BOM-13",
                    "phase":  "V2",
                    "subsystem":  "Structure",
                    "component":  "6061-T6 Aluminium Stock (Swan-Neck Bracket \u0026 Bellcranks)",
                    "spec":  "UNSW Kirby Makerspace CNC swap",
                    "qty":  1,
                    "estUnitSgd":  35,
                    "estTotalSgd":  35,
                    "actualUnitSgd":  null,
                    "actualTotalSgd":  null,
                    "estMassG":  90,
                    "actualMassG":  null,
                    "vendor":  "UNSW / Local Metal Supplier",
                    "status":  "Future_V2",
                    "notes":  "Drop-in Interfaces A \u0026 B"
                }
            ],
    "decisions":  [
                      {
                          "id":  "DEC-001",
                          "title":  "3D Printer \u0026 Target Wing Scale (1:2.5 / 400 mm Span)",
                          "date":  "2026-12-13",
                          "status":  "Baseline Locked",
                          "summary":  "Bambu Lab P2S (enclosed, 256 × 256 × 256 mm) paired with 1:2.5 scale (400 mm span, ~200 mm chord).",
                          "rationale":  "Enclosed chamber protects house dog from hot components and enables clean PETG/PETG-CF/ASA prints. At 400 mm span, each 200 mm split flap prints in 1 rigid piece (zero joints), the mainplane splits cleanly into 2× 200 mm halves for flat-pack luggage transport to Sydney, and tight internal packaging becomes a strong engineering showcase."
                      },
                      {
                          "id":  "DEC-002",
                          "title":  "Rapid \"Fail as You Fly\" Parallel Sprint Model",
                          "date":  "2026-12-13",
                          "status":  "Baseline Locked",
                          "summary":  "Run 5 parallel swimlanes (Mechanical/CAD, Electrical/Firmware, HIL Coding, CFD/FEA, Manufacturing/Testing) with a 3-Stage Rapid Hardware Ladder (Stage 0 Tolerance Coupons → Stage 1 Single-Flap Iron Bird → Stage 2 Full Wing V1.0→V1.1), weaving in CSWA, Ansys CFD/FEA, MATLAB Onramp, and Simulink certs.",
                          "rationale":  "Eliminates waterfall risk, prevents single-subsystem burnout, and catches print/linkage tolerances weeks before full-wing assembly."
                      },
                      {
                          "id":  "DEC-003",
                          "title":  "Actuation Linkage Architecture (Weighted Decision Matrix)",
                          "date":  "2026-12-13",
                          "status":  "Baseline Locked",
                          "summary":  "Option A — Central F1-Style DRS Pod + Short Pushrods \u0026 Bellcranks (with ESP32 \"ECU\" and 6V power hidden in the base \"chassis\" enclosure).",
                          "rationale":  "Although Option C scored highest on pure base-rig aero/weight, real race cars do not have a desktop pedestal beneath the rear wing to mount actuators. Real F1 cars house the ECU/hydraulics in the chassis and place the DRS actuator in a central teardrop pod on the swan-neck for short, stiff actuation. Selecting Option A preserves motorsport authenticity, reduces pushrod backlash, and pairs with low-profile servos to minimize pod drag."
                      },
                      {
                          "id":  "DEC-004",
                          "title":  "Pylon Mount, Airfoil \u0026 Spar Strategy",
                          "date":  "2026-12-13",
                          "status":  "Baseline Locked (Details Deferred to Design Chats)",
                          "summary":  "F1-inspired Swan-Neck pylon baseline; airfoil selected via 2D Ansys Fluent trade study (E423 / S1223 / NACA 4412, TE ≥ 1.2 mm); primary spar (CF vs. aluminium rod) sized in CAD/FEA once airfoil thickness and loads are known.",
                          "rationale":  "Avoids premature mechanical over-constraint while preserving clean suction-side airflow and flat-pack disassembly."
                      },
                      {
                          "id":  "DEC-005",
                          "title":  "Electronics, Power, Soldering \u0026 IDE Stack",
                          "date":  "2026-12-13",
                          "status":  "Baseline Locked",
                          "summary":  "",
                          "rationale":  "Zero-cost MCU start, rapid tool-less swapping during Stage 1 testing, museum-grade wire harnessing, full MATLAB/Simulink compatibility, and seamless PlatformIO upgrade path to STM32/Teensy if ever needed."
                      },
                      {
                          "id":  "DEC-006",
                          "title":  "CFD Reference Speed (40–50 m/s FIA Wind-Tunnel Standard) \u0026 Non-Wind-Tunnel V1 Validation",
                          "date":  "2026-12-13",
                          "status":  "Baseline Locked",
                          "summary":  "Run 3D CFD baseline at 40–50 m/s ($Re \\approx 5.5\\text{–}6.8\\times 10^5$ for 200 mm chord) + a 2D Reynolds-independence study (30 / 50 / 80 m/s). Validate hardware physically via (1) step-response, (2) full-lap FastF1 HIL RMSE, and (3) static dead-weight structural load tests.",
                          "rationale":  "Matching full-scale F1 $Re$ at 1:2.5 scale would require ~200 m/s (Mach 0.6, compressible). Following FIA\u0027s 50 m/s 60%-scale wind-tunnel standard stays incompressible ($M \u003c 0.15$), clears the turbulent $Re$-independence threshold, and generates physically testable static loads."
                      },
                      {
                          "id":  "DEC-007",
                          "title":  "Dual-PC GitHub Workflow \u0026 Engineering Design Booklet",
                          "date":  "2026-12-13",
                          "status":  "Baseline Locked",
                          "summary":  "Private GitHub repo (mavu-aero/Active-Wing, outside OneDrive) syncing Laptop (project lead, CAD, HIL, docs) and Main PC (local Ansys CFD/FEA, committing CSV/PNG outputs only); Unlisted YouTube for demo videos; author-written Engineering Design Booklet designed in Canva with LaTeX math equations.",
                          "rationale":  "Eliminates OneDrive sync/storage conflicts, supports offline flights cleanly, and yields a recruiter-ready visual PDF dossier."
                      },
                      {
                          "id":  "DEC-008",
                          "title":  "2-Element Airfoil Selection (CFD-001 Phase 2 Trade Study)",
                          "date":  "2026-12-22",
                          "status":  "Baseline Locked (Supersedes `DEC-004` Airfoil TBD)",
                          "summary":  "Combo 4 — Eppler E423 (135 mm fixed mainplane @ 4°) + Selig S1223 RTL (70 mm rotating split flap, 65:35 split, 1.2 mm blunt TE).",
                          "rationale":  ""
                      }
                  ],
    "cfdRuns":  [
                    {
                        "id":  "CFD-000",
                        "dim":  "2D",
                        "study":  "Re-Independence Check",
                        "velocity":  "30 / 50 / 80",
                        "aoa":  "Baseline",
                        "cl":  "—",
                        "cd":  "—",
                        "ld":  "—",
                        "downforceN":  "—",
                        "dragN":  "—",
                        "notes":  "Proves CL, CD stability above turbulent threshold",
                        "status":  "Queued"
                    },
                    {
                        "id":  "CFD-001",
                        "dim":  "2D",
                        "study":  "Airfoil \u0026 Slot Trade Study (4 Combos)",
                        "velocity":  "50",
                        "aoa":  "5°–65° sweep",
                        "cl":  "2.950 *(peak @ 35°)*",
                        "cd":  "0.0306–0.3406",
                        "ld":  "59.6 *(peak @ 15°)*",
                        "downforceN":  "361.4 *(2D-scaled)*",
                        "dragN":  "41.7 *(65°)*",
                        "notes":  "Winner (DEC-008): Combo 4 (E423 + S1223 RTL), peak torque 3.53 kg·cm; plots in 03_solutions/comparison_plots/ \u0026 comparison_1_vs_4/",
                        "status":  "Verified"
                    },
                    {
                        "id":  "CFD-002",
                        "dim":  "3D",
                        "study":  "DRS",
                        "velocity":  "50",
                        "aoa":  "TBD",
                        "cl":  "—",
                        "cd":  "—",
                        "ld":  "—",
                        "downforceN":  "—",
                        "dragN":  "—",
                        "notes":  "Low-drag target",
                        "status":  "Queued"
                    },
                    {
                        "id":  "CFD-003",
                        "dim":  "3D",
                        "study":  "High-Speed Downforce",
                        "velocity":  "50",
                        "aoa":  "TBD",
                        "cl":  "—",
                        "cd":  "—",
                        "ld":  "—",
                        "downforceN":  "—",
                        "dragN":  "—",
                        "notes":  "Baseline downforce",
                        "status":  "Queued"
                    },
                    {
                        "id":  "CFD-004",
                        "dim":  "3D",
                        "study":  "Asymmetric Cornering",
                        "velocity":  "40",
                        "aoa":  "TBD",
                        "cl":  "—",
                        "cd":  "—",
                        "ld":  "—",
                        "downforceN":  "—",
                        "dragN":  "—",
                        "notes":  "Roll/yaw moment delta",
                        "status":  "Queued"
                    },
                    {
                        "id":  "CFD-005",
                        "dim":  "3D",
                        "study":  "Airbrake",
                        "velocity":  "50",
                        "aoa":  "TBD",
                        "cl":  "—",
                        "cd":  "—",
                        "ld":  "—",
                        "downforceN":  "—",
                        "dragN":  "—",
                        "notes":  "Peak structural load case",
                        "status":  "Queued"
                    }
                ],
    "feaCases":  [
                     {
                         "id":  "FEA-001",
                         "component":  "Swan-Neck Bracket (Int. A)",
                         "loadCase":  "Peak Airbrake + DF",
                         "material":  "PETG / 6061-T6",
                         "vonMisesMpa":  "—",
                         "safetyFactor":  "—",
                         "deflectionMm":  "—",
                         "massDeltaG":  "—",
                         "notes":  "2.5/3-axis CNC draw constraint",
                         "status":  "Queued"
                     },
                     {
                         "id":  "FEA-002",
                         "component":  "Flap Bellcrank (Int. B)",
                         "loadCase":  "Peak Flap Torque",
                         "material":  "PETG / 6061-T6",
                         "vonMisesMpa":  "—",
                         "safetyFactor":  "—",
                         "deflectionMm":  "—",
                         "massDeltaG":  "—",
                         "notes":  "5 mm planar 2.5D profile",
                         "status":  "Queued"
                     }
                 ],
    "cadParts":  [
                     {
                         "id":  "ARW-001",
                         "name":  "Mainplane Segment (Left/Center/Right)",
                         "rev":  "V1.0",
                         "material":  "PETG / PLA+",
                         "maxDimMm":  "≤ 170",
                         "massG":  "TBD",
                         "status":  "Planned",
                         "notes":  "Dual CF spar channels"
                     },
                     {
                         "id":  "ARW-002",
                         "name":  "Split Flap (Left / Right)",
                         "rev":  "V1.0",
                         "material":  "PETG / PLA+",
                         "maxDimMm":  "≤ 170",
                         "massG":  "TBD",
                         "status":  "Planned",
                         "notes":  "Coaxial AS5600 magnet mount"
                     },
                     {
                         "id":  "ARW-003",
                         "name":  "Endplate (Left / Right)",
                         "rev":  "V1.0",
                         "material":  "PETG / PLA+",
                         "maxDimMm":  "≤ 170",
                         "massG":  "TBD",
                         "status":  "Planned",
                         "notes":  "Bearing seats for flap hinge"
                     },
                     {
                         "id":  "ARW-004",
                         "name":  "Pylon-to-Mainplane Bracket (Interface A)",
                         "rev":  "V1.0",
                         "material":  "PETG → V2 6061-T6",
                         "maxDimMm":  "≤ 100",
                         "massG":  "TBD",
                         "status":  "Planned",
                         "notes":  "Topology Optimization candidate"
                     },
                     {
                         "id":  "ARW-005",
                         "name":  "Flap Bellcrank (Interface B)",
                         "rev":  "V1.0",
                         "material":  "PETG → V2 6061-T6",
                         "maxDimMm":  "≤ 60",
                         "massG":  "TBD",
                         "status":  "Planned",
                         "notes":  "5 mm planar 2.5D CNC profile"
                     }
                 ],
    "commits":  [
                    {
                        "hash":  "2850cef",
                        "date":  "2026-12-22",
                        "message":  "final aerofoil shape decision"
                    },
                    {
                        "hash":  "713b815",
                        "date":  "2026-12-22",
                        "message":  "analyzed combo 4 \u0026total analysis"
                    },
                    {
                        "hash":  "34929e1",
                        "date":  "2026-12-22",
                        "message":  "final combo 4 results"
                    },
                    {
                        "hash":  "40cc060",
                        "date":  "2026-12-22",
                        "message":  "cleanuuop"
                    },
                    {
                        "hash":  "add5d45",
                        "date":  "2026-12-22",
                        "message":  "Add Wortmann-Eppler CFD results"
                    },
                    {
                        "hash":  "56c0561",
                        "date":  "2026-12-22",
                        "message":  "idedk"
                    },
                    {
                        "hash":  "ded84df",
                        "date":  "2026-12-22",
                        "message":  "final nalysis for WOORTMANN-EPPLER plane"
                    },
                    {
                        "hash":  "46929af",
                        "date":  "2026-12-22",
                        "message":  "geo andd mesing for combo 3"
                    },
                    {
                        "hash":  "58bd7bd",
                        "date":  "2026-12-22",
                        "message":  "Merge branch \u0027main\u0027 of https://github.com/mavu-aero/Active-Wing"
                    },
                    {
                        "hash":  "88fb181",
                        "date":  "2026-12-22",
                        "message":  "bettwe graph labeling and cd,cl comparison graph"
                    },
                    {
                        "hash":  "d90114f",
                        "date":  "2026-12-22",
                        "message":  "Merge branch \u0027main\u0027 of https://github.com/mavu-aero/Active-Wing"
                    },
                    {
                        "hash":  "4604cba",
                        "date":  "2026-12-22",
                        "message":  "final updadte for combo 2"
                    },
                    {
                        "hash":  "aaecbd5",
                        "date":  "2026-12-22",
                        "message":  "analysis of combo 2"
                    },
                    {
                        "hash":  "c29372a",
                        "date":  "2026-12-22",
                        "message":  "NASA-Woortmann results"
                    },
                    {
                        "hash":  "faf82a5",
                        "date":  "2026-12-22",
                        "message":  "Merge branch \u0027main\u0027 of https://github.com/mavu-aero/Active-Wing"
                    }
                ]
};
