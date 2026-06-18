import { Router } from 'express';
import { authGate, staffGate } from './guards/jwt.js';
import { signup, signin, profile } from './modules/accounts.js';
import { listTypes, typeDetails } from './modules/catalog.js';
import { availableRooms } from './modules/rooms.js';
import { createBooking, myBookings, cancelBooking } from './modules/bookings.js';
import { allBookings, checkIn, checkOut, clients, roomsState } from './modules/desk.js';
import { pool } from './pool.js';

// Невелика обгортка, що ловить помилки async-обробників.
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export function registerRoutes(app) {
  const api = Router();

  api.get('/health', wrap(async (_req, res) => {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', db: 'up' });
  }));

  // accounts
  api.post('/accounts/signup', wrap(signup));
  api.post('/accounts/signin', wrap(signin));
  api.get('/accounts/profile', authGate, wrap(profile));

  // catalog
  api.get('/catalog', wrap(listTypes));
  api.get('/catalog/:id', wrap(typeDetails));

  // rooms
  api.get('/rooms/available', wrap(availableRooms));

  // bookings (гість)
  api.post('/bookings', authGate, wrap(createBooking));
  api.get('/bookings/mine', authGate, wrap(myBookings));
  api.patch('/bookings/:id/cancel', authGate, wrap(cancelBooking));

  // desk (рецепція)
  api.get('/desk/bookings', authGate, staffGate, wrap(allBookings));
  api.patch('/desk/bookings/:id/checkin', authGate, staffGate, wrap(checkIn));
  api.patch('/desk/bookings/:id/checkout', authGate, staffGate, wrap(checkOut));
  api.get('/desk/clients', authGate, staffGate, wrap(clients));
  api.get('/desk/rooms', authGate, staffGate, wrap(roomsState));

  app.use('/api', api);

  // Єдиний обробник помилок.
  app.use((err, _req, res, _next) => {
    console.error('[error]', err);
    res.status(500).json({ message: 'Внутрішня помилка сервера' });
  });
}
