#include <Arduino.h>
#include <Wire.h>
#include <ESP32Servo.h>

// Set to 0 for Potentiometers (Cirkit sim / fallback on GPIO 34/35)
// Set to 1 for real dual-I2C AS5600 magnetic encoders (GPIO 21/22 & 25/26)
#define USE_AS5600 0

// --- Locked Pinout (see 04_firmware/schematics/PINOUT.md) ---
constexpr int PIN_SERVO_L = 18;
constexpr int PIN_SERVO_R = 19;
constexpr int PIN_I2C0_SDA = 21, PIN_I2C0_SCL = 22; // Left AS5600 (Wire)
constexpr int PIN_I2C1_SDA = 25, PIN_I2C1_SCL = 26; // Right AS5600 (Wire1)
constexpr int PIN_POT_L   = 34;                     // ADC1_CH6 (input-only)
constexpr int PIN_POT_R   = 35;                     // ADC1_CH7 (input-only)

// --- Software End-Stops (Flap AoA in degrees) ---
constexpr float FLAP_MIN_DEG = 0.0f;
constexpr float FLAP_MAX_DEG = 75.0f;

// --- Active Aero Mode Presets (PROJECT_PLAN.md §3.1) ---
constexpr float DRS_DEG       = 8.0f;   // 5–10 deg
constexpr float DOWNFORCE_DEG = 32.0f;  // 30–35 deg
constexpr float CORNER_SPLIT  = 10.0f;  // +/-10 deg L/R differential
constexpr float AIRBRAKE_DEG  = 65.0f;  // 60–70 deg

// --- AS5600 Constants ---
constexpr uint8_t AS5600_ADDR  = 0x36;
constexpr uint8_t AS5600_RAW_H = 0x0C;

Servo servoL, servoR;
float cmdL = DOWNFORCE_DEG;
float cmdR = DOWNFORCE_DEG;
unsigned long lastTelMs = 0;
constexpr unsigned long TEL_PERIOD_MS = 100; // 10 Hz for bench (20 ms = 50 Hz for FastF1 HIL)

float readAS5600Deg(TwoWire &bus) {
  bus.beginTransmission(AS5600_ADDR);
  bus.write(AS5600_RAW_H);
  if (bus.endTransmission(false) != 0) return -1.0f;
  if (bus.requestFrom(AS5600_ADDR, (uint8_t)2) != 2) return -1.0f;
  uint16_t raw = ((uint16_t)(bus.read() & 0x0F) << 8) | bus.read();
  return raw * (360.0f / 4096.0f);
}

float readFeedbackDeg(bool isLeft) {
#if USE_AS5600
  return readAS5600Deg(isLeft ? Wire : Wire1);
#else
  int raw = analogRead(isLeft ? PIN_POT_L : PIN_POT_R); // 0..4095
  return (raw / 4095.0f) * FLAP_MAX_DEG;
#endif
}

void applyFlapTargets(float targetL, float targetR) {
  cmdL = constrain(targetL, FLAP_MIN_DEG, FLAP_MAX_DEG);
  cmdR = constrain(targetR, FLAP_MIN_DEG, FLAP_MAX_DEG);

  // 1:1 deg mapping for bench/sim (add bellcrank kinematic map after Stage 1 Iron Bird)
  servoL.write((int)roundf(cmdL));
  servoR.write((int)roundf(cmdR));
}

void handleSerialLine(String line) {
  line.trim();
  line.toUpperCase();
  if (line.isEmpty()) return;

  if (line == "DRS") {
    applyFlapTargets(DRS_DEG, DRS_DEG);
  } else if (line == "DF" || line == "DOWNFORCE") {
    applyFlapTargets(DOWNFORCE_DEG, DOWNFORCE_DEG);
  } else if (line == "LEFT") {
    applyFlapTargets(DOWNFORCE_DEG + CORNER_SPLIT, DOWNFORCE_DEG - CORNER_SPLIT);
  } else if (line == "RIGHT") {
    applyFlapTargets(DOWNFORCE_DEG - CORNER_SPLIT, DOWNFORCE_DEG + CORNER_SPLIT);
  } else if (line == "BRAKE" || line == "AIRBRAKE") {
    applyFlapTargets(AIRBRAKE_DEG, AIRBRAKE_DEG);
  } else if (line.startsWith("CMD,")) {
    int c1 = line.indexOf(',');
    int c2 = line.indexOf(',', c1 + 1);
    if (c2 > c1) {
      float l = line.substring(c1 + 1, c2).toFloat();
      float r = line.substring(c2 + 1).toFloat();
      applyFlapTargets(l, r);
    }
  } else {
    Serial.println("ERR,UNKNOWN_CMD (Use: DRS | DF | LEFT | RIGHT | BRAKE | CMD,<L>,<R>)");
  }
}

void setup() {
  Serial.begin(115200);
  delay(200);

  ESP32PWM::allocateTimer(0);
  ESP32PWM::allocateTimer(1);
  servoL.setPeriodHertz(50);
  servoR.setPeriodHertz(50);
  servoL.attach(PIN_SERVO_L, 500, 2500);
  servoR.attach(PIN_SERVO_R, 500, 2500);

#if USE_AS5600
  Wire.begin(PIN_I2C0_SDA, PIN_I2C0_SCL, 100000);
  Wire1.begin(PIN_I2C1_SDA, PIN_I2C1_SCL, 100000);
#else
  analogReadResolution(12);
#endif

  applyFlapTargets(DOWNFORCE_DEG, DOWNFORCE_DEG);
  Serial.println("READY,ACTIVE_WING_ESP32");
}

void loop() {
  if (Serial.available()) {
    String line = Serial.readStringUntil('\n');
    handleSerialLine(line);
  }

  unsigned long now = millis();
  if (now - lastTelMs >= TEL_PERIOD_MS) {
    lastTelMs = now;
    float actL = readFeedbackDeg(true);
    float actR = readFeedbackDeg(false);
    Serial.printf("TEL,%lu,%.1f,%.1f,%.1f,%.1f\n", now, cmdL, cmdR, actL, actR);
  }
}
