import { pool } from '../pool.js';

// GET /api/catalog — перелік категорій номерів.
export async function listTypes(req, res) {
  const { rows } = await pool.query(
    `SELECT t.id, t.title, t.description, t.capacity, t.price_night,
            COUNT(r.id) FILTER (WHERE r.is_active) AS rooms_total
       FROM room_types t
       LEFT JOIN rooms r ON r.type_id = t.id
      GROUP BY t.id
      ORDER BY t.price_night`,
  );
  res.json({ types: rows });
}

// GET /api/catalog/:id — деталі категорії.
export async function typeDetails(req, res) {
  const { rows } = await pool.query('SELECT * FROM room_types WHERE id = $1', [req.params.id]);
  if (!rows.length) return res.status(404).json({ message: 'Категорію не знайдено' });
  res.json({ type: rows[0] });
}
