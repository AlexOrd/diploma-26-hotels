import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../pool.js';
import { env } from '../env.js';

function sign(account) {
  return jwt.sign(
    { id: account.id, role: account.role, name: account.full_name },
    env.jwtSecret,
    { expiresIn: env.jwtExpires },
  );
}

// POST /api/accounts/signup — реєстрація гостя.
export async function signup(req, res) {
  const { email, password, fullName, phone } = req.body || {};
  if (!email || !password || !fullName) {
    return res.status(400).json({ message: 'Заповніть обовʼязкові поля' });
  }
  const { rows: exists } = await pool.query('SELECT 1 FROM accounts WHERE email = $1', [email]);
  if (exists.length) {
    return res.status(409).json({ message: 'Користувач із такою поштою вже існує' });
  }
  const hash = await bcrypt.hash(password, 10);
  const { rows } = await pool.query(
    `INSERT INTO accounts (email, pass_hash, full_name, phone, role)
     VALUES ($1, $2, $3, $4, 'guest')
     RETURNING id, email, full_name, role`,
    [email, hash, fullName, phone || null],
  );
  const account = rows[0];
  res.status(201).json({ token: sign(account), account });
}

// POST /api/accounts/signin — вхід гостя або персоналу.
export async function signin(req, res) {
  const { email, password } = req.body || {};
  const { rows } = await pool.query(
    'SELECT id, email, full_name, role, pass_hash FROM accounts WHERE email = $1',
    [email],
  );
  if (!rows.length) {
    return res.status(401).json({ message: 'Невірна пошта або пароль' });
  }
  const ok = await bcrypt.compare(password || '', rows[0].pass_hash);
  if (!ok) {
    return res.status(401).json({ message: 'Невірна пошта або пароль' });
  }
  const account = {
    id: rows[0].id,
    email: rows[0].email,
    full_name: rows[0].full_name,
    role: rows[0].role,
  };
  res.json({ token: sign(account), account });
}

// GET /api/accounts/profile — поточний профіль.
export async function profile(req, res) {
  const { rows } = await pool.query(
    'SELECT id, email, full_name, phone, role, created_at FROM accounts WHERE id = $1',
    [req.account.id],
  );
  if (!rows.length) return res.status(404).json({ message: 'Профіль не знайдено' });
  res.json({ account: rows[0] });
}
