import pg from 'pg';
import { env } from './env.js';

// Єдиний пул з'єднань до PostgreSQL на весь застосунок.
export const pool = new pg.Pool({
  host: env.db.host,
  port: env.db.port,
  database: env.db.name,
  user: env.db.user,
  password: env.db.pass,
  max: 10,
});

// Очікування готовності бази під час старту контейнера.
export async function awaitDb(retries = 20, delayMs = 1500) {
  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      await pool.query('SELECT 1');
      console.log('[db] з’єднання встановлено');
      return;
    } catch (_) {
      console.log(`[db] очікування бази… спроба ${attempt}/${retries}`);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw new Error('Не вдалося під’єднатися до бази даних');
}
