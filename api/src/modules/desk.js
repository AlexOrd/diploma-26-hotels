import { pool } from '../pool.js';

// GET /api/desk/bookings?status= — журнал усіх бронювань (рецепція).
export async function allBookings(req, res) {
  const { status } = req.query;
  const params = [];
  let filter = '';
  if (status) {
    params.push(status);
    filter = 'WHERE b.status = $1';
  }
  const { rows } = await pool.query(
    `SELECT b.id, b.check_in, b.check_out, b.guests_cnt, b.status, b.total_price, b.created_at,
            r.number, t.title, a.full_name AS guest_name, a.email AS guest_email
       FROM bookings b
       JOIN rooms r ON r.id = b.room_id
       JOIN room_types t ON t.id = r.type_id
       JOIN accounts a ON a.id = b.guest_id
       ${filter}
      ORDER BY b.check_in DESC`,
    params,
  );
  res.json({ bookings: rows });
}

// PATCH /api/desk/bookings/:id/checkin — відмітка заїзду.
export async function checkIn(req, res) {
  const { rows } = await pool.query(
    `UPDATE bookings SET status = 'checked_in'
      WHERE id = $1 AND status = 'reserved' RETURNING id`,
    [req.params.id],
  );
  if (!rows.length) return res.status(409).json({ message: 'Заїзд недоступний для цього бронювання' });
  res.json({ ok: true });
}

// PATCH /api/desk/bookings/:id/checkout — відмітка виїзду.
export async function checkOut(req, res) {
  const { rows } = await pool.query(
    `UPDATE bookings SET status = 'checked_out'
      WHERE id = $1 AND status = 'checked_in' RETURNING id`,
    [req.params.id],
  );
  if (!rows.length) return res.status(409).json({ message: 'Виїзд недоступний для цього бронювання' });
  res.json({ ok: true });
}

// GET /api/desk/clients — клієнтська база.
export async function clients(req, res) {
  const { rows } = await pool.query(
    `SELECT a.id, a.full_name, a.email, a.phone, a.created_at,
            COUNT(b.id) AS bookings_total
       FROM accounts a
       LEFT JOIN bookings b ON b.guest_id = a.id
      WHERE a.role = 'guest'
      GROUP BY a.id
      ORDER BY a.created_at DESC`,
  );
  res.json({ clients: rows });
}

// GET /api/desk/rooms — стан номерного фонду.
export async function roomsState(req, res) {
  const { rows } = await pool.query(
    `SELECT r.id, r.number, r.floor, r.is_active, t.title, t.price_night,
            EXISTS (
              SELECT 1 FROM bookings b
               WHERE b.room_id = r.id AND b.status = 'checked_in'
                 AND CURRENT_DATE >= b.check_in AND CURRENT_DATE < b.check_out
            ) AS occupied_now
       FROM rooms r
       JOIN room_types t ON t.id = r.type_id
      ORDER BY r.number`,
  );
  res.json({ rooms: rows });
}
