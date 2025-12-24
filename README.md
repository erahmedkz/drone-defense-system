# 🛡️ Drone Defense System

<div align="center">

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![React](https://img.shields.io/badge/React-19.2.0-61dafb.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9.3-3178c6.svg)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791.svg)
![Socket.io](https://img.shields.io/badge/Socket.io-4.8.1-010101.svg)

**Система мониторинга и обнаружения беспилотных летательных аппаратов (БПЛА)**

*Дипломный проект*

</div>

---

## 📋 Описание

Drone Defense System — это веб-приложение для мониторинга воздушного пространства и обнаружения дронов в реальном времени. Система предназначена для работы с сетью сенсорных станций и предоставляет операторам интерактивный интерфейс для отслеживания угроз.

### Основные возможности

- 🗺️ **Тактическая карта** — отображение дронов и станций на интерактивной карте OpenStreetMap
- 📡 **Радар-скоуп** — анимированный радар с визуализацией обнаруженных целей
- ⚠️ **Система алертов** — уведомления об угрозах в реальном времени
- 📊 **Аналитика** — графики, статистика, тепловые карты активности
- 📝 **Журнал детекций** — полный лог с фильтрацией и экспортом
- 🔧 **Управление инцидентами** — создание и отслеживание инцидентов
- ⚙️ **Настройки системы** — конфигурация сенсоров, алертов, API

---

## 🛠️ Технологический Стек

### Frontend
| Технология | Назначение |
|------------|------------|
| React 19 + TypeScript | UI фреймворк |
| Redux Toolkit | Управление состоянием |
| Socket.io Client | Real-time коммуникация |
| React Leaflet | Интерактивные карты |
| Chart.js | Графики и диаграммы |
| Tailwind CSS | Стилизация |
| Framer Motion | Анимации |

### Backend
| Технология | Назначение |
|------------|------------|
| Express 5 | HTTP сервер |
| Socket.io | WebSocket сервер |
| PostgreSQL | База данных |
| JWT (jsonwebtoken) | Аутентификация |
| bcrypt | Хеширование паролей |

---

## 🚀 Быстрый Старт

### Требования

- **Node.js** 18+ 
- **PostgreSQL** 14+
- **npm** или **yarn**

### 1. Клонирование репозитория

```bash
git clone https://github.com/your-username/drone-defense-system.git
cd drone-defense-system
```

### 2. Установка зависимостей

```bash
npm install
```

### 3. Настройка окружения

Скопируйте файл `.env.example` в `.env` и заполните параметры:

```bash
cp .env.example .env
```

Отредактируйте `.env`:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=drone-defense-system
DB_USER=postgres
DB_PASSWORD=your_password

PORT=4000
CORS_ORIGINS=http://localhost:5173

# JWT Authentication (ВАЖНО: измените в production!)
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=24h
```

### 4. Настройка базы данных

**Вариант A: Docker (рекомендуется)**

```bash
# Запустить PostgreSQL и pgAdmin в Docker
npm run docker:dev

# pgAdmin доступен на http://localhost:5050
# Email: admin@dds.local
# Password: admin
```

**Вариант B: Локальная установка**

Создайте базу данных PostgreSQL:

```sql
CREATE DATABASE "drone-defense-system";
```

База данных автоматически инициализируется при первом запуске сервера.

### 5. Запуск приложения

**Терминал 1 — Backend сервер:**
```bash
npm run dev:server
```

**Терминал 2 — Frontend (Vite):**
```bash
npm run dev
```

Приложение будет доступно по адресу: **http://localhost:5173**

---

## 📁 Структура Проекта

```
drone-defense-system/
├── src/                          # Frontend (React)
│   ├── components/
│   │   ├── pages/                # Страницы приложения
│   │   ├── maps/                 # Компоненты карты
│   │   ├── radar/                # Радар-скоуп
│   │   ├── dashboard/            # Виджеты дашборда
│   │   └── layout/               # Header, Sidebar
│   ├── store/                    # Redux состояние
│   ├── services/                 # WebSocket, API, Auth сервисы
│   ├── types/                    # TypeScript типы
│   └── hooks/                    # React хуки
├── server/                       # Backend (Node.js) - Модульная архитектура
│   ├── index.js                  # Главная точка входа
│   ├── auth/                     # JWT аутентификация
│   │   ├── authMiddleware.js     # Middleware для защиты routes
│   │   └── authController.js     # Login/Register контроллеры
│   ├── controllers/              # Контроллеры API
│   │   ├── stationController.js  # Операции со станциями
│   │   ├── detectionController.js # Операции с детекциями
│   │   ├── alertController.js    # Операции с алертами
│   │   └── settingsController.js # Операции с настройками
│   ├── routes/                   # Определение маршрутов
│   │   ├── index.js              # Центральный роутер
│   │   ├── authRoutes.js         # Маршруты аутентификации
│   │   ├── stationRoutes.js      # Маршруты станций
│   │   └── ...                   # Другие маршруты
│   ├── sockets/                  # WebSocket обработчики
│   │   ├── index.js              # Инициализация Socket.io
│   │   └── handlers.js           # Обработчики событий
│   ├── services/                 # Бизнес-логика
│   │   ├── periodicTasks.js      # Фоновые задачи
│   │   └── seedService.js        # Инициализация данных
│   ├── middleware/               # Express middleware
│   │   └── security.js           # Rate limiting, CORS, headers
│   ├── db/                       # PostgreSQL слой
│   ├── validation.js             # Валидация данных
│   └── mockData/                 # Генератор тестовых данных
├── .env.example                  # Шаблон переменных окружения
└── package.json
```

---

## 🧪 Тестирование

```bash
# Запустить все тесты
npm test

# Frontend тесты (Vitest)
npm run test:frontend
npm run test:frontend:watch    # Watch режим
npm run test:frontend:coverage # С покрытием

# Backend тесты (Jest)
npm run test:backend
npm run test:backend:watch     # Watch режим
npm run test:backend:coverage  # С покрытием
```

Подробнее: [docs/TESTING.md](docs/TESTING.md)

---

## 🐳 Docker

```bash
# Production (полный стек)
npm run docker:up

# Development (только БД)
npm run docker:dev

# Остановка
npm run docker:down

# Логи
npm run docker:logs
```

Подробнее: [docs/DOCKER.md](docs/DOCKER.md)

## 🖥️ Страницы Приложения

| Страница | URL | Описание |
|----------|-----|----------|
| Command Center | `/` | Главная панель с картой и радаром |
| Mission Logs | `/missions` | Журнал детекций |
| Analytics | `/analytics` | Графики и статистика |
| Sensor Network | `/sensor-network` | Состояние станций |
| Incidents | `/incidents` | Управление инцидентами |
| System Calibration | `/system-calibration` | Настройки системы |
| Profile | `/profile` | Профиль пользователя |

---

## 🔌 API Endpoints

### REST API

#### Аутентификация (Public)
| Метод | Endpoint | Описание |
|-------|----------|----------|
| POST | `/api/auth/register` | Регистрация нового пользователя |
| POST | `/api/auth/login` | Вход в систему |
| GET | `/api/auth/me` | Текущий пользователь (требуется токен) |
| PUT | `/api/auth/password` | Смена пароля (требуется токен) |
| POST | `/api/auth/refresh` | Обновить токен (требуется токен) |

#### Защищённые Endpoints (требуется JWT токен)
| Метод | Endpoint | Описание |
|-------|----------|----------|
| GET | `/api/stations` | Список станций |
| PUT | `/api/stations/:id/status` | Обновить статус станции |
| GET | `/api/detections` | Список детекций |
| GET | `/api/detections/active` | Активные детекции |
| PUT | `/api/detections/:id` | Обновить детекцию |
| GET | `/api/alerts` | Список алертов |
| GET | `/api/logs` | Системные логи |
| GET | `/api/settings` | Настройки |
| PUT | `/api/settings/:id` | Обновить настройку |
| GET | `/health` | Проверка состояния сервера (public) |

#### Управление инцидентами
| Метод | Endpoint | Описание |
|-------|----------|----------|
| GET | `/api/incidents` | Список инцидентов (?status, ?severity) |
| GET | `/api/incidents/:id` | Получить инцидент |
| POST | `/api/incidents` | Создать инцидент |
| PUT | `/api/incidents/:id` | Обновить инцидент |
| DELETE | `/api/incidents/:id` | Удалить инцидент |
| POST | `/api/incidents/:id/resolve` | Закрыть инцидент |

#### Аналитика и экспорт
| Метод | Endpoint | Описание |
|-------|----------|----------|
| GET | `/api/analytics/stats` | Статистика детекций |
| GET | `/api/analytics/hourly` | Почасовая разбивка |
| GET | `/api/analytics/stations` | Статистика по станциям |
| GET | `/api/analytics/threats` | Распределение угроз |
| GET | `/api/analytics/heatmap` | Данные для тепловой карты |
| GET | `/api/analytics/classifications` | Классификация дронов |
| GET | `/api/analytics/trajectory/:id` | Траектория детекции |
| GET | `/api/analytics/export/detections` | Экспорт детекций (CSV/JSON) |
| GET | `/api/analytics/export/incidents` | Экспорт инцидентов (CSV/JSON) |

#### AI Advisor
| Метод | Endpoint | Описание |
|-------|----------|----------|
| GET | `/api/advisor/analyze/:detectionId` | Анализ угрозы детекции |
| POST | `/api/advisor/analyze` | Анализ переданных данных |
| GET | `/api/advisor/analyze-active` | Анализ всех активных |
| GET | `/api/advisor/threat-summary` | Общая сводка угроз |

#### Уведомления
| Метод | Endpoint | Описание |
|-------|----------|----------|
| GET | `/api/notifications/history` | История уведомлений |
| GET | `/api/notifications/settings` | Настройки уведомлений |
| POST | `/api/notifications/subscribe` | Подписка на push |
| POST | `/api/notifications/unsubscribe` | Отписка от push |
| POST | `/api/notifications/test` | Тестовое уведомление |
| POST | `/api/notifications/webhook` | Регистрация webhook |

### WebSocket События

WebSocket соединения также защищены JWT токеном. Токен передаётся при подключении:

```javascript
const socket = io(url, {
  auth: { token: 'your-jwt-token' }
});
```

| Событие | Направление | Описание |
|---------|-------------|----------|
| `detection.bootstrap` | Server → Client | Начальные данные |
| `detection.update` | Bidirectional | Обновление детекции |
| `station.update` | Server → Client | Обновление станции |
| `alert.new` | Server → Client | Новый алерт |
| `system.log` | Server → Client | Системный лог |

---

## 🌍 Локализация

Поддерживаемые языки:
- 🇬🇧 English
- 🇷🇺 Русский
- 🇰🇿 Қазақша

---

## 🔐 Безопасность

### Аутентификация
- ✅ **JWT токены** — все API эндпоинты и WebSocket соединения защищены
- ✅ **bcrypt хеширование** — пароли хранятся в виде безопасных хешей (12 раундов)
- ✅ **Ролевая модель** — поддержка ролей пользователей (operator, admin)

### Защита сети
- ✅ CORS whitelist
- ✅ Rate limiting (100 запросов/минуту по умолчанию)
- ✅ Security headers (X-Content-Type-Options, X-Frame-Options, HSTS)
- ✅ Input validation
- ✅ Environment variables for secrets

---

## 📜 Скрипты

```bash
npm run dev          # Запуск frontend (Vite dev server)
npm run dev:server   # Запуск backend (Express + Socket.io)
npm run build        # Production сборка
npm run preview      # Preview production сборки
npm run lint         # Проверка кода ESLint
```

---

## 🔌 IoT/Arduino Интеграция

Система поддерживает подключение реальных датчиков через Sensor Gateway API:

```
POST /api/gateway/data        # Отправка данных датчика
POST /api/gateway/detection   # Прямое создание детекции
POST /api/gateway/heartbeat   # Пульс датчика
```

### Поддерживаемые датчики:
- 🎤 **Acoustic** — акустические датчики (микрофоны)
- 📡 **Radar** — ультразвуковые/радарные датчики
- 📻 **RF** — радиочастотные анализаторы
- 📷 **Visual** — камеры с распознаванием

### Документация:
- [Подробная инструкция](docs/ARDUINO_INTEGRATION.md)
- [Пример кода Arduino](docs/arduino/dds_sensor_client.ino)

---

## 🛣️ Roadmap

- [x] Интеграция с реальными Arduino устройствами ✅
- [x] JWT аутентификация ✅
- [x] Модульная архитектура бэкенда ✅
- [ ] MQTT протокол для IoT устройств
- [ ] Mobile адаптация
- [ ] Offline режим с Service Worker
- [ ] Unit и E2E тестирование

---

## 👤 Автор

**Ermek Ahmed - FullStack Developer**

---

## 📄 Лицензия

MIT License
