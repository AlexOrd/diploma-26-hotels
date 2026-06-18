# Розгортання GrandStay на DigitalOcean (IP-only, порт 8081)

GrandStay співіснує з іншими системами на тому ж Droplet:
doctor-truma займає порт **80**, fitness-club — **8080**, GrandStay — **8081**.
На сервер ставити Node.js чи PostgreSQL не треба — усе працює в Docker-контейнерах.

---

## 1. Передумови

Droplet з Docker і git уже існує (налаштований під час розгортання doctor-truma).
Якщо сервер новий — спершу встанови Docker і git та налаштуй фаєрвол:

```bash
apt update && apt upgrade -y
apt install -y docker.io docker-compose-plugin git ufw
systemctl enable --now docker
ufw allow OpenSSH
ufw allow 80,443/tcp
ufw --force enable
```

## 2. Відкрити порт 8081

```bash
ufw allow 8081/tcp
ufw status
```

## 3. Клонувати репозиторій

```bash
cd /opt
git clone https://github.com/AlexOrd/diploma-26-hotels.git
cd diploma-26-hotels
```

## 4. Налаштувати змінні середовища

Згенеруй надійні значення прямо в shell:

```bash
cat > .env <<ENVEOF
DB_NAME=grandstay
DB_USER=grandstay
DB_PASS=$(openssl rand -hex 24)

JWT_SECRET=$(openssl rand -hex 48)
JWT_EXPIRES=24h

ADMIN_EMAIL=reception@grandstay.local
ADMIN_PASSWORD=$(openssl rand -base64 16 | tr -d '/+=' | cut -c1-16)
ADMIN_NAME=Адміністратор рецепції

VITE_API_BASE=/api
ENVEOF

chmod 600 .env
cat .env   # збережи ADMIN_PASSWORD у надійне місце
```

## 5. Запуск стека

```bash
docker compose up -d --build
docker compose ps
```

Система стане доступною за адресою `http://<droplet-ip>:8081`.

## 6. Перевірка

```bash
curl http://localhost:8081/api/health
# очікувано: {"status":"ok","db":"up"}
```

Вхід персоналу — за `ADMIN_EMAIL` / `ADMIN_PASSWORD` з `.env`.
Гість реєструється самостійно через форму на сайті.

## 7. Оновлення застосунку

```bash
cd /opt/diploma-26-hotels
git pull
docker compose build api web
docker compose up -d api web
```

Дані бази зберігаються в Docker-volume `db_data`, тож оновлення коду не зачіпає
бронювання, профілі клієнтів і налаштування номерного фонду.

---

## (Опційно) Перехід на домен + HTTPS

Якщо потрібен доступ за `diplom-grandstay.ordynski.com` із сертифікатом Let's Encrypt:

1. Додати A-запис DNS, що вказує піддомен на IP Droplet.
2. У `docker-compose.yml` змінити проброс порту на `80:80` та `443:443`, увімкнути сервіс `certbot`.
3. Замінити `nginx/default.conf` вмістом `nginx/default.https.conf.example`.
4. Випустити сертифікат:

```bash
docker compose run --rm certbot certonly \
  --webroot --webroot-path=/var/www/certbot \
  -d diplom-grandstay.ordynski.com \
  --email alex.ordynski@sysaid.com \
  --agree-tos --no-eff-email
docker compose restart nginx
```
