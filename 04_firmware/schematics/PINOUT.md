# ESP32 Pinout, Power & Serial Protocol Specification

> **Safety Rule:** Power servos strictly from the external **6V ≥ 4–5A DC PSU** with a **1000 µF decoupling capacitor** across the 6V/GND rail. Tie external PSU `GND` to ESP32 `GND` (common ground). **Never** power servos from ESP32 USB 5V.

---

## Proposed ESP32 DevKitC Pin Map (Confirm on Breadboard in Week 2)

| Function | ESP32 GPIO | Bus / Peripheral | Notes |
| :--- | :---: | :--- | :--- |
| **Left Servo PWM** | `GPIO 18` | LEDC PWM (50 Hz) | 500–2500 µs pulse, software end-stops enforced |
| **Right Servo PWM** | `GPIO 19` | LEDC PWM (50 Hz) | 500–2500 µs pulse, software end-stops enforced |
| **Left AS5600 SDA / SCL** | `GPIO 21 / 22` | `Wire` (I2C0, 400 kHz) | Fixed address `0x36` |
| **Right AS5600 SDA / SCL** | `GPIO 25 / 26` | `Wire1` (I2C1, 400 kHz) | Separate bus avoids I2C mux |
| *Fallback: Left Potentiometer* | `GPIO 34` | `ADC1_CH6` (Input only) | Use only if AS5600 unavailable |
| *Fallback: Right Potentiometer* | `GPIO 35` | `ADC1_CH7` (Input only) | Avoid ADC2 pins |

---

## USB-Serial HIL Protocol (Draft)
- **Baud Rate:** `115200` (or `921600`)
- **PC → ESP32 Command Frame (20–50 Hz):** `CMD,<theta_L_deg>,<theta_R_deg>\n`
- **ESP32 → PC Telemetry Frame (50–100 Hz):** `TEL,<ms>,<theta_L_cmd>,<theta_R_cmd>,<theta_L_act>,<theta_R_act>\n`
