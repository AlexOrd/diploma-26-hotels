import { pool } from '../pool.js';

// GET /api/rooms/available?from=&to=&typeId= — вільні номери на діапазон дат.
export async function availableRooms(req, res) {
  const { from, to, typeId } = req.query;
  if (!from || !to) {
    return res.status(400).json({ message: 'Вкажіть дати заїзду та виїзду' });
  }
  if (new Date(to) <= new Date(from)) {
    return res.status(400).json({ message: 'Дата виїзду має бути пізніше дати заїзду' });
  }

  const params = [from, to];
  let typeFilter = '';
  if (typeId) {
    params.push(typeId);
    typeFilter = 'AND r.type_id = $3';
  }

  const { rows } = await pool.query(
    `SELECT r.id, r.number, r.floor, t.id AS type_id, t.title,
            t.price_night, t.capacity, t.description
       FROM rooms r
       JOIN room_types t ON t.id = r.type_id
      WHERE r.is_active = TRUE ${typeFilter}
        AND NOT EXISTS (
          SELECT 1 FROM bookings b
           WHERE b.room_id = r.id AND b.status <> 'cancelled'
             AND daterange(b.check_in, b.check_out, '[)')
                 && daterange($1::date, $2::date, '[)'))
      ORDER BY t.price_night, r.number`,
    params,
  );
  res.json({ rooms: rows });
}
