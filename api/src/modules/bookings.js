import { pool } from '../pool.js';

// POST /api/bookings — створення бронювання гостем (транзакційно).
export async function createBooking(req, res) {
  const { roomId, checkIn, checkOut, guests } = req.body || {};
  const guestId = req.account.id;
  if (!roomId || !checkIn || !checkOut) {
    return res.status(400).json({ message: 'Оберіть номер та дати' });
  }
  if (new Date(checkOut) <= new Date(checkIn)) {
    return res.status(400).json({ message: 'Дата виїзду має бути пізніше дати заїзду' });
  }

  const conn = await pool.connect();
  try {
    await conn.query('BEGIN');

    // блокуємо рядок номера, щоб уникнути паралельного бронювання
    const { rows: rs } = await conn.query(
      `SELECT r.id, r.is_active, t.price_night
         FROM rooms r JOIN room_types t ON t.id = r.type_id
        WHERE r.id = $1 FOR UPDATE`,
      [roomId],
    );
    if (!rs.length || !rs[0].is_active) {
      await conn.query('ROLLBACK');
      return res.status(404).json({ message: 'Номер недоступний' });
    }

    // перевірка на перекриття з активними бронюваннями
    const { rows: clash } = await conn.query(
      `SELECT 1 FROM bookings
        WHERE room_id = $1 AND status <> 'cancelled'
          AND daterange(check_in, check_out, '[)')
              && daterange($2::date, $3::date, '[)')
        LIMIT 1`,
      [roomId, checkIn, checkOut],
    );
    if (clash.length) {
      await conn.query('ROLLBACK');
      return res.status(409).json({ message: 'Номер уже зайнято на ці дати' });
    }

    const nights = Math.round((new Date(checkOut) - new Date(checkIn)) / 86400000);
    const total = (Number(rs[0].price_night) * nights).toFixed(2);

    const { rows: created } = await conn.query(
      `INSERT INTO bookings (room_id, guest_id, check_in, check_out, guests_cnt, total_price)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [roomId, guestId, checkIn, checkOut, guests || 1, total],
    );

    await conn.query('COMMIT');
    res.status(201).json({ id: created[0].id, total, nights });
  } catch (err) {
    await conn.query('ROLLBACK');
    if (err.code === '23P01') {
      // порушення EXCLUDE-обмеження на рівні бази
      return res.status(409).json({ message: 'Номер уже зайнято на ці дати' });
    }
    throw err;
  } finally {
    conn.release();
  }
}

// GET /api/bookings/mine — бронювання поточного гостя.
export async function myBookings(req, res) {
  const { rows } = await pool.query(
    `SELECT b.id, b.check_in, b.check_out, b.guests_cnt, b.status, b.total_price, b.created_at,
            r.number, t.title
       FROM bookings b
       JOIN rooms r ON r.id = b.room_id
       JOIN room_types t ON t.id = r.type_id
      WHERE b.guest_id = $1
      ORDER BY b.created_at DESC`,
    [req.account.id],
  );
  res.json({ bookings: rows });
}

// PATCH /api/bookings/:id/cancel — скасування власного бронювання.
export async function cancelBooking(req, res) {
  const { rows } = await pool.query(
    `UPDATE bookings
        SET status = 'cancelled'
      WHERE id = $1 AND guest_id = $2 AND status = 'reserved'
      RETURNING id`,
    [req.params.id, req.account.id],
  );
  if (!rows.length) {
    return res.status(409).json({ message: 'Бронювання не можна скасувати' });
  }
  res.json({ ok: true });
}
