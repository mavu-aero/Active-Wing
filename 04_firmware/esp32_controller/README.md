# ESP32 Active Rear Wing Controller (PlatformIO)

Firmware for the 1:2.5-scale HIL Adaptive Split-Flap Active Aero Rear Wing (`mavu-aero/Active-Wing`).

- **Pinout & Wiring Spec:** [`../schematics/PINOUT.md`](../schematics/PINOUT.md)
- **Cirkit Designer Sim:** [Active Aero Project](https://app.cirkitdesigner.com/project/dcf8ed78-b283-4223-bd4c-b827d26f4ab4)

## Build & Flash (VS Code + PlatformIO)
1. Open `04_firmware/esp32_controller/` in VS Code with the PlatformIO extension.
2. Set `#define USE_AS5600` in [`src/main.cpp`](src/main.cpp):
   - `0` = Potentiometer feedback (`GPIO 34 / 35`) for Cirkit sim or fallback
   - `1` = Dual hardware I2C AS5600 encoders (`GPIO 21/22` & `25/26`)
3. Run **PlatformIO: Upload** and open the Serial Monitor at **`115200` baud**.

## Serial Commands
| Command | Action |
| :--- | :--- |
| `DRS` | Both flaps → `8°` (low drag) |
| `DF` / `DOWNFORCE` | Both flaps → `32°` (baseline downforce) |
| `LEFT` / `RIGHT` | Asymmetric cornering (`±10°` L/R split) |
| `BRAKE` / `AIRBRAKE` | Both flaps → `65°` (max drag) |
| `CMD,<L>,<R>` | Independent FastF1 HIL target angles (clamped `0–75°`) |
