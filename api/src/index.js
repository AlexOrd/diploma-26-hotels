import express from 'express';
import cors from 'cors';
import { env } from './env.js';
import { awaitDb } from './pool.js';
import { applySchema, ensureAdmin } from './bootstrap.js';
import { registerRoutes } from './routes.js';

const app = express();
app.use(cors());
app.use(express.json());
registerRoutes(app);

(async () => {
  await awaitDb();
  await applySchema();
  await ensureAdmin();
  app.listen(env.port, () => {
    console.log(`GrandStay API слухає порт ${env.port}`);
  });
})();
