import { Router } from 'express';
import { loadDb, saveDb, getPublicSettings } from '../db.js';
import {
  sanitizeText,
  sanitizeEmail,
  isValidEmail,
  isValidPhone,
  isHoneypotTripped,
  generateFormToken,
  verifyFormToken,
  generateId,
  generateReferenceId,
  hashIp,
} from '../security.js';
import {
  sendOwnerInquiryEmail,
  sendCustomerConfirmationEmail,
  sendContactEmail,
} from '../mailer.js';
import { publicSubmitLimiter } from '../middleware.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'chitrasparsh-api', timestamp: new Date().toISOString() });
});

router.get('/settings', (_req, res) => {
  const db = loadDb();
  res.json(getPublicSettings(db));
});

router.get('/token', (_req, res) => {
  res.json(generateFormToken());
});

router.get('/packages', (_req, res) => {
  const db = loadDb();
  const currency = db.settings.currency_symbol || '₹';
  const items = [...db.packages]
    .sort((a, b) => (a.sort_order ?? 99) - (b.sort_order ?? 99))
    .map((p) => ({
      ...p,
      currency,
    }));
  res.json({ items, total: items.length });
});

router.get('/gallery', (req, res) => {
  const db = loadDb();
  const category = String(req.query.category || '').trim().toLowerCase();
  const featured = String(req.query.featured || '').trim().toLowerCase();
  const page = Math.max(1, Number(req.query.page || 1));
  const perPage = Math.min(100, Math.max(1, Number(req.query.per_page || 48)));

  let list = [...db.gallery].sort((a, b) => (a.sort_order ?? 99) - (b.sort_order ?? 99));
  if (category && category !== 'all') {
    list = list.filter((g) => String(g.category).toLowerCase() === category);
  }
  if (featured === '1' || featured === 'true') {
    list = list.filter((g) => Boolean(g.featured));
  }

  const total = list.length;
  const start = (page - 1) * perPage;
  const items = list.slice(start, start + perPage);

  res.json({ items, total, pages: Math.max(1, Math.ceil(total / perPage)) });
});

router.get('/reviews', (_req, res) => {
  const db = loadDb();
  res.json({ items: db.reviews, total: db.reviews.length });
});

router.get('/posts', (req, res) => {
  const db = loadDb();
  const category = String(req.query.category || '').trim().toLowerCase();
  const page = Math.max(1, Number(req.query.page || 1));
  const perPage = Math.min(50, Math.max(1, Number(req.query.per_page || 12)));

  let list = [...db.posts];
  if (category && category !== 'all') {
    list = list.filter((p) => String(p.category || '').toLowerCase() === category);
  }

  const total = list.length;
  const start = (page - 1) * perPage;
  const items = list.slice(start, start + perPage);
  res.json({ items, total });
});

router.get('/posts/:slug', (req, res) => {
  const db = loadDb();
  const slug = String(req.params.slug || '').trim().toLowerCase();
  const post = db.posts.find((p) => String(p.slug).toLowerCase() === slug);
  if (!post) {
    return res.status(404).json({ error: 'Article not found.', code: 'NOT_FOUND' });
  }
  return res.json(post);
});

router.post('/inquiries', publicSubmitLimiter, async (req, res) => {
  const body = req.body || {};

  // 1. Honeypot check
  if (isHoneypotTripped(body.website)) {
    return res.status(400).json({ error: 'Submission rejected.', code: 'SPAM_DETECTED' });
  }

  // 2. HMAC form timing token check (if provided)
  if (!verifyFormToken(body.form_token, body.form_ts)) {
    return res.status(403).json({
      error: 'Security verification failed. Please reload the page and try again.',
      code: 'INVALID_TOKEN',
    });
  }

  // 3. Sanitize
  const name = sanitizeText(body.name, 120);
  const phone = sanitizeText(body.phone, 24);
  const email = sanitizeEmail(body.email);
  const service = sanitizeText(body.service, 100);
  const packageName = sanitizeText(body.package_name, 100);
  const eventDate = sanitizeText(body.event_date, 20);
  const eventLocation = sanitizeText(body.event_location, 200);
  const guestsRaw = Number(body.guests || 0);
  const guests = Number.isFinite(guestsRaw) && guestsRaw > 0 ? Math.min(10000, Math.round(guestsRaw)) : 0;
  const budget = sanitizeText(body.budget, 100);
  const requirements = sanitizeText(body.requirements, 2000);

  // 4. Validate
  const errors = {};
  if (name.length < 2) errors.name = 'Please enter your full name (at least 2 characters).';
  if (!isValidPhone(phone)) errors.phone = 'Enter a valid mobile number.';
  if (!isValidEmail(email)) errors.email = 'Please enter a valid email address.';
  if (!service) errors.service = 'Please select a photography service.';

  const todayIso = new Date().toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) {
    errors.eventDate = 'Please enter a valid event date (YYYY-MM-DD).';
  } else if (eventDate < todayIso) {
    errors.eventDate = 'Event date cannot be in the past.';
  }

  if (eventLocation.length < 2) errors.location = 'Please provide the event location.';
  if (!budget) errors.budget = 'Please choose an approximate budget range.';

  if (Object.keys(errors).length > 0) {
    return res.status(422).json({
      error: 'Please review the highlighted fields and try again.',
      code: 'VALIDATION_FAILED',
      data: { errors },
    });
  }

  // 5. Save inquiry atomically
  const db = loadDb();
  const inquiry = {
    id: generateId('inq'),
    reference_id: generateReferenceId(),
    status: 'new',
    name,
    phone,
    email,
    service,
    package_name: packageName,
    event_date: eventDate,
    event_location: eventLocation,
    guests,
    budget,
    requirements,
    admin_notes: '',
    email_sent: false,
    email_error: '',
    client_ip_hash: hashIp(req.ip || '0.0.0.0'),
    created_at: new Date().toISOString(),
  };

  db.inquiries.unshift(inquiry);
  saveDb(db);

  // 6. Attempt email notification via Nodemailer SMTP
  const mailResult = await sendOwnerInquiryEmail(inquiry, db.settings);
  inquiry.email_sent = mailResult.sent;
  inquiry.email_error = mailResult.sent ? '' : mailResult.reason || '';
  saveDb(db);

  // Optional customer confirmation email (non-blocking for save success)
  sendCustomerConfirmationEmail(inquiry, db.settings).catch(() => {});

  return res.status(201).json({
    success: true,
    inquiry_id: inquiry.id,
    reference_id: inquiry.reference_id,
    email_sent: inquiry.email_sent,
    saved_at: inquiry.created_at,
    message: inquiry.email_sent
      ? 'Your booking inquiry has been saved and emailed to our studio. Ajay will respond within 24 hours.'
      : 'Your booking inquiry has been saved in the studio database. Note: automatic email notification is not configured yet (set SMTP_* variables in backend/.env).',
  });
});

router.post('/contact', publicSubmitLimiter, async (req, res) => {
  const body = req.body || {};
  if (isHoneypotTripped(body.website)) {
    return res.status(400).json({ error: 'Submission rejected.', code: 'SPAM_DETECTED' });
  }

  const name = sanitizeText(body.name, 120);
  const email = sanitizeEmail(body.email);
  const phone = sanitizeText(body.phone, 24);
  const subject = sanitizeText(body.subject || 'General Inquiry', 120);
  const message = sanitizeText(body.message, 2000);

  if (name.length < 2 || !isValidEmail(email) || message.length < 10) {
    return res.status(422).json({
      error: 'Please enter your name, a valid email, and a message (10+ characters).',
      code: 'VALIDATION_FAILED',
    });
  }

  const db = loadDb();
  const contact = {
    id: generateId('msg'),
    name,
    email,
    phone,
    subject,
    message,
    email_sent: false,
    created_at: new Date().toISOString(),
  };

  db.contacts.unshift(contact);
  saveDb(db);

  const mailResult = await sendContactEmail(contact, db.settings);
  contact.email_sent = mailResult.sent;
  saveDb(db);

  return res.status(201).json({
    success: true,
    email_sent: contact.email_sent,
    message: contact.email_sent
      ? 'Thank you! Your message has been saved and sent to चित्रस्पर्श.'
      : 'Your message has been saved in the studio dashboard. (Email dispatch is not configured yet — set SMTP_* in backend/.env.)',
  });
});

router.post('/newsletter', publicSubmitLimiter, (req, res) => {
  const body = req.body || {};
  if (isHoneypotTripped(body.website)) {
    return res.status(400).json({ error: 'Submission rejected.', code: 'SPAM_DETECTED' });
  }

  const email = sanitizeEmail(body.email);
  if (!isValidEmail(email)) {
    return res.status(422).json({ error: 'Please enter a valid email address.', code: 'INVALID_EMAIL' });
  }

  const db = loadDb();
  const exists = db.subscribers.some((s) => s.email === email);
  if (exists) {
    return res.json({
      success: true,
      message: 'You are already subscribed to the चित्रस्पर्श journal.',
    });
  }

  db.subscribers.unshift({
    id: generateId('sub'),
    email,
    created_at: new Date().toISOString(),
  });
  saveDb(db);

  return res.status(201).json({
    success: true,
    message: 'Thank you for subscribing to चित्रस्पर्श updates.',
  });
});

export default router;
