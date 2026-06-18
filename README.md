# GrandStay — система управління номерним фондом та клієнтською базою готелю

Веб-орієнтована система для бронювання номерів готельного комплексу: гість самостійно
підбирає вільний номер на потрібні дати та оформлює бронювання, а працівник рецепції
веде журнал бронювань, відмічає заїзд/виїзд і керує номерним фондом.

## Технології

- **Frontend:** React 18 + Vite + Ant Design 5 (UI-кіт), React Router, axios
- **Backend:** Node.js 20 + Express 4, JWT (jsonwebtoken), bcryptjs
- **База даних:** PostgreSQL 16 (типи діапазонів `daterange`, обмеження `EXCLUDE`)
- **Інфраструктура:** Docker + Docker Compose, nginx (reverse-proxy)

## Ключова особливість

Запобігання подвійному бронюванню реалізовано **на двох рівнях**:

1. У коді — транзакція з блокуванням рядка номера (`SELECT … FOR UPDATE`) і перевіркою перекриття дат.
2. У СКБД — обмеження `EXCLUDE USING gist` поверх `btree_gist`, що фізично забороняє
   перетин діапазонів дат для одного номера серед активних бронювань.

## Локальний запуск (без Docker)

```bash
# 1) База даних (потрібен локальний PostgreSQL 16)
createdb grandstay

# 2) Backend
cd api
npm install
DB_NAME=grandstay DB_USER=$(whoami) DB_PASS= npm start    # http://localhost:4000

# 3) Frontend (у новому терміналі)
cd web
npm install
npm run dev                                               # http://localhost:5173
```

Фронтенд у режимі розробки проксіює `/api` на `http://localhost:4000` (див. `vite.config.js`).

## Запуск через Docker Compose

```bash
cp .env.example .env     # за потреби змінити паролі/секрети
docker compose up -d --build
# відкрити http://localhost:8081
```

## Ролі

- **Гість** — реєстрація, підбір та бронювання номерів, перегляд і скасування своїх бронювань.
- **Персонал (рецепція)** — журнал усіх бронювань, відмітка заїзду/виїзду, номерний фонд,
  клієнтська база. Створюється автоматично під час першого запуску за даними з `.env`
  (`ADMIN_EMAIL` / `ADMIN_PASSWORD`).

## Розгортання

Див. [DEPLOY.md](./DEPLOY.md) — розгортання на DigitalOcean Droplet (IP-only, порт 8081).
