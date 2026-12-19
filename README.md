# चित्रस्पर्श (Chitrasparsh) — Premium Photography Booking Platform

**Brand:** चित्रस्पर्श (`Chitrasparsh`)  
**Tagline:** `Capture • Feel • Forever`  
**Owner:** Ajay Sakhare  
**Phone / WhatsApp:** `8698793720` (`+91 86987 93720` / `https://wa.me/918698793720`)  
**Email:** `Ajaysakhare992003@gmail.com`

---

## Tech Stack (100% JavaScript / Node.js)

- **Frontend (`frontend/`):** React 18, Vite, React Router, Tailwind CSS, Framer Motion, Lucide Icons
- **Backend (`backend/`):** Node.js, Express, Nodemailer (SMTP), Multer 2.x (safe image uploads), Helmet, CORS allowlist, `express-rate-limit`
- **Database:** Built-in atomic JSON file store (`backend/data/db.json`, auto-initialized and seeded on first run — no external DB server required)
- **Admin Dashboard:** Built directly into React at `/admin` (protected by `HttpOnly` HMAC-signed cookie sessions + `scrypt` password verification)

---

## Project Structure

```
Chitr/
├── package.json                  # Unified scripts (npm run dev starts frontend + backend)
├── scripts/dev.mjs               # Starts both Vite (:5173) and Express (:5000) together
├── backend/
│   ├── .env.example              # Server, CORS, Admin credentials & SMTP settings
│   ├── data/db.json              # Auto-created database file (gitignored)
│   ├── uploads/                  # Uploaded gallery photos served at /uploads/*
│   └── src/
│       ├── config.js
│       ├── db.js                 # Atomic JSON store + initial seed data
│       ├── security.js           # scrypt auth, HMAC tokens, CSV neutralization, magic-byte image checks
│       ├── mailer.js             # Branded HTML email templates via Nodemailer
│       ├── middleware.js         # Auth guard & rate limiters
│       ├── routes/public.js      # Public REST API (/api/*)
│       ├── routes/admin.js       # Protected Admin REST API (/api/admin/*)
│       └── server.js             # Express entry point
└── frontend/
    ├── .env.example
    ├── vite.config.js            # Dev proxy for /api and /uploads -> http://localhost:5000
    ├── public/                   # Favicon, logo SVGs, OG image & bundled photography
    └── src/
        ├── components/           # Navbar, Footer, BrandLogo, Lightbox, Carousel, FAQ, Skeletons
        ├── data/                 # 12 services, defaults & preview fallback
        ├── hooks/                # useSiteSettings, useCollection, usePageMeta, useScrollProgress
        ├── layouts/              # MainLayout
        ├── pages/                # Home, About, Services, Gallery, Packages, Booking, Reviews, Blog, Contact, Privacy, 404, AdminDashboard
        └── services/api.js       # REST client for public + admin endpoints
```

---

## Quick Start (Windows & VS Code)

1. Open the `Chitr` folder in **VS Code**.
2. Install dependencies for both backend and frontend (first time only):
   ```powershell
   npm run install:all
   ```
3. Configure `backend/.env` (a local `.env` has been generated for development; copy from `.env.example` on a new machine):
   - Set `ADMIN_EMAIL` and a strong `ADMIN_PASSWORD`.
   - Set a random `SESSION_SECRET` (32+ characters).
   - Optionally configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `SMTP_FROM` to enable automatic email notifications.
4. Start **both** backend and frontend with one command:
   ```powershell
   npm run dev
   ```
5. Open in your browser:
   - **Website:** `http://localhost:5173`
   - **Studio Admin Dashboard:** `http://localhost:5173/admin`
   - **API Health Check:** `http://localhost:5000/api/health`

---

## Email Notifications (Gmail / Any SMTP Provider)

All SMTP credentials live **exclusively** inside `backend/.env` — never in React code or `frontend/.env`.

Example for Gmail (using a Google App Password, not your regular login password):
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=Ajaysakhare992003@gmail.com
SMTP_PASS=your-16-char-app-password
SMTP_FROM="चित्रस्पर्श Studio <Ajaysakhare992003@gmail.com>"
NOTIFICATION_EMAIL=Ajaysakhare992003@gmail.com
```
Restart the backend, log in to `http://localhost:5173/admin`, open **Settings**, and click **Send Test Email** to verify live delivery.

---

## REST API Endpoints

### Public (`/api`)
| Method | Endpoint | Purpose |
| ------ | -------- | ------- |
| `GET`  | `/api/health` | Server health check |
| `GET`  | `/api/settings` | Public brand, contact, social, Maps URL & pricing note |
| `GET`  | `/api/token` | Stateless HMAC form token & timestamp |
| `GET`  | `/api/packages` | Silver/Gold/Platinum packages (live editable prices) |
| `GET`  | `/api/gallery?category=&page=&per_page=` | Filterable gallery photos & videos |
| `GET`  | `/api/reviews` | Customer testimonials |
| `GET`  | `/api/posts` & `/api/posts/:slug` | Photography blog articles |
| `POST` | `/api/inquiries` | Validates, rate-limits, saves inquiry to DB, dispatches SMTP email |
| `POST` | `/api/contact` | Saves quick contact message & emails owner |
| `POST` | `/api/newsletter` | Deduplicated newsletter signup |

### Owner Admin (`/api/admin` — `HttpOnly` cookie session required)
- `POST /api/admin/login`, `POST /api/admin/logout`, `GET /api/admin/me`
- `GET /api/admin/overview`
- `GET /api/admin/inquiries`, `PATCH /api/admin/inquiries/:id`, `DELETE /api/admin/inquiries/:id`
- `GET /api/admin/export/inquiries.csv`, `GET /api/admin/export/subscribers.csv`
- `GET/POST/PUT/DELETE /api/admin/packages`
- `GET/POST/DELETE /api/admin/gallery` (supports direct multipart image uploads up to 8 MB, magic-byte checked)
- `GET/POST/DELETE /api/admin/reviews`, `GET/POST/DELETE /api/admin/posts`
- `GET/DELETE /api/admin/contacts`, `GET/DELETE /api/admin/subscribers`
- `GET/PUT /api/admin/settings`, `POST /api/admin/test-email`

---

## Production Build & Security Checklist
- Run `npm run build` to produce the static frontend inside `frontend/dist/`.
- Run `npm start` inside `backend/` behind HTTPS (Nginx/Render/Railway/VPS).
- Set `NODE_ENV=production`, a strong `ADMIN_PASSWORD`, a unique `SESSION_SECRET`, and exact `ALLOWED_ORIGINS` (no trailing slash).
- Set `VITE_API_URL=https://api.your-domain.com/api` and `VITE_ENABLE_SAMPLE_FALLBACK=false` when building the frontend.
- Keep `backend/.env` out of Git.
