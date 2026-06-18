-- ============================================================
--  GrandStay — схема бази даних та довідкові дані
--  Усі операції ідемпотентні: повторний запуск безпечний.
-- ============================================================

CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE IF NOT EXISTS accounts (
  id           SERIAL PRIMARY KEY,
  email        TEXT UNIQUE NOT NULL,
  pass_hash    TEXT NOT NULL,
  full_name    TEXT NOT NULL,
  phone        TEXT,
  role         TEXT NOT NULL DEFAULT 'guest'
               CHECK (role IN ('guest', 'staff')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS room_types (
  id           SERIAL PRIMARY KEY,
  title        TEXT NOT NULL,
  description  TEXT,
  capacity     SMALLINT NOT NULL,
  price_night  NUMERIC(10,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS rooms (
  id           SERIAL PRIMARY KEY,
  type_id      INTEGER NOT NULL REFERENCES room_types(id),
  number       TEXT UNIQUE NOT NULL,
  floor        SMALLINT NOT NULL,
  is_active    BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS bookings (
  id           SERIAL PRIMARY KEY,
  room_id      INTEGER NOT NULL REFERENCES rooms(id),
  guest_id     INTEGER NOT NULL REFERENCES accounts(id),
  check_in     DATE NOT NULL,
  check_out    DATE NOT NULL,
  guests_cnt   SMALLINT NOT NULL DEFAULT 1,
  status       TEXT NOT NULL DEFAULT 'reserved'
               CHECK (status IN ('reserved','checked_in','checked_out','cancelled')),
  total_price  NUMERIC(10,2) NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (check_out > check_in)
);

-- Захист від подвійного бронювання одного номера на пересічні дати
-- безпосередньо на рівні СКБД (defense in depth).
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'no_overlap'
  ) THEN
    ALTER TABLE bookings
      ADD CONSTRAINT no_overlap
      EXCLUDE USING gist (
        room_id WITH =,
        daterange(check_in, check_out, '[)') WITH &&
      ) WHERE (status <> 'cancelled');
  END IF;
END$$;

-- ---- Довідкові дані: категорії та номери ----
INSERT INTO room_types (title, description, capacity, price_night)
SELECT v.title, v.description, v.capacity, v.price_night
FROM (VALUES
  ('Стандарт',   'Затишний номер із усім необхідним для комфортного відпочинку.', 2, 1200.00),
  ('Напівлюкс',  'Простора кімната з робочою зоною та збільшеним ліжком.',        2, 1900.00),
  ('Люкс',       'Двокімнатний номер із панорамним вікном та преміальним сервісом.', 3, 3200.00),
  ('Сімейний',   'Великий номер для родини з додатковими спальними місцями.',     4, 2600.00)
) AS v(title, description, capacity, price_night)
WHERE NOT EXISTS (SELECT 1 FROM room_types);

INSERT INTO rooms (type_id, number, floor)
SELECT t.id, r.number, r.floor
FROM (VALUES
  ('Стандарт',  '101', 1), ('Стандарт',  '102', 1), ('Стандарт',  '103', 1),
  ('Напівлюкс', '201', 2), ('Напівлюкс', '202', 2),
  ('Люкс',      '301', 3), ('Люкс',      '302', 3),
  ('Сімейний',  '401', 4)
) AS r(type_title, number, floor)
JOIN room_types t ON t.title = r.type_title
WHERE NOT EXISTS (SELECT 1 FROM rooms);
