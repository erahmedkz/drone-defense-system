# Testing Guide

## Обзор

Проект использует две тестовые системы:
- **Vitest** — для frontend (React) тестов
- **Jest** — для backend (Node.js) тестов

---

## Быстрый старт

```bash
# Установить зависимости
npm install

# Запустить все тесты
npm test

# Только frontend тесты
npm run test:frontend

# Только backend тесты
npm run test:backend
```

---

## Frontend Testing (Vitest)

### Запуск

```bash
# Однократный запуск
npm run test:frontend

# Watch режим (автоперезапуск)
npm run test:frontend:watch

# С покрытием кода
npm run test:frontend:coverage
```

### Структура тестов

```
src/
├── store/
│   └── authSlice.test.ts      # Redux slice тесты
├── services/
│   └── notificationService.test.ts  # Service тесты
└── tests/
    ├── setup.ts               # Глобальная настройка
    └── utils.tsx              # Утилиты для тестов
```

### Написание тестов

```typescript
// src/components/MyComponent.test.tsx
import { describe, it, expect } from 'vitest';
import { renderWithProviders, screen } from '../tests/utils';
import MyComponent from './MyComponent';

describe('MyComponent', () => {
  it('renders correctly', () => {
    renderWithProviders(<MyComponent />);
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });
});
```

### Моки

```typescript
import { vi } from 'vitest';

// Мок функции
const mockFn = vi.fn();

// Мок модуля
vi.mock('./someModule', () => ({
  someFunction: vi.fn().mockReturnValue('mocked'),
}));
```

---

## Backend Testing (Jest)

### Запуск

```bash
# Однократный запуск
npm run test:backend

# Watch режим
npm run test:backend:watch

# С покрытием
npm run test:backend:coverage
```

### Структура тестов

```
tests/
├── setup.js                   # Глобальная настройка
└── unit/
    ├── auth/
    │   └── authMiddleware.test.js
    ├── services/
    │   └── aiAdvisor.test.js
    └── gateway/
        └── sensorParser.test.js
```

### Написание тестов

```javascript
// tests/unit/myModule.test.js
import { jest } from '@jest/globals';
import { myFunction } from '../../../server/myModule.js';

describe('myFunction', () => {
  it('should return expected value', () => {
    const result = myFunction('input');
    expect(result).toBe('expected');
  });
});
```

### Тестовые утилиты

```javascript
// Использование глобальных утилит
const detection = global.testUtils.createMockDetection({
  threat_level: 'critical',
});

const user = global.testUtils.createMockUser({
  role: 'admin',
});

// Ожидание асинхронных операций
await global.testUtils.wait(100);
```

### Моки модулей (ES Modules)

```javascript
import { jest } from '@jest/globals';

// Мок перед импортом
jest.unstable_mockModule('../../../server/db/database.js', () => ({
  db: {
    pool: { query: jest.fn() },
  },
}));

// Импорт после мока
const { myFunction } = await import('../../../server/myModule.js');
```

---

## Покрытие кода

### Просмотр отчётов

После запуска с `--coverage`:

```bash
# Frontend
open coverage/frontend/index.html

# Backend
open coverage/server/lcov-report/index.html
```

### Минимальные пороги

| Метрика | Порог |
|---------|-------|
| Branches | 50% |
| Functions | 50% |
| Lines | 50% |
| Statements | 50% |

---

## Интеграционные тесты

### Тестирование API

```javascript
// tests/integration/api.test.js
import request from 'supertest';
import app from '../../../server/index.js';

describe('API Endpoints', () => {
  it('GET /health returns 200', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});
```

---

## Лучшие практики

### 1. Именование тестов

```javascript
// ✅ Хорошо
it('should return error when email is invalid', () => {});

// ❌ Плохо
it('test1', () => {});
```

### 2. Arrange-Act-Assert

```javascript
it('should calculate threat score', () => {
  // Arrange
  const detection = createMockDetection({ threat_level: 'high' });

  // Act
  const score = calculateThreatScore(detection);

  // Assert
  expect(score).toBeGreaterThan(60);
});
```

### 3. Изоляция тестов

```javascript
beforeEach(() => {
  jest.clearAllMocks();
});

afterEach(() => {
  cleanup();
});
```

### 4. Избегайте тестов реализации

```javascript
// ✅ Тестируем поведение
expect(screen.getByRole('button')).toBeDisabled();

// ❌ Тестируем реализацию
expect(component.state.isDisabled).toBe(true);
```

---

## CI/CD интеграция

### GitHub Actions

```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      
      - run: npm ci
      - run: npm run test:frontend:coverage
      - run: npm run test:backend:coverage
      
      - uses: codecov/codecov-action@v3
        with:
          files: ./coverage/**/lcov.info
```
