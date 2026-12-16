# ESP32 Pinout, Power & Serial Protocol Specification

> **Safety Rule:** Power servos strictly from the external **6V 5A DC PSU** with a **1000 µF (16V) electrolytic decoupling capacitor** in parallel across the `+6V / GND` rail. Tie external PSU `GND` to ESP32 `GND` (single-point star ground). **Never** power servos from ESP32 USB 5V and **never** connect `+6V` to ESP32 `VIN` or `3V3`.

---

## 1. Locked ESP32 DevKitC Pin Map (30-Pin & 38-Pin Compatible)

| Function | ESP32 GPIO | Bus / Peripheral | Direction | Notes |
| :--- | :---: | :--- | :---: | :--- |
| **Left Servo PWM** | `GPIO 18` | LEDC Ch 0 (50 Hz) | Output | 500–2500 µs pulse, software end-stops (`0–75°`); optional `220 Ω` series protection resistor on real hardware |
| **Right Servo PWM** | `GPIO 19` | LEDC Ch 1 (50 Hz) | Output | 500–2500 µs pulse, software end-stops (`0–75°`); optional `220 Ω` series protection resistor on real hardware |
| **Left AS5600 SDA / SCL** | `GPIO 21 / 22` | `Wire` (I2C0, 100–400 kHz) | Bidir | Fixed address `0x36`; power from ESP32 `3V3` |
| **Right AS5600 SDA / SCL** | `GPIO 25 / 26` | `Wire1` (I2C1, 100–400 kHz) | Bidir | Dedicated 2nd I2C bus avoids I2C mux; power from ESP32 `3V3` |
| *Sim / Fallback: Left Pot* | `GPIO 34` | `ADC1_CH6` | Input-Only | Used in Cirkit sim & fallback if AS5600 unavailable |
| *Sim / Fallback: Right Pot* | `GPIO 35` | `ADC1_CH7` | Input-Only | ADC1 (never conflicts with Wi-Fi) |
| *Optional: E-Stop / Mode Btn* | `GPIO 27` | Digital (`INPUT_PULLUP`) | Input | Safe non-strapping pin for bench safe-stop |
| **USB-Serial HIL Link** | `GPIO 1 / 3` | `UART0` (USB-C) | TX / RX | Reserved for FastF1 Python HIL (`115200` / `921600` baud) |

### GPIO Budget & Avoided Pins
- **Used:** `6` bidirectional GPIOs (`18, 19, 21, 22, 25, 26`) + `2` input-only ADC1 pins (`34, 35` sim/fallback).
- **Free Headroom (30-pin DevKit):** `9` clean bidirectional GPIOs (`4, 13, 14*, 16, 17, 23, 27, 32, 33`) + `2` input-only ADC1 pins (`36, 39`). *(Extra I2C devices like an OLED or IMU can also share `Wire` `21/22` at zero extra GPIO cost.)*
- **Explicitly Avoided:** `GPIO 0, 2, 5, 12, 15` (boot-strapping), `GPIO 6–11` (internal SPI flash), `GPIO 34–39` for outputs (input-only).

---

## 2. Physical Power & Star-Grounding Architecture (Base Pedestal)

Clean rear pedestal exit: **only 1× USB-C** (ESP32 logic + HIL Serial) and **1× 6V 5A DC Barrel Jack** (servos).

```text
  [REAR PEDESTAL EXIT — ONLY 2 PORTS]
   ├── Port 1: USB-C ──────────────────────────────────────► ESP32 USB-C (5V logic + HIL Serial)
   └── Port 2: 6V 5A DC Wall Adapter ─► Screw-Terminal Barrel Jack (5.5 × 2.1 mm)
                                              │
                     +6V ─────────────────────┼───► [WAGO 221 #1: +6V SERVO BUS]
                                              │        ├── 1000 µF 16V Electrolytic Cap (+)
                                              │        ├── Left Servo VCC  (Red)
                                              │        └── Right Servo VCC (Red)
                                              │        (DO NOT connect +6V to ESP32!)
                                              │
                     GND ─────────────────────┴───► [WAGO 221 #2: STAR-GROUND BUS]
                                                       ├── 1000 µF 16V Electrolytic Cap (−, stripe)
                                                       ├── Left Servo GND  (Brown/Black)
                                                       ├── Right Servo GND (Brown/Black)
                                                       └── 1× Jumper ──► ESP32 Breakout GND
```

---

## 3. Cirkit Designer Simulation Reference (V1 Breadboard)

- **Live Project:** [Cirkit Designer — Active Aero](https://app.cirkitdesigner.com/project/dcf8ed78-b283-4223-bd4c-b827d26f4ab4)
- **Archived Diagram:** [`20261216_electrical_cirkit_breadboard_v1.png`](20261216_electrical_cirkit_breadboard_v1.png)

![Cirkit Designer Breadboard Schematic V1](20261216_electrical_cirkit_breadboard_v1.png)

**Known Sim-vs-Hardware Notes (V1 Diagram):**
1. **Series `220 Ω` PWM Resistors:** Omitted in Cirkit Designer because Cirkit's servo simulator does not propagate PWM pulses through passive resistors; keep optional `220 Ω` protection resistors for physical hardware bring-up.
2. **Power Supply & Cap Values in Diagram:** Diagram shows `5V` supply and `1.00 µF` placeholder cap; physical BOM (`BOM-05`) uses **`6V 5A`** wall brick + **`1000 µF` (16V)** aluminium electrolytic cap + WAGO 221 lever blocks.
3. **Left/Right Servo Wire Check:** Confirm `GPIO 18 → Left Flap` and `GPIO 19 → Right Flap` when testing asymmetric cornering (`LEFT` / `RIGHT`).
4. **Sensors:** Diagram uses `10 kΩ` pots on `GPIO 34/35` for interactive sim; physical wing uses `2× AS5600` on `GPIO 21/22` (`Wire`) and `GPIO 25/26` (`Wire1`) with `#define USE_AS5600 1`.

---

## 4. USB-Serial HIL Protocol
- **Baud Rate:** `115200` *(bumpable to `921600` for high-rate HIL)*
- **Manual Mode Commands (Bench / Sim):** `DRS`, `DF` (or `DOWNFORCE`), `LEFT`, `RIGHT`, `BRAKE` (or `AIRBRAKE`)
- **PC → ESP32 HIL Command Frame (20–50 Hz):** `CMD,<theta_L_deg>,<theta_R_deg>\n`
- **ESP32 → PC Telemetry Frame (10–100 Hz):** `TEL,<ms>,<theta_L_cmd>,<theta_R_cmd>,<theta_L_act>,<theta_R_act>\n`
