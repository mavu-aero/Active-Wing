# HIL Software (Python + FastF1)

## Structure
- `src/` — Telemetry loader, active-aero mode controller (DRS, High-Speed Downforce, Asymmetric Cornering, Airbrake), serial bridge to ESP32, live plotter, and CSV logger.
- `fastf1_cache/` — Local FastF1 session cache (git-ignored). **Pre-cache 2–3 sessions (e.g., Monza, Silverstone, Suzuka) before flights** so all HIL software development works 100% offline.
