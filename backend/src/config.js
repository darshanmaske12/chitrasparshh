import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

dotenv.config({ path: path.join(ROOT_DIR, '.env') });

export const PATHS = {
  root: ROOT_DIR,
  dataDir: path.join(ROOT_DIR, 'data'),
  dbFile: path.join(ROOT_DIR, 'data', 'db.json'),
  uploadsDir: path.join(ROOT_DIR, 'uploads'),
};

export function parseAllowedOrigins() {
  const raw = process.env.ALLOWED_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173';
  return raw
    .split(',')
    .map((s) => s.trim().replace(/\/+$/, '').toLowerCase())
    .filter((s) => /^https?:\/\/[a-z0-9.\-:[\]]+$/i.test(s));
}

export const CONFIG = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  allowedOrigins: parseAllowedOrigins(),
  adminEmail: (process.env.ADMIN_EMAIL || 'Ajaysakhare992003@gmail.com').trim().toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD || '',
  sessionSecret: process.env.SESSION_SECRET || '',
  smtp: {
    host: (process.env.SMTP_HOST || '').trim(),
    port: Number(process.env.SMTP_PORT || 465),
    secure: String(process.env.SMTP_SECURE ?? 'true').toLowerCase() === 'true',
    user: (process.env.SMTP_USER || '').trim(),
    pass: process.env.SMTP_PASS || '',
    from: (process.env.SMTP_FROM || 'चित्रस्पर्श Studio <Ajaysakhare992003@gmail.com>').trim(),
  },
  notificationEmail: (process.env.NOTIFICATION_EMAIL || 'Ajaysakhare992003@gmail.com').trim(),
};

export function isSmtpConfigured() {
  return Boolean(CONFIG.smtp.host && CONFIG.smtp.user && CONFIG.smtp.pass);
}
