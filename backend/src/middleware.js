import rateLimit from 'express-rate-limit';
import { verifyAdminToken } from './security.js';

export const publicSubmitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many submissions from this IP. Please wait a few minutes or chat on WhatsApp.',
    code: 'RATE_LIMITED',
  },
});

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 12,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many login attempts. Please wait 15 minutes before trying again.',
    code: 'RATE_LIMITED',
  },
});

export function extractAdminToken(req) {
  const cookieToken = req.cookies && req.cookies.cs_admin_session;
  if (cookieToken) return cookieToken;
  const auth = req.headers.authorization || '';
  if (auth.startsWith('Bearer ')) {
    return auth.slice(7).trim();
  }
  return '';
}

export function requireAdmin(req, res, next) {
  const token = extractAdminToken(req);
  const decoded = verifyAdminToken(token);
  if (!decoded) {
    return res.status(401).json({
      error: 'Authentication required. Please sign in to the Studio Admin dashboard.',
      code: 'UNAUTHORIZED',
    });
  }
  req.adminUser = decoded;
  return next();
}
