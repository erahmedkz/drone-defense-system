/*
 * Arduino/ESP32 Drone Defense System Sensor Client
 * 
 * This example shows how to send sensor data to the DDS Gateway API.
 * Compatible with: ESP8266, ESP32, Arduino with WiFi/Ethernet shield
 * 
 * Hardware requirements:
 * - ESP32 or ESP8266 board
 * - Optional: HC-SR04 ultrasonic sensor (for distance)
 * - Optional: Microphone module (for acoustic detection)
 * - Optional: RF module (NRF24L01 or similar)
 * 
 * Configuration:
 * 1. Set your WiFi credentials
 * 2. Set the DDS server IP/hostname
 * 3. Set your sensor API key (get from admin panel)
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// =============================================
// Configuration - UPDATE THESE VALUES
// =============================================

const char* WIFI_SSID = "YOUR_WIFI_SSID";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";

// DDS Server configuration
const char* DDS_SERVER = "http://192.168.1.100:4000";  // Your server IP
const char* API_KEY = "YOUR_API_KEY_HERE";              // Get from admin panel

// Sensor configuration
const char* STATION_ID = "ALPHA-01";                    // Your station ID
const int HEARTBEAT_INTERVAL = 30000;                   // 30 seconds
const int SENSOR_READ_INTERVAL = 1000;                  // 1 second

// =============================================
// Pin Definitions (adjust for your hardware)
// =============================================

// Ultrasonic sensor pins
const int TRIG_PIN = 5;
const int ECHO_PIN = 18;

// Microphone pin (analog)
const int MIC_PIN = 34;

// LED indicators
const int STATUS_LED = 2;  // Built-in LED on most ESP32 boards

// =============================================
// Global Variables
// =============================================

unsigned long lastHeartbeat = 0;
unsigned long lastSensorRead = 0;
bool wifiConnected = false;

// =============================================
// WiFi Connection
// =============================================

void connectWiFi() {
  Serial.print("Connecting to WiFi");
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 30) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n✅ WiFi connected!");
    Serial.print("IP Address: ");
    Serial.println(WiFi.localIP());
    wifiConnected = true;
    digitalWrite(STATUS_LED, HIGH);
  } else {
    Serial.println("\n❌ WiFi connection failed!");
    wifiConnected = false;
  }
}

// =============================================
// HTTP API Functions
// =============================================

bool sendToGateway(const char* endpoint, JsonDocument& doc) {
  if (!wifiConnected) return false;
  
  HTTPClient http;
  String url = String(DDS_SERVER) + "/api/gateway/" + endpoint;
  
  http.begin(url);
  http.addHeader("Content-Type", "application/json");
  http.addHeader("X-API-Key", API_KEY);
  
  String jsonString;
  serializeJson(doc, jsonString);
  
  int httpCode = http.POST(jsonString);
  
  if (httpCode > 0) {
    if (httpCode == HTTP_CODE_OK || httpCode == HTTP_CODE_CREATED) {
      Serial.println("✅ Data sent successfully");
      return true;
    } else {
      Serial.printf("❌ HTTP error: %d\n", httpCode);
      String response = http.getString();
      Serial.println(response);
    }
  } else {
    Serial.printf("❌ Connection failed: %s\n", http.errorToString(httpCode).c_str());
  }
  
  http.end();
  return false;
}

// =============================================
// Sensor Reading Functions
// =============================================

// Read distance from ultrasonic sensor
float readDistance() {
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  
  long duration = pulseIn(ECHO_PIN, HIGH, 30000);  // 30ms timeout
  float distance = duration * 0.034 / 2;  // Convert to cm
  
  return distance;
}

// Read audio level from microphone
int readAudioLevel() {
  int samples = 50;
  long sum = 0;
  
  for (int i = 0; i < samples; i++) {
    int sample = analogRead(MIC_PIN);
    sum += abs(sample - 2048);  // 12-bit ADC center
    delayMicroseconds(200);
  }
  
  return sum / samples;
}

// Estimate frequency from audio samples (simplified)
int estimateFrequency() {
  // Simplified frequency estimation
  // In real implementation, use FFT library
  return random(500, 3000);  // Placeholder
}

// =============================================
// Data Sending Functions
// =============================================

void sendAcousticData() {
  int audioLevel = readAudioLevel();
  int frequency = estimateFrequency();
  
  // Only send if significant audio detected
  if (audioLevel < 100) return;
  
  StaticJsonDocument<256> doc;
  doc["sensor_type"] = "acoustic";
  
  JsonObject data = doc.createNestedObject("data");
  data["frequency"] = frequency;
  data["amplitude"] = map(audioLevel, 0, 4095, 0, 100);
  data["pattern"] = "rotary";  // or "fixed-wing"
  data["timestamp"] = millis();  // Or use NTP time
  
  Serial.printf("📡 Acoustic: freq=%dHz, amp=%d\n", frequency, audioLevel);
  sendToGateway("data", doc);
}

void sendRadarData() {
  float distance = readDistance();
  
  // Only send if object detected within range
  if (distance <= 0 || distance > 500) return;  // 5m max
  
  StaticJsonDocument<256> doc;
  doc["sensor_type"] = "radar";
  
  JsonObject data = doc.createNestedObject("data");
  data["distance"] = distance * 100;  // Convert to meters (sensor reads cm)
  data["angle"] = 0;  // Single sensor, no angle
  data["velocity"] = 0;  // Would need multiple readings
  data["altitude"] = 50;  // Default
  data["timestamp"] = millis();
  
  Serial.printf("📡 Radar: distance=%.1fm\n", distance);
  sendToGateway("data", doc);
}

void sendHeartbeat() {
  StaticJsonDocument<128> doc;
  doc["status"] = "ok";
  doc["battery"] = 100;  // Or read from voltage divider
  doc["temperature"] = temperatureRead();  // ESP32 internal temp
  doc["uptime"] = millis() / 1000;
  
  Serial.println("💓 Sending heartbeat");
  sendToGateway("heartbeat", doc);
}

// =============================================
// Direct Detection (if sensor does processing)
// =============================================

void sendDirectDetection(float lat, float lon, float alt, const char* type) {
  StaticJsonDocument<256> doc;
  doc["latitude"] = lat;
  doc["longitude"] = lon;
  doc["altitude"] = alt;
  doc["speed"] = 0;
  doc["heading"] = 0;
  doc["threat_level"] = "moderate";
  doc["classification"] = type;
  doc["confidence"] = 0.85;
  
  Serial.printf("🎯 Direct detection: %s at %.4f, %.4f\n", type, lat, lon);
  sendToGateway("detection", doc);
}

// =============================================
// Setup & Loop
// =============================================

void setup() {
  Serial.begin(115200);
  Serial.println("\n\n🛡️ DDS Sensor Client Starting...");
  
  // Initialize pins
  pinMode(STATUS_LED, OUTPUT);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  
  // Connect to WiFi
  connectWiFi();
  
  // Send initial heartbeat
  if (wifiConnected) {
    sendHeartbeat();
  }
  
  Serial.println("✅ Setup complete!");
}

void loop() {
  unsigned long now = millis();
  
  // Check WiFi connection
  if (WiFi.status() != WL_CONNECTED) {
    wifiConnected = false;
    digitalWrite(STATUS_LED, LOW);
    connectWiFi();
    return;
  }
  
  // Send sensor data periodically
  if (now - lastSensorRead >= SENSOR_READ_INTERVAL) {
    lastSensorRead = now;
    sendAcousticData();
    sendRadarData();
  }
  
  // Send heartbeat periodically
  if (now - lastHeartbeat >= HEARTBEAT_INTERVAL) {
    lastHeartbeat = now;
    sendHeartbeat();
  }
  
  // Small delay to prevent overwhelming
  delay(10);
}

// =============================================
// Alternative: Simple GET request version
// (for very limited devices)
// =============================================

/*
// Minimal version using only GET request with query parameters
void sendDataMinimal(float distance) {
  String url = String(DDS_SERVER) + "/api/gateway/data";
  url += "?api_key=" + String(API_KEY);
  url += "&sensor_type=radar";
  url += "&distance=" + String(distance);
  
  HTTPClient http;
  http.begin(url);
  int code = http.GET();
  http.end();
}
*/
