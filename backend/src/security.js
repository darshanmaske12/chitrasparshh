import crypto from 'node:crypto';
import fs from 'node:fs';
import { CONFIG } from './config.js';

// Fallback ephemeral secret ONLY for single-process dev runs if env var is missing.
const EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');

function getSigningSecret() {
  return CONFIG.sessionSecret && CONFIG.sessionSecret.length >= 16
    ? CONFIG.sessionSecret
    : EPHEMERAL_SECRET;
}

export function sanitizeText(value, maxLen = 500) {
  return String(value ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

export function sanitizeEmail(value) {
  return sanitizeText(value, 254).toLowerCase();
}

export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || '').trim());
}

export function isValidPhone(value) {
  const digits = String(value || '').replace(/\D/g, '');
  if (digits.length === 10) return /^[6-9]\d{9}$/.test(digits);
  if (digits.length === 12 && digits.startsWith('91')) return /^91[6-9]\d{9}$/.test(digits);
  return digits.length >= 10 && digits.length <= 15;
}

export function isValidUrlOrPath(value) {
  const s = String(value || '').trim();
  if (!s) return true;
  if (s.startsWith('/') && !s.startsWith('//')) return true;
  try {
    const parsed = new URL(s);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isHoneypotTripped(value) {
  return typeof value === 'string' && value.trim() !== '';
}

export function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);
}

/**
 * Neutralize Excel/Sheets CSV formula injection.
 */
export function sanitizeCsvCell(value) {
  const str = String(value ?? '').replace(/\r\n|\r|\n/g, ' ');
  if (str && ['=', '+', '-', '@', '\t', '\r'].includes(str[0])) {
    return `'${str}`;
  }
  return str;
}

export function csvRow(values) {
  return values
    .map((v) => `"${sanitizeCsvCell(v).replace(/"/g, '""')}"`)
    .join(',');
}

/**
 * Constant-time password check using scrypt so raw secrets aren't compared directly.
 */
export function verifyAdminPassword(inputPassword) {
  if (!CONFIG.adminPassword || typeof inputPassword !== 'string') {
    return false;
  }
  const salt = getSigningSecret();
  const a = crypto.scryptSync(inputPassword, salt, 64);
  const b = crypto.scryptSync(CONFIG.adminPassword, salt, 64);
  return crypto.timingSafeEqual(a, b);
}

/**
 * Stateless HMAC-signed admin session token (12-hour lifetime).
 */
export function createAdminToken(email) {
  const payload = Buffer.from(
    JSON.stringify({
      sub: email,
      role: 'admin',
      exp: Date.now() + 12 * 60 * 60 * 1000,
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', getSigningSecret()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyAdminToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto.createHmac('sha256', getSigningSecret()).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!decoded || decoded.role !== 'admin' || decoded.exp < Date.now()) return null;
    return decoded;
  } catch {
    return null;
  }
}

/**
 * Stateless HMAC form timing token (anti-bot helper).
 */
export function generateFormToken() {
  const ts = Math.floor(Date.now() / 1000);
  const token = crypto
    .createHmac('sha256', getSigningSecret())
    .update(`cs_form|${ts}`)
    .digest('hex');
  return { token, timestamp: ts };
}

export function verifyFormToken(token, ts) {
  if (!token || !ts) return true; // Optional unless explicitly supplied
  const now = Math.floor(Date.now() / 1000);
  const numTs = Number(ts);
  if (!Number.isFinite(numTs) || numTs > now + 60 || now - numTs > 6 * 3600) {
    return false;
  }
  const expected = crypto
    .createHmac('sha256', getSigningSecret())
    .update(`cs_form|${numTs}`)
    .digest('hex');
  const a = Buffer.from(String(token));
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/**
 * Inspect actual magic bytes of an uploaded file to ensure it is genuinely JPEG, PNG, or WebP.
 */
export function verifyImageMagicBytes(filePath) {
  const fd = fs.openSync(filePath, 'r');
  try {
    const buf = Buffer.alloc(12);
    const bytesRead = fs.readSync(fd, buf, 0, 12, 0);
    if (bytesRead < 12) return false;
    // JPEG: FF D8 FF
    if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return true;
    // PNG: 89 50 4E 47 0D 0A 1A 0A
    if (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47
    ) {
      return true;
    }
    // WebP: RIFF....WEBP
    if (
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP'
    ) {
      return true;
    }
    return false;
  } finally {
    fs.closeSync(fd);
  }
}

export function generateId(prefix = 'id') {
  return `${prefix}-${crypto.randomBytes(6).toString('hex')}`;
}

export function generateReferenceId() {
  const year = new Date().getFullYear();
  const code = crypto.randomBytes(3).toString('hex').slice(0, 5).toUpperCase();
  return `CS-${year}-${code}`;
}

export function hashIp(ip) {
  return crypto.createHash('sha256').update(`${ip}|${getSigningSecret()}`).digest('hex').slice(0, 24);
}
