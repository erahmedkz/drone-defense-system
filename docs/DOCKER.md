# Docker Deployment Guide

## Быстрый старт

### Запуск в Production режиме

```bash
# Создать файл окружения
cp .env.example .env

# Отредактировать .env (обязательно измените JWT_SECRET и DB_PASSWORD!)
# vim .env

# Запустить контейнеры
docker-compose up -d

# Проверить статус
docker-compose ps

# Просмотр логов
docker-compose logs -f app
```

### Запуск в Development режиме

```bash
# Запустить только базу данных и pgAdmin
docker-compose -f docker-compose.dev.yml up -d

# Затем запустить приложение локально
npm run dev:server
npm run dev
```

---

## Структура контейнеров

| Контейнер | Порт | Описание |
|-----------|------|----------|
| `dds-app` | 4000 | Основное приложение |
| `dds-postgres` | 5432 | PostgreSQL база данных |
| `dds-pgadmin` | 5050 | pgAdmin (только dev) |

---

## Конфигурация

### Переменные окружения

Создайте файл `.env` в корне проекта:

```env
# Приложение
NODE_ENV=production
PORT=4000

# База данных
DB_HOST=postgres
DB_PORT=5432
DB_NAME=drone-defense-system
DB_USER=postgres
DB_PASSWORD=your_secure_password_here

# JWT
JWT_SECRET=your_jwt_secret_min_32_characters_long
JWT_EXPIRES_IN=24h

# CORS (разделённые запятой)
CORS_ORIGINS=https://yourdomain.com,https://api.yourdomain.com

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100
```

### Важные замечания по безопасности

1. **Никогда** не используйте стандартные пароли в production
2. Измените `JWT_SECRET` на случайную строку минимум 32 символа
3. Ограничьте `CORS_ORIGINS` только доверенными доменами
4. Используйте SSL/TLS через reverse proxy (nginx)

---

## Команды управления

```bash
# Сборка образа
npm run docker:build

# Запуск
npm run docker:up

# Остановка
npm run docker:down

# Просмотр логов
npm run docker:logs

# Перезапуск приложения
docker-compose restart app

# Полная очистка (включая данные!)
docker-compose down -v
```

---

## Обновление приложения

```bash
# Остановить
docker-compose down

# Получить обновления
git pull

# Пересобрать образ
docker-compose build --no-cache

# Запустить
docker-compose up -d
```

---

## Бэкап базы данных

```bash
# Создать бэкап
docker exec dds-postgres pg_dump -U postgres drone-defense-system > backup_$(date +%Y%m%d).sql

# Восстановить из бэкапа
docker exec -i dds-postgres psql -U postgres drone-defense-system < backup.sql
```

---

## Мониторинг

### Health Check

```bash
curl http://localhost:4000/health
```

Ответ:
```json
{
  "status": "ok",
  "uptime": 12345.678,
  "timestamp": "2024-12-20T14:00:00.000Z",
  "version": "2.1.0"
}
```

### Просмотр ресурсов

```bash
docker stats dds-app dds-postgres
```

---

## Интеграция с CI/CD

### GitHub Actions пример

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Build and push
        run: |
          docker build -t dds-app:${{ github.sha }} .
          docker tag dds-app:${{ github.sha }} your-registry/dds-app:latest
          docker push your-registry/dds-app:latest
```

---

## Решение проблем

### Контейнер не запускается

```bash
# Проверить логи
docker-compose logs app

# Проверить доступность БД
docker exec dds-app wget -qO- http://postgres:5432 || echo "DB not reachable"
```

### Ошибка подключения к БД

1. Убедитесь что postgres запущен: `docker-compose ps`
2. Проверьте переменные окружения в `.env`
3. Дождитесь полной инициализации БД (healthcheck)

### Нехватает памяти

Увеличьте лимиты в docker-compose.yml:

```yaml
services:
  app:
    deploy:
      resources:
        limits:
          memory: 512M
```
