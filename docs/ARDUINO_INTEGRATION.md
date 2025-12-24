# 🔌 Интеграция с Arduino/ESP32

Этот документ описывает, как подключить реальные датчики к Drone Defense System.

## 📋 Поддерживаемые устройства

| Устройство | Поддержка | Примечания |
|------------|-----------|------------|
| ESP32 | ✅ Полная | Рекомендуется |
| ESP8266 | ✅ Полная | Меньше памяти |
| Arduino + WiFi Shield | ⚠️ Ограниченная | Мало памяти для JSON |
| Raspberry Pi | ✅ Полная | Можно использовать Python |

## 🚀 Быстрый старт

### 1. Получение API ключа

API ключи создаются через админ-панель:

```bash
# Через API (требует JWT токен админа)
curl -X POST http://localhost:4000/api/gateway/register \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "station_id": "ALPHA-01",
    "sensor_name": "Acoustic Sensor 1",
    "sensor_type": "acoustic"
  }'

# Ответ:
{
  "sensorId": 1,
  "apiKey": "a1b2c3d4e5f6...",  // Сохраните этот ключ!
  "stationId": "ALPHA-01",
  "message": "Save this API key securely!"
}
```

### 2. Загрузка кода на ESP32

1. Откройте `docs/arduino/dds_sensor_client.ino` в Arduino IDE
2. Установите библиотеки: `ArduinoJson`, `WiFi`
3. Измените конфигурацию:
   ```cpp
   const char* WIFI_SSID = "ваша_сеть";
   const char* WIFI_PASSWORD = "пароль";
   const char* DDS_SERVER = "http://IP_СЕРВЕРА:4000";
   const char* API_KEY = "ваш_api_ключ";
   ```
4. Загрузите на устройство

### 3. Проверка подключения

Откройте Serial Monitor — должны появиться сообщения:
```
🛡️ DDS Sensor Client Starting...
Connecting to WiFi...
✅ WiFi connected!
💓 Sending heartbeat
✅ Data sent successfully
```

## 📡 API Gateway Endpoints

### Отправка данных датчика

```http
POST /api/gateway/data
X-API-Key: your-api-key
Content-Type: application/json

{
  "sensor_type": "acoustic",
  "data": {
    "frequency": 1200,
    "amplitude": 65,
    "pattern": "rotary"
  }
}
```

#### Типы датчиков и формат данных

**Acoustic (акустический):**
```json
{
  "sensor_type": "acoustic",
  "data": {
    "frequency": 1200,     // Гц
    "amplitude": 65,       // 0-100
    "pattern": "rotary"    // или "fixed-wing"
  }
}
```

**Radar (радар/ультразвук):**
```json
{
  "sensor_type": "radar",
  "data": {
    "distance": 150,       // метры
    "angle": 45,           // градусы
    "velocity": 5,         // м/с
    "altitude": 50         // метры
  }
}
```

**RF (радиочастотный):**
```json
{
  "sensor_type": "rf",
  "data": {
    "frequency": 2450,     // МГц
    "signalStrength": 75,  // 0-100
    "protocol": "dji_ofdm" // опционально
  }
}
```

**Visual (камера):**
```json
{
  "sensor_type": "visual",
  "data": {
    "objectDetected": true,
    "confidence": 0.85,
    "classification": "quadcopter",
    "boundingBox": { "x": 100, "y": 50, "w": 200, "h": 150 }
  }
}
```

### Прямое создание детекции

Для датчиков с собственной обработкой:

```http
POST /api/gateway/detection
X-API-Key: your-api-key
Content-Type: application/json

{
  "latitude": 51.128,
  "longitude": 71.43,
  "altitude": 50,
  "speed": 10,
  "heading": 180,
  "threat_level": "moderate",
  "classification": "quadcopter"
}
```

### Heartbeat (пульс)

Отправляйте каждые 30 секунд для мониторинга состояния датчика:

```http
POST /api/gateway/heartbeat
X-API-Key: your-api-key
Content-Type: application/json

{
  "status": "ok",
  "battery": 85,
  "temperature": 42,
  "uptime": 3600
}
```

## 🔧 Пример подключения HC-SR04

```
ESP32          HC-SR04
-----          -------
3.3V    -->    VCC
GND     -->    GND
GPIO5   -->    TRIG
GPIO18  -->    ECHO
```

## 🎤 Пример подключения микрофона

```
ESP32          MAX9814/MAX4466
-----          ---------------
3.3V    -->    VCC
GND     -->    GND
GPIO34  -->    OUT (аналоговый)
```

## 🐍 Python пример (Raspberry Pi)

```python
import requests
import time

API_KEY = "your-api-key"
SERVER = "http://192.168.1.100:4000"

def send_sensor_data(sensor_type, data):
    response = requests.post(
        f"{SERVER}/api/gateway/data",
        headers={"X-API-Key": API_KEY},
        json={"sensor_type": sensor_type, "data": data}
    )
    return response.json()

# Отправка акустических данных
result = send_sensor_data("acoustic", {
    "frequency": 1500,
    "amplitude": 70,
    "pattern": "rotary"
})
print(result)
```

## ❓ Troubleshooting

| Проблема | Решение |
|----------|---------|
| 401 Unauthorized | Проверьте API ключ |
| Connection refused | Проверьте IP сервера и порт |
| WiFi не подключается | Проверьте SSID и пароль |
| Данные не появляются | Проверьте Serial Monitor на ошибки |

## 📊 Мониторинг

Статус gateway доступен по адресу:
```
GET /api/gateway/status
Authorization: Bearer YOUR_JWT_TOKEN
```

Ответ показывает все активные датчики и их последнюю активность.
