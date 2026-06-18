import jwt from 'jsonwebtoken';
import { env } from '../env.js';

export function authGate(req, res, next) {
  const raw = req.get('Authorization') || '';
  const token = raw.startsWith('Bearer ') ? raw.slice(7) : '';
  if (!token) return res.status(401).json({ message: 'Потрібна авторизація' });
  try {
    req.account = jwt.verify(token, env.jwtSecret);
    return next();
  } catch (_) {
    return res.status(401).json({ message: 'Токен недійсний або прострочений' });
  }
}

export function staffGate(req, res, next) {
  if (req.account?.role !== 'staff') {
    return res.status(403).json({ message: 'Доступ лише для персоналу' });
  }
  next();
}
