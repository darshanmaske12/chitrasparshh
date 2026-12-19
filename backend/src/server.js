import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { CONFIG, PATHS, isSmtpConfigured } from './config.js';
import { loadDb } from './db.js';
import publicRoutes from './routes/public.js';
import adminRoutes from './routes/admin.js';

// Initialize JSON database & upload directory on startup
loadDb();

const app = express();

app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }, // Allow frontend to display /uploads images
  })
);

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no origin (e.g. same-origin, curl, server-side health checks)
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, '').toLowerCase();
      if (CONFIG.allowedOrigins.includes(normalized)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS policy.`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(cookieParser());
app.use(express.json({ limit: '1mb' }));

// Serve uploaded gallery images safely (no directory listing, nosniff via helmet)
app.use(
  '/uploads',
  express.static(PATHS.uploadsDir, {
    index: false,
    dotfiles: 'ignore',
    maxAge: '7d',
  })
);

// API Routes
app.use('/api', publicRoutes);
app.use('/api/admin', adminRoutes);

// 404 handler for unknown API endpoints
app.use((_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.', code: 'NOT_FOUND' });
});

// Centralized error handler
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err && String(err.message || '').includes('CORS')) {
    return res.status(403).json({ error: err.message, code: 'CORS_DENIED' });
  }
  console.error('[Server Error]', err);
  return res.status(500).json({ error: 'Unexpected server error.', code: 'SERVER_ERROR' });
});

app.listen(CONFIG.port, () => {
  console.log(`\n  चित्रस्पर्श (Chitrasparsh) Node.js API ready`);
  console.log(`  ➜ Local API:    http://localhost:${CONFIG.port}/api/health`);
  console.log(`  ➜ CORS Origins: ${CONFIG.allowedOrigins.join(', ')}`);
  console.log(`  ➜ SMTP Email:   ${isSmtpConfigured() ? 'Configured' : 'Not configured yet (set SMTP_* in backend/.env)'}`);
  console.log(`  ➜ Admin Login:  ${CONFIG.adminPassword ? CONFIG.adminEmail : 'Disabled (set ADMIN_PASSWORD in backend/.env)'}\n`);
});
