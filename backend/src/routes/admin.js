import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { Router } from 'express';
import multer from 'multer';
import { CONFIG, PATHS, isSmtpConfigured } from '../config.js';
import {
  loadDb,
  saveDb,
  INQUIRY_STATUSES,
  GALLERY_CATEGORIES,
  removeUploadedFileIfOwned,
} from '../db.js';
import {
  sanitizeText,
  sanitizeEmail,
  isValidEmail,
  isValidUrlOrPath,
  slugify,
  csvRow,
  verifyAdminPassword,
  createAdminToken,
  verifyImageMagicBytes,
  generateId,
} from '../security.js';
import { sendTestEmail } from '../mailer.js';
import { loginLimiter, requireAdmin } from '../middleware.js';

const router = Router();

// Safe Multer storage for Gallery image uploads (strict ext/MIME/size + magic bytes check).
const ALLOWED_MIME = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    fs.mkdirSync(PATHS.uploadsDir, { recursive: true });
    cb(null, PATHS.uploadsDir);
  },
  filename: (_req, file, cb) => {
    const ext = ALLOWED_MIME.get(file.mimetype) || '.jpg';
    cb(null, `gal-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 }, // 8 MB max
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      return cb(new Error('Only JPG, PNG, and WebP images are allowed.'));
    }
    return cb(null, true);
  },
});

// ---- Auth Routes ----

router.post('/login', loginLimiter, (req, res) => {
  if (!CONFIG.adminPassword) {
    return res.status(503).json({
      error: 'Admin login is not configured. Set ADMIN_PASSWORD in backend/.env and restart the server.',
      code: 'ADMIN_NOT_CONFIGURED',
    });
  }

  const email = sanitizeEmail(req.body?.email);
  const password = String(req.body?.password || '');

  if (email !== CONFIG.adminEmail || !verifyAdminPassword(password)) {
    return res.status(401).json({
      error: 'Invalid email or password.',
      code: 'INVALID_CREDENTIALS',
    });
  }

  const token = createAdminToken(email);
  res.cookie('cs_admin_session', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: CONFIG.isProd,
    maxAge: 12 * 60 * 60 * 1000,
    path: '/',
  });

  return res.json({
    success: true,
    user: { email, role: 'admin' },
    token,
  });
});

router.post('/logout', (_req, res) => {
  res.clearCookie('cs_admin_session', { path: '/' });
  res.json({ success: true });
});

router.get('/me', requireAdmin, (req, res) => {
  res.json({
    authenticated: true,
    user: { email: req.adminUser.sub, role: req.adminUser.role },
  });
});

// Everything below requires valid admin session.
router.use(requireAdmin);

// ---- Dashboard Overview ----

router.get('/overview', (_req, res) => {
  const db = loadDb();
  const newCount = db.inquiries.filter((i) => i.status === 'new').length;
  const bookedCount = db.inquiries.filter((i) => i.status === 'booked').length;
  res.json({
    counts: {
      inquiries: db.inquiries.length,
      newInquiries: newCount,
      bookedInquiries: bookedCount,
      packages: db.packages.length,
      gallery: db.gallery.length,
      reviews: db.reviews.length,
      posts: db.posts.length,
      contacts: db.contacts.length,
      subscribers: db.subscribers.length,
    },
    smtpConfigured: isSmtpConfigured(),
    notificationEmail: db.settings.notification_email || CONFIG.notificationEmail,
    recentInquiries: db.inquiries.slice(0, 6),
  });
});

// ---- Inquiries CRUD & CSV Export ----

router.get('/inquiries', (_req, res) => {
  const db = loadDb();
  res.json({ items: db.inquiries });
});

router.patch('/inquiries/:id', (req, res) => {
  const db = loadDb();
  const inq = db.inquiries.find((i) => i.id === req.params.id);
  if (!inq) return res.status(404).json({ error: 'Inquiry not found.' });

  if (req.body?.status !== undefined) {
    const status = String(req.body.status).trim().toLowerCase();
    if (!INQUIRY_STATUSES.includes(status)) {
      return res.status(422).json({ error: 'Invalid status value.' });
    }
    inq.status = status;
  }

  if (req.body?.admin_notes !== undefined) {
    inq.admin_notes = sanitizeText(req.body.admin_notes, 2000);
  }

  inq.updated_at = new Date().toISOString();
  saveDb(db);
  return res.json({ success: true, item: inq });
});

router.delete('/inquiries/:id', (req, res) => {
  const db = loadDb();
  const before = db.inquiries.length;
  db.inquiries = db.inquiries.filter((i) => i.id !== req.params.id);
  if (db.inquiries.length === before) return res.status(404).json({ error: 'Inquiry not found.' });
  saveDb(db);
  return res.json({ success: true });
});

router.get('/export/inquiries.csv', (_req, res) => {
  const db = loadDb();
  const lines = [
    csvRow([
      'Reference ID',
      'Status',
      'Customer Name',
      'Mobile',
      'Email',
      'Service',
      'Package',
      'Event Date',
      'Location',
      'Guests',
      'Budget',
      'Requirements',
      'Email Sent',
      'Submitted At',
      'Admin Notes',
    ]),
    ...db.inquiries.map((i) =>
      csvRow([
        i.reference_id,
        i.status,
        i.name,
        i.phone,
        i.email,
        i.service,
        i.package_name || '',
        i.event_date,
        i.event_location,
        i.guests || '',
        i.budget,
        i.requirements || '',
        i.email_sent ? 'Yes' : 'No',
        i.created_at,
        i.admin_notes || '',
      ])
    ),
  ];

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="chitrasparsh-inquiries-${new Date().toISOString().slice(0, 10)}.csv"`
  );
  res.send(`\uFEFF${lines.join('\r\n')}`);
});

// ---- Packages CRUD (Dynamic Editable Pricing) ----

router.get('/packages', (_req, res) => {
  const db = loadDb();
  const items = [...db.packages].sort((a, b) => (a.sort_order ?? 99) - (b.sort_order ?? 99));
  res.json({ items });
});

function buildPackagePayload(body, existing = null) {
  const title = sanitizeText(body.title ?? existing?.title ?? '', 100);
  if (!title) throw new Error('Package title is required.');

  const priceVal = body.price === '' || body.price === null || body.price === undefined
    ? null
    : Number(body.price);
  const origVal = body.original_price === '' || body.original_price === null || body.original_price === undefined
    ? null
    : Number(body.original_price);

  const features = Array.isArray(body.features)
    ? body.features.map((f) => sanitizeText(f, 200)).filter(Boolean)
    : String(body.features ?? '')
        .split(/\r?\n/)
        .map((f) => sanitizeText(f, 200))
        .filter(Boolean);

  return {
    id: existing?.id || generateId('pkg'),
    slug: existing?.slug || slugify(title) || generateId('pkg'),
    title,
    subtitle: sanitizeText(body.subtitle ?? existing?.subtitle ?? '', 200),
    badge: sanitizeText(body.badge ?? existing?.badge ?? '', 60),
    is_popular: Boolean(body.is_popular ?? existing?.is_popular ?? false),
    price: Number.isFinite(priceVal) && priceVal >= 0 ? Math.round(priceVal) : null,
    original_price: Number.isFinite(origVal) && origVal >= 0 ? Math.round(origVal) : null,
    price_prefix: sanitizeText(body.price_prefix ?? existing?.price_prefix ?? '', 60),
    price_display: sanitizeText(body.price_display ?? existing?.price_display ?? 'Request Custom Quote', 80),
    billing_note: sanitizeText(body.billing_note ?? existing?.billing_note ?? '', 160),
    duration: sanitizeText(body.duration ?? existing?.duration ?? '', 100),
    ideal_for: sanitizeText(body.ideal_for ?? existing?.ideal_for ?? '', 200),
    cta_label: sanitizeText(body.cta_label ?? existing?.cta_label ?? `Book ${title}`, 60),
    default_service: sanitizeText(body.default_service ?? existing?.default_service ?? 'Wedding Photography', 100),
    sort_order: Number.isFinite(Number(body.sort_order)) ? Number(body.sort_order) : existing?.sort_order ?? 10,
    features,
    updated_at: new Date().toISOString(),
  };
}

router.post('/packages', (req, res) => {
  try {
    const db = loadDb();
    const pkg = buildPackagePayload(req.body || {});
    db.packages.push(pkg);
    saveDb(db);
    return res.status(201).json({ success: true, item: pkg });
  } catch (err) {
    return res.status(422).json({ error: err.message });
  }
});

router.put('/packages/:id', (req, res) => {
  const db = loadDb();
  const idx = db.packages.findIndex((p) => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Package not found.' });
  try {
    const updated = buildPackagePayload(req.body || {}, db.packages[idx]);
    db.packages[idx] = updated;
    saveDb(db);
    return res.json({ success: true, item: updated });
  } catch (err) {
    return res.status(422).json({ error: err.message });
  }
});

router.delete('/packages/:id', (req, res) => {
  const db = loadDb();
  const before = db.packages.length;
  db.packages = db.packages.filter((p) => p.id !== req.params.id);
  if (db.packages.length === before) return res.status(404).json({ error: 'Package not found.' });
  saveDb(db);
  return res.json({ success: true });
});

// ---- Gallery CRUD + File Upload ----

router.get('/gallery', (_req, res) => {
  const db = loadDb();
  const items = [...db.gallery].sort((a, b) => (a.sort_order ?? 99) - (b.sort_order ?? 99));
  res.json({ items, categories: GALLERY_CATEGORIES });
});

router.post('/gallery', (req, res) => {
  upload.single('imageFile')(req, res, (uploadErr) => {
    if (uploadErr) {
      return res.status(400).json({ error: uploadErr.message || 'Image upload failed.' });
    }

    const body = req.body || {};
    let imagePath = sanitizeText(body.imageUrl || '', 500);

    if (req.file) {
      if (!verifyImageMagicBytes(req.file.path)) {
        try {
          fs.unlinkSync(req.file.path);
        } catch {
          // Ignore
        }
        return res.status(400).json({ error: 'Uploaded file is not a valid JPG, PNG, or WebP image.' });
      }
      imagePath = `/uploads/${path.basename(req.file.path)}`;
    }

    const title = sanitizeText(body.title, 120);
    if (!title) {
      if (req.file) removeUploadedFileIfOwned(imagePath);
      return res.status(422).json({ error: 'Gallery item title is required.' });
    }
    if (!imagePath || !isValidUrlOrPath(imagePath)) {
      return res.status(422).json({ error: 'Upload an image file or provide a valid image URL.' });
    }

    const catSlug = String(body.category || 'wedding').trim().toLowerCase();
    const validCat = GALLERY_CATEGORIES[catSlug] ? catSlug : 'wedding';
    const videoUrl = sanitizeText(body.video_url || '', 500);
    if (videoUrl && !isValidUrlOrPath(videoUrl)) {
      return res.status(422).json({ error: 'Video URL must be a valid http/https URL.' });
    }

    const db = loadDb();
    const item = {
      id: generateId('gal'),
      title,
      category: validCat,
      category_label: GALLERY_CATEGORIES[validCat],
      caption: sanitizeText(body.caption || '', 500),
      location: sanitizeText(body.location || '', 150),
      date: sanitizeText(body.date || '', 40),
      image: imagePath,
      full_image: imagePath,
      featured: body.featured === true || body.featured === 'true' || body.featured === '1',
      is_video: body.is_video === true || body.is_video === 'true' || body.is_video === '1',
      video_url: videoUrl,
      sort_order: Number(body.sort_order) || 1,
      created_at: new Date().toISOString(),
    };

    db.gallery.unshift(item);
    saveDb(db);
    return res.status(201).json({ success: true, item });
  });
});

router.delete('/gallery/:id', (req, res) => {
  const db = loadDb();
  const item = db.gallery.find((g) => g.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Gallery item not found.' });
  db.gallery = db.gallery.filter((g) => g.id !== req.params.id);
  saveDb(db);
  removeUploadedFileIfOwned(item.image);
  return res.json({ success: true });
});

// ---- Reviews CRUD ----

router.get('/reviews', (_req, res) => {
  res.json({ items: loadDb().reviews });
});

router.post('/reviews', (req, res) => {
  const body = req.body || {};
  const name = sanitizeText(body.name, 120);
  const quote = sanitizeText(body.quote, 1500);
  if (!name || quote.length < 10) {
    return res.status(422).json({ error: 'Client name and testimonial quote (10+ chars) are required.' });
  }
  const db = loadDb();
  const review = {
    id: generateId('rev'),
    name,
    event: sanitizeText(body.event || 'Celebration', 100),
    location: sanitizeText(body.location || '', 100),
    rating: Math.min(5, Math.max(1, Number(body.rating || 5))),
    quote,
    date: sanitizeText(body.date || new Date().toLocaleString('en-IN', { month: 'short', year: 'numeric' }), 40),
    image: isValidUrlOrPath(body.image) ? sanitizeText(body.image || '', 400) : '',
    featured: Boolean(body.featured),
    created_at: new Date().toISOString(),
  };
  db.reviews.unshift(review);
  saveDb(db);
  return res.status(201).json({ success: true, item: review });
});

router.delete('/reviews/:id', (req, res) => {
  const db = loadDb();
  const before = db.reviews.length;
  db.reviews = db.reviews.filter((r) => r.id !== req.params.id);
  if (db.reviews.length === before) return res.status(404).json({ error: 'Review not found.' });
  saveDb(db);
  return res.json({ success: true });
});

// ---- Blog Posts CRUD ----

router.get('/posts', (_req, res) => {
  res.json({ items: loadDb().posts });
});

router.post('/posts', (req, res) => {
  const body = req.body || {};
  const title = sanitizeText(body.title, 180);
  const rawContent = String(body.content || '').trim();
  const paragraphs = rawContent
    .split(/\n\s*\n/)
    .map((p) => sanitizeText(p, 3000))
    .filter(Boolean);

  if (!title || !paragraphs.length) {
    return res.status(422).json({ error: 'Post title and content are required.' });
  }

  const db = loadDb();
  const baseSlug = slugify(title) || generateId('post');
  const slug = db.posts.some((p) => p.slug === baseSlug) ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;
  const wordCount = paragraphs.join(' ').split(/\s+/).length;
  const readMins = Math.max(1, Math.ceil(wordCount / 180));

  const post = {
    id: generateId('post'),
    slug,
    title,
    category: sanitizeText(body.category || 'Journal', 60),
    read_time: `${readMins} min read`,
    date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    author: sanitizeText(body.author || db.settings.owner_name || 'Ajay Sakhare', 80),
    cover_image: isValidUrlOrPath(body.cover_image) && body.cover_image ? sanitizeText(body.cover_image, 400) : '/images/hero-wedding.jpg',
    excerpt: sanitizeText(body.excerpt || paragraphs[0].slice(0, 180), 300),
    content: paragraphs,
    created_at: new Date().toISOString(),
  };

  db.posts.unshift(post);
  saveDb(db);
  return res.status(201).json({ success: true, item: post });
});

router.delete('/posts/:id', (req, res) => {
  const db = loadDb();
  const before = db.posts.length;
  db.posts = db.posts.filter((p) => p.id !== req.params.id);
  if (db.posts.length === before) return res.status(404).json({ error: 'Post not found.' });
  saveDb(db);
  return res.json({ success: true });
});

// ---- Contacts & Newsletter Subscribers ----

router.get('/contacts', (_req, res) => {
  res.json({ items: loadDb().contacts });
});

router.delete('/contacts/:id', (req, res) => {
  const db = loadDb();
  db.contacts = db.contacts.filter((c) => c.id !== req.params.id);
  saveDb(db);
  res.json({ success: true });
});

router.get('/subscribers', (_req, res) => {
  res.json({ items: loadDb().subscribers });
});

router.delete('/subscribers/:id', (req, res) => {
  const db = loadDb();
  db.subscribers = db.subscribers.filter((s) => s.id !== req.params.id);
  saveDb(db);
  res.json({ success: true });
});

router.get('/export/subscribers.csv', (_req, res) => {
  const db = loadDb();
  const lines = [
    csvRow(['Email', 'Subscribed At']),
    ...db.subscribers.map((s) => csvRow([s.email, s.created_at])),
  ];
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="chitrasparsh-subscribers-${new Date().toISOString().slice(0, 10)}.csv"`
  );
  res.send(`\uFEFF${lines.join('\r\n')}`);
});

// ---- Studio Settings (never exposes SMTP passwords!) ----

router.get('/settings', (_req, res) => {
  const db = loadDb();
  res.json({
    settings: db.settings,
    smtpConfigured: isSmtpConfigured(),
    smtpHost: CONFIG.smtp.host ? CONFIG.smtp.host : '',
    allowedOrigins: CONFIG.allowedOrigins,
  });
});

router.put('/settings', (req, res) => {
  const body = req.body || {};
  const db = loadDb();
  const s = db.settings;

  const updated = {
    ...s,
    brand_name: sanitizeText(body.brand_name ?? s.brand_name, 80),
    tagline: sanitizeText(body.tagline ?? s.tagline, 120),
    owner_name: sanitizeText(body.owner_name ?? s.owner_name, 100),
    phone: sanitizeText(body.phone ?? s.phone, 24),
    phone_display: sanitizeText(body.phone_display ?? body.phone ?? s.phone_display, 32),
    whatsapp_number: String(body.whatsapp_number ?? s.whatsapp_number).replace(/\D/g, '').slice(0, 15),
    email: isValidEmail(body.email) ? sanitizeEmail(body.email) : s.email,
    notification_email: isValidEmail(body.notification_email)
      ? sanitizeEmail(body.notification_email)
      : s.notification_email,
    send_customer_autoreply:
      body.send_customer_autoreply !== undefined
        ? Boolean(body.send_customer_autoreply)
        : s.send_customer_autoreply,
    email_subject_prefix: sanitizeText(body.email_subject_prefix ?? s.email_subject_prefix, 60),
    studio_address: sanitizeText(body.studio_address ?? s.studio_address, 250),
    working_hours: sanitizeText(body.working_hours ?? s.working_hours, 120),
    instagram_url: isValidUrlOrPath(body.instagram_url) ? sanitizeText(body.instagram_url, 300) : s.instagram_url,
    instagram_handle: sanitizeText(body.instagram_handle ?? s.instagram_handle, 80),
    facebook_url: isValidUrlOrPath(body.facebook_url) ? sanitizeText(body.facebook_url, 300) : s.facebook_url,
    youtube_url: isValidUrlOrPath(body.youtube_url) ? sanitizeText(body.youtube_url, 300) : s.youtube_url,
    google_maps_embed_url: isValidUrlOrPath(body.google_maps_embed_url)
      ? sanitizeText(body.google_maps_embed_url, 500)
      : s.google_maps_embed_url,
    currency_symbol: sanitizeText(body.currency_symbol ?? s.currency_symbol, 6),
    pricing_note: sanitizeText(body.pricing_note ?? s.pricing_note, 400),
  };

  db.settings = updated;
  saveDb(db);
  return res.json({ success: true, settings: updated });
});

router.post('/test-email', async (_req, res) => {
  const db = loadDb();
  const recipient = db.settings.notification_email || CONFIG.notificationEmail || db.settings.email;
  const result = await sendTestEmail(recipient);
  if (!result.sent) {
    return res.status(400).json({
      success: false,
      error: result.reason || 'Could not send test email.',
    });
  }
  return res.json({
    success: true,
    message: `Test email dispatched successfully to ${recipient}.`,
  });
});

export default router;
