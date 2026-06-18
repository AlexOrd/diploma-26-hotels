import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { pool } from './pool.js';
import { env } from './env.js';

const here = path.dirname(fileURLToPath(import.meta.url));

// Накат схеми бази зі скрипту sql/schema.sql.
export async function applySchema() {
  const sqlPath = path.join(here, '..', 'sql', 'schema.sql');
  const ddl = fs.readFileSync(sqlPath, 'utf8');
  await pool.query(ddl);
  console.log('[bootstrap] схему застосовано');
}

// Створення службового адміністратора рецепції, якщо його ще немає.
export async function ensureAdmin() {
  const { rows } = await pool.query('SELECT id FROM accounts WHERE email = $1', [env.admin.email]);
  if (rows.length) {
    console.log('[bootstrap] адміністратор уже існує');
    return;
  }
  const hash = await bcrypt.hash(env.admin.pass, 10);
  await pool.query(
    `INSERT INTO accounts (email, pass_hash, full_name, role)
     VALUES ($1, $2, $3, 'staff')`,
    [env.admin.email, hash, env.admin.name],
  );
  console.log(`[bootstrap] адміністратора створено: ${env.admin.email}`);
}
