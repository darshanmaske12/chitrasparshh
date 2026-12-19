import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarCheck,
  Package,
  Image as ImageIcon,
  Star,
  BookOpen,
  Mail,
  Settings,
  LogOut,
  Download,
  Trash2,
  Plus,
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Upload,
  Lock,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { adminApi } from '../services/api';
import { GALLERY_CATEGORIES } from '../data/siteDefaults';
import { usePageMeta } from '../hooks/usePageMeta';

const STATUS_OPTIONS = ['new', 'contacted', 'quoted', 'booked', 'completed', 'cancelled'];
const STATUS_BADGE = {
  new: 'bg-amber-100 text-amber-800',
  contacted: 'bg-blue-100 text-blue-800',
  quoted: 'bg-purple-100 text-purple-800',
  booked: 'bg-emerald-100 text-emerald-800',
  completed: 'bg-obsidian text-gold-pale',
  cancelled: 'bg-red-100 text-red-800',
};

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'inquiries', label: 'Inquiries', icon: CalendarCheck },
  { id: 'packages', label: 'Packages', icon: Package },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'reviews', label: 'Reviews', icon: Star },
  { id: 'posts', label: 'Blog', icon: BookOpen },
  { id: 'messages', label: 'Messages', icon: Mail },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function AdminDashboardPage() {
  usePageMeta({
    title: 'Studio Admin Dashboard',
    description: 'Private owner management panel for चित्रस्पर्श (Chitrasparsh) Photography.',
    canonicalPath: '/admin',
  });

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [user, setUser] = useState(null);
  const [loginEmail, setLoginEmail] = useState('Ajaysakhare992003@gmail.com');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState('overview');
  const [banner, setBanner] = useState(null); // { type: 'success'|'error', text }
  const [loadingData, setLoadingData] = useState(false);

  const [overview, setOverview] = useState(null);
  const [inquiries, setInquiries] = useState([]);
  const [packages, setPackages] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [posts, setPosts] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [settingsForm, setSettingsForm] = useState(null);
  const [smtpMeta, setSmtpMeta] = useState({ configured: false, host: '', allowedOrigins: [] });

  // Draft forms
  const [editingPkg, setEditingPkg] = useState(null);
  const [galForm, setGalForm] = useState({
    title: '',
    category: 'wedding',
    location: '',
    caption: '',
    imageUrl: '',
    video_url: '',
    featured: false,
    is_video: false,
    file: null,
  });
  const [revForm, setRevForm] = useState({
    name: '',
    event: 'Wedding',
    location: '',
    rating: 5,
    quote: '',
    featured: true,
  });
  const [postForm, setPostForm] = useState({
    title: '',
    category: 'Wedding Planning',
    excerpt: '',
    cover_image: '/images/hero-wedding.jpg',
    content: '',
  });
  const [testingEmail, setTestingEmail] = useState(false);

  const flash = (type, text) => {
    setBanner({ type, text });
    setTimeout(() => setBanner((cur) => (cur?.text === text ? null : cur)), 5500);
  };

  useEffect(() => {
    let active = true;
    adminApi
      .me()
      .then((res) => {
        if (active && res?.authenticated) setUser(res.user);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setCheckingAuth(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const loadTabData = useCallback(async (tab) => {
    setLoadingData(true);
    try {
      if (tab === 'overview') {
        setOverview(await adminApi.getOverview());
      } else if (tab === 'inquiries') {
        const res = await adminApi.getInquiries();
        setInquiries(res.items || []);
      } else if (tab === 'packages') {
        const res = await adminApi.getPackages();
        setPackages(res.items || []);
      } else if (tab === 'gallery') {
        const res = await adminApi.getGallery();
        setGallery(res.items || []);
      } else if (tab === 'reviews') {
        const res = await adminApi.getReviews();
        setReviews(res.items || []);
      } else if (tab === 'posts') {
        const res = await adminApi.getPosts();
        setPosts(res.items || []);
      } else if (tab === 'messages') {
        const [cRes, sRes] = await Promise.all([adminApi.getContacts(), adminApi.getSubscribers()]);
        setContacts(cRes.items || []);
        setSubscribers(sRes.items || []);
      } else if (tab === 'settings') {
        const res = await adminApi.getSettings();
        setSettingsForm(res.settings);
        setSmtpMeta({
          configured: Boolean(res.smtpConfigured),
          host: res.smtpHost || '',
          allowedOrigins: res.allowedOrigins || [],
        });
      }
    } catch (err) {
      if (err.status === 401) {
        setUser(null);
      } else {
        flash('error', err.message || 'Could not load dashboard data.');
      }
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (user) loadTabData(activeTab);
  }, [user, activeTab, loadTabData]);

  async function handleLogin(e) {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await adminApi.login(loginEmail, loginPassword);
      setUser(res.user);
      setLoginPassword('');
    } catch (err) {
      setLoginError(err.message || 'Login failed. Verify backend is running and credentials match backend/.env.');
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    try {
      await adminApi.logout();
    } catch {
      // Ignore
    }
    setUser(null);
    setOverview(null);
  }

  async function handleInquiryUpdate(id, patch) {
    try {
      const res = await adminApi.updateInquiry(id, patch);
      setInquiries((prev) => prev.map((i) => (i.id === id ? res.item : i)));
      flash('success', 'Inquiry updated.');
    } catch (err) {
      flash('error', err.message);
    }
  }

  async function handleInquiryDelete(id) {
    if (!window.confirm('Delete this booking inquiry permanently?')) return;
    try {
      await adminApi.deleteInquiry(id);
      setInquiries((prev) => prev.filter((i) => i.id !== id));
      flash('success', 'Inquiry deleted.');
    } catch (err) {
      flash('error', err.message);
    }
  }

  async function handleSavePackage(e) {
    e.preventDefault();
    try {
      const payload = {
        ...editingPkg,
        price: editingPkg.price === '' ? null : Number(editingPkg.price),
        original_price: editingPkg.original_price === '' ? null : Number(editingPkg.original_price),
        features: String(editingPkg.featuresText || '')
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean),
      };
      if (editingPkg.id) {
        const res = await adminApi.updatePackage(editingPkg.id, payload);
        setPackages((prev) => prev.map((p) => (p.id === editingPkg.id ? res.item : p)));
        flash('success', `Updated ${res.item.title}. Live on website now.`);
      } else {
        const res = await adminApi.createPackage(payload);
        setPackages((prev) => [...prev, res.item]);
        flash('success', `Created ${res.item.title}.`);
      }
      setEditingPkg(null);
    } catch (err) {
      flash('error', err.message);
    }
  }

  async function handleDeletePackage(id) {
    if (!window.confirm('Delete this photography package?')) return;
    try {
      await adminApi.deletePackage(id);
      setPackages((prev) => prev.filter((p) => p.id !== id));
      flash('success', 'Package deleted.');
    } catch (err) {
      flash('error', err.message);
    }
  }

  async function handleGalleryUpload(e) {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append('title', galForm.title);
      fd.append('category', galForm.category);
      fd.append('location', galForm.location);
      fd.append('caption', galForm.caption);
      fd.append('video_url', galForm.video_url);
      fd.append('featured', galForm.featured ? '1' : '0');
      fd.append('is_video', galForm.is_video ? '1' : '0');
      if (galForm.file) {
        fd.append('imageFile', galForm.file);
      } else {
        fd.append('imageUrl', galForm.imageUrl);
      }
      const res = await adminApi.uploadGalleryItem(fd);
      setGallery((prev) => [res.item, ...prev]);
      setGalForm({
        title: '',
        category: 'wedding',
        location: '',
        caption: '',
        imageUrl: '',
        video_url: '',
        featured: false,
        is_video: false,
        file: null,
      });
      flash('success', 'Gallery item published.');
    } catch (err) {
      flash('error', err.message);
    }
  }

  async function handleDeleteGallery(id) {
    if (!window.confirm('Delete this gallery item?')) return;
    try {
      await adminApi.deleteGalleryItem(id);
      setGallery((prev) => prev.filter((g) => g.id !== id));
      flash('success', 'Gallery item removed.');
    } catch (err) {
      flash('error', err.message);
    }
  }

  async function handleCreateReview(e) {
    e.preventDefault();
    try {
      const res = await adminApi.createReview(revForm);
      setReviews((prev) => [res.item, ...prev]);
      setRevForm({ name: '', event: 'Wedding', location: '', rating: 5, quote: '', featured: true });
      flash('success', 'Customer review added.');
    } catch (err) {
      flash('error', err.message);
    }
  }

  async function handleCreatePost(e) {
    e.preventDefault();
    try {
      const res = await adminApi.createPost(postForm);
      setPosts((prev) => [res.item, ...prev]);
      setPostForm({
        title: '',
        category: 'Wedding Planning',
        excerpt: '',
        cover_image: '/images/hero-wedding.jpg',
        content: '',
      });
      flash('success', 'Blog post published.');
    } catch (err) {
      flash('error', err.message);
    }
  }

  async function handleSaveSettings(e) {
    e.preventDefault();
    try {
      const res = await adminApi.saveSettings(settingsForm);
      setSettingsForm(res.settings);
      flash('success', 'Studio settings saved and updated live.');
    } catch (err) {
      flash('error', err.message);
    }
  }

  async function handleSendTestEmail() {
    setTestingEmail(true);
    try {
      const res = await adminApi.sendTestEmail();
      flash('success', res.message || 'Test email sent.');
    } catch (err) {
      flash('error', err.message || 'Test email failed.');
    } finally {
      setTestingEmail(false);
    }
  }

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-obsidian text-white">
        <Loader2 className="h-7 w-7 animate-spin text-gold" />
      </div>
    );
  }

  // ---- Login View ----
  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-obsidian px-5 py-12 text-white">
        <div className="w-full max-w-md rounded-[2rem] border border-gold/30 bg-obsidian-300/90 p-8 shadow-glass-dark sm:p-10">
          <div className="flex flex-col items-center text-center">
            <BrandLogo variant="light" size="md" showTagline={true} />
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-light">
              <Lock className="h-3 w-3" />
              Studio Admin Login
            </div>
            <p className="mt-3 text-xs leading-relaxed text-white/60">
              Sign in with the credentials configured in <code className="text-gold-pale">backend/.env</code> to manage bookings, packages, gallery uploads, and settings.
            </p>
          </div>

          {loginError && (
            <div role="alert" className="mt-5 flex items-start gap-2 rounded-xl border border-red-400/40 bg-red-500/15 p-3 text-xs text-red-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em] text-white/75">
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="input-luxury-dark"
              />
            </div>
            <div>
              <label htmlFor="admin-password" className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em] text-white/75">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter ADMIN_PASSWORD"
                className="input-luxury-dark"
              />
            </div>
            <button type="submit" disabled={loggingIn} className="btn-gold w-full justify-center">
              {loggingIn ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Sign In to Dashboard'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link to="/" className="text-xs text-white/55 transition-colors hover:text-gold-light">
              ← Return to Public Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ---- Authenticated Dashboard ----
  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-gold/25 bg-obsidian text-white">
        <div className="container-luxury flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link to="/admin" className="shrink-0">
              <BrandLogo variant="light" size="sm" showTagline={false} />
            </Link>
            <span className="hidden rounded-full border border-gold/35 bg-gold/15 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-light sm:inline-block">
              Owner Admin
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 text-xs text-white/75 hover:text-gold-light sm:inline-flex"
            >
              View Site <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 text-xs font-medium text-white/85 transition-colors hover:border-gold hover:text-gold-light"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="container-luxury py-8">
        {/* Tab Navigation */}
        <nav className="mb-7 flex flex-wrap gap-2" aria-label="Admin sections">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-all ${
                  active
                    ? 'bg-obsidian text-gold-light shadow-editorial'
                    : 'border border-obsidian/10 bg-white text-charcoal-muted hover:border-gold hover:text-obsidian'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </nav>

        {banner && (
          <div
            role="status"
            className={`mb-6 flex items-center gap-2 rounded-2xl border px-4 py-3 text-sm ${
              banner.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-red-200 bg-red-50 text-red-900'
            }`}
          >
            {banner.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
            )}
            <span>{banner.text}</span>
          </div>
        )}

        {loadingData ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-7 w-7 animate-spin text-gold-deep" />
          </div>
        ) : (
          <>
            {/* OVERVIEW */}
            {activeTab === 'overview' && overview && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                  {[
                    ['Total Inquiries', overview.counts.inquiries],
                    ['New Requests', overview.counts.newInquiries],
                    ['Booked Shoots', overview.counts.bookedInquiries],
                    ['Packages', overview.counts.packages],
                    ['Gallery Items', overview.counts.gallery],
                    ['Subscribers', overview.counts.subscribers],
                  ].map(([label, val]) => (
                    <div key={label} className="rounded-2xl border border-obsidian/10 border-t-4 border-t-gold bg-white p-5 shadow-editorial">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-charcoal-soft">
                        {label}
                      </p>
                      <p className="mt-2 font-serif text-4xl font-semibold text-obsidian">{val}</p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-obsidian/10 bg-white p-6 shadow-editorial">
                  <div>
                    <h2 className="font-serif text-2xl font-medium text-obsidian">Email Delivery Status (Nodemailer SMTP)</h2>
                    <p className="mt-1 text-sm text-charcoal-muted">
                      Recipient: <strong>{overview.notificationEmail}</strong> •{' '}
                      {overview.smtpConfigured ? (
                        <span className="font-semibold text-emerald-700">SMTP Configured</span>
                      ) : (
                        <span className="font-semibold text-amber-700">
                          Not configured yet (set SMTP_HOST, SMTP_USER, SMTP_PASS in backend/.env)
                        </span>
                      )}
                    </p>
                  </div>
                  <a href={adminApi.exportInquiriesUrl()} className="btn-gold">
                    <Download className="h-4 w-4" />
                    Export Inquiries CSV
                  </a>
                </div>

                <div className="rounded-2xl border border-obsidian/10 bg-white p-6 shadow-editorial">
                  <h2 className="mb-4 font-serif text-2xl font-medium text-obsidian">Recent Booking Inquiries</h2>
                  {overview.recentInquiries.length === 0 ? (
                    <p className="text-sm text-charcoal-muted">
                      No inquiries yet. Submit a test booking on <Link to="/booking" className="font-semibold text-gold-deep underline">/booking</Link>.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[640px] text-left text-sm">
                        <thead className="border-b border-obsidian/10 text-[11px] uppercase tracking-wider text-charcoal-soft">
                          <tr>
                            <th className="py-3 pr-4">Ref</th>
                            <th className="py-3 pr-4">Customer</th>
                            <th className="py-3 pr-4">Service</th>
                            <th className="py-3 pr-4">Event Date</th>
                            <th className="py-3 pr-4">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-obsidian/8">
                          {overview.recentInquiries.map((inq) => (
                            <tr key={inq.id}>
                              <td className="py-3 pr-4 font-semibold">{inq.reference_id}</td>
                              <td className="py-3 pr-4">{inq.name}</td>
                              <td className="py-3 pr-4">{inq.service}</td>
                              <td className="py-3 pr-4">{inq.event_date}</td>
                              <td className="py-3 pr-4">
                                <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${STATUS_BADGE[inq.status] || 'bg-ivory-warm'}`}>
                                  {inq.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* INQUIRIES */}
            {activeTab === 'inquiries' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-serif text-3xl font-medium text-obsidian">Photography Inquiries ({inquiries.length})</h2>
                  <a href={adminApi.exportInquiriesUrl()} className="btn-gold">
                    <Download className="h-4 w-4" />
                    Export CSV
                  </a>
                </div>
                {inquiries.length === 0 ? (
                  <div className="rounded-2xl border border-obsidian/10 bg-white p-10 text-center text-sm text-charcoal-muted">
                    No booking inquiries recorded yet.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {inquiries.map((inq) => (
                      <div key={inq.id} className="rounded-2xl border border-obsidian/10 bg-white p-6 shadow-editorial">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span className="font-serif text-2xl font-medium text-obsidian">{inq.name}</span>
                              <span className="rounded-full bg-ivory-warm px-3 py-0.5 text-[11px] font-semibold text-gold-deep">
                                {inq.reference_id}
                              </span>
                              <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${STATUS_BADGE[inq.status] || 'bg-ivory-warm'}`}>
                                {inq.status}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-charcoal-soft">
                              {inq.service}{inq.package_name ? ` — ${inq.package_name}` : ''} • Event: {inq.event_date} • {inq.event_location}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <select
                              value={inq.status}
                              onChange={(e) => handleInquiryUpdate(inq.id, { status: e.target.value })}
                              aria-label={`Change status for ${inq.name}`}
                              className="rounded-full border border-obsidian/20 bg-ivory px-3 py-1.5 text-xs font-semibold"
                            >
                              {STATUS_OPTIONS.map((st) => (
                                <option key={st} value={st}>
                                  {st.toUpperCase()}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() => handleInquiryDelete(inq.id)}
                              aria-label="Delete inquiry"
                              className="rounded-full border border-red-200 p-2 text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-obsidian/8 pt-4 text-xs text-charcoal-muted sm:grid-cols-3">
                          <div><strong>Phone:</strong> <a href={`tel:${inq.phone}`} className="text-gold-deep underline">{inq.phone}</a></div>
                          <div><strong>Email:</strong> <a href={`mailto:${inq.email}`} className="text-gold-deep underline">{inq.email}</a></div>
                          <div><strong>Budget:</strong> {inq.budget} {inq.guests ? `• ${inq.guests} guests` : ''}</div>
                          <div className="sm:col-span-3"><strong>Requirements:</strong> {inq.requirements || 'None provided'}</div>
                          <div className="sm:col-span-3">
                            <strong>Email Dispatch:</strong> {inq.email_sent ? '✅ Sent via SMTP' : `⚠️ Not sent (${inq.email_error || 'SMTP not configured'})`}
                          </div>
                        </div>

                        <div className="mt-4">
                          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-charcoal-soft">
                            Internal Studio Notes
                          </label>
                          <textarea
                            rows={2}
                            defaultValue={inq.admin_notes || ''}
                            onBlur={(e) => {
                              if (e.target.value !== (inq.admin_notes || '')) {
                                handleInquiryUpdate(inq.id, { admin_notes: e.target.value });
                              }
                            }}
                            placeholder="Add private notes (saves automatically on blur)..."
                            className="input-luxury !py-2 !text-xs"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* PACKAGES */}
            {activeTab === 'packages' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-serif text-3xl font-medium text-obsidian">Packages &amp; Live Pricing</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingPkg({
                        id: null,
                        title: '',
                        subtitle: '',
                        badge: '',
                        is_popular: false,
                        price: '',
                        original_price: '',
                        price_prefix: 'Starting at',
                        price_display: 'Request Custom Quote',
                        billing_note: '',
                        duration: '',
                        ideal_for: '',
                        cta_label: '',
                        sort_order: packages.length + 1,
                        featuresText: '',
                      })
                    }
                    className="btn-gold"
                  >
                    <Plus className="h-4 w-4" />
                    Add Package
                  </button>
                </div>

                {editingPkg && (
                  <form onSubmit={handleSavePackage} className="rounded-2xl border border-gold/40 bg-white p-6 shadow-luxury">
                    <h3 className="font-serif text-2xl font-medium text-obsidian">
                      {editingPkg.id ? `Edit ${editingPkg.title}` : 'New Photography Package'}
                    </h3>
                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      <input
                        required
                        placeholder="Package Title *"
                        value={editingPkg.title}
                        onChange={(e) => setEditingPkg({ ...editingPkg, title: e.target.value })}
                        className="input-luxury"
                      />
                      <input
                        placeholder="Badge (e.g. Most Popular)"
                        value={editingPkg.badge}
                        onChange={(e) => setEditingPkg({ ...editingPkg, badge: e.target.value })}
                        className="input-luxury"
                      />
                      <input
                        type="number"
                        placeholder="Price (leave blank for quote)"
                        value={editingPkg.price ?? ''}
                        onChange={(e) => setEditingPkg({ ...editingPkg, price: e.target.value })}
                        className="input-luxury"
                      />
                      <input
                        type="number"
                        placeholder="Compare / Original Price"
                        value={editingPkg.original_price ?? ''}
                        onChange={(e) => setEditingPkg({ ...editingPkg, original_price: e.target.value })}
                        className="input-luxury"
                      />
                      <input
                        placeholder="Price Prefix (e.g. Starting at)"
                        value={editingPkg.price_prefix}
                        onChange={(e) => setEditingPkg({ ...editingPkg, price_prefix: e.target.value })}
                        className="input-luxury"
                      />
                      <input
                        placeholder="Fallback Text if Price Blank"
                        value={editingPkg.price_display}
                        onChange={(e) => setEditingPkg({ ...editingPkg, price_display: e.target.value })}
                        className="input-luxury"
                      />
                      <input
                        placeholder="Subtitle"
                        value={editingPkg.subtitle}
                        onChange={(e) => setEditingPkg({ ...editingPkg, subtitle: e.target.value })}
                        className="input-luxury sm:col-span-2"
                      />
                      <input
                        placeholder="Duration (e.g. 2 Days Coverage)"
                        value={editingPkg.duration}
                        onChange={(e) => setEditingPkg({ ...editingPkg, duration: e.target.value })}
                        className="input-luxury"
                      />
                      <textarea
                        rows={5}
                        placeholder="Features (one per line)"
                        value={editingPkg.featuresText}
                        onChange={(e) => setEditingPkg({ ...editingPkg, featuresText: e.target.value })}
                        className="input-luxury sm:col-span-2 lg:col-span-3"
                      />
                      <label className="inline-flex items-center gap-2 text-sm text-obsidian">
                        <input
                          type="checkbox"
                          checked={Boolean(editingPkg.is_popular)}
                          onChange={(e) => setEditingPkg({ ...editingPkg, is_popular: e.target.checked })}
                        />
                        Highlight as Most Popular
                      </label>
                    </div>
                    <div className="mt-5 flex gap-3">
                      <button type="submit" className="btn-gold">Save Package</button>
                      <button type="button" onClick={() => setEditingPkg(null)} className="btn-outline-dark">Cancel</button>
                    </div>
                  </form>
                )}

                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                  {packages.map((pkg) => (
                    <div key={pkg.id} className="rounded-2xl border border-obsidian/10 bg-white p-6 shadow-editorial">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-semibold uppercase tracking-widest text-gold-deep">
                            {pkg.badge || 'Package'} {pkg.is_popular ? '★' : ''}
                          </span>
                          <h3 className="font-serif text-2xl font-medium text-obsidian">{pkg.title}</h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeletePackage(pkg.id)}
                          aria-label="Delete package"
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="mt-3 font-serif text-2xl font-semibold text-obsidian">
                        {pkg.price ? `₹${Number(pkg.price).toLocaleString('en-IN')}` : pkg.price_display || 'Custom Quote'}
                      </p>
                      <p className="mt-1 text-xs text-charcoal-soft">{(pkg.features || []).length} features listed</p>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingPkg({
                            ...pkg,
                            price: pkg.price ?? '',
                            original_price: pkg.original_price ?? '',
                            featuresText: (pkg.features || []).join('\n'),
                          })
                        }
                        className="btn-outline-dark mt-5 w-full justify-center !py-2.5"
                      >
                        Edit Price &amp; Features
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* GALLERY */}
            {activeTab === 'gallery' && (
              <div className="space-y-6">
                <form onSubmit={handleGalleryUpload} className="rounded-2xl border border-gold/35 bg-white p-6 shadow-editorial">
                  <h2 className="flex items-center gap-2 font-serif text-2xl font-medium text-obsidian">
                    <Upload className="h-5 w-5 text-gold-deep" />
                    Add Gallery Photo or Video
                  </h2>
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <input
                      required
                      placeholder="Photo Title *"
                      value={galForm.title}
                      onChange={(e) => setGalForm({ ...galForm, title: e.target.value })}
                      className="input-luxury"
                    />
                    <select
                      value={galForm.category}
                      onChange={(e) => setGalForm({ ...galForm, category: e.target.value })}
                      className="input-luxury"
                    >
                      {GALLERY_CATEGORIES.filter((c) => c.slug !== 'all').map((c) => (
                        <option key={c.slug} value={c.slug}>{c.label}</option>
                      ))}
                    </select>
                    <input
                      placeholder="Location (optional)"
                      value={galForm.location}
                      onChange={(e) => setGalForm({ ...galForm, location: e.target.value })}
                      className="input-luxury"
                    />
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => setGalForm({ ...galForm, file: e.target.files?.[0] || null })}
                      className="input-luxury !py-2.5 text-xs"
                    />
                    <input
                      placeholder="OR Image URL (/images/... or https://...)"
                      value={galForm.imageUrl}
                      onChange={(e) => setGalForm({ ...galForm, imageUrl: e.target.value })}
                      className="input-luxury"
                    />
                    <input
                      placeholder="YouTube/Vimeo URL (optional)"
                      value={galForm.video_url}
                      onChange={(e) => setGalForm({ ...galForm, video_url: e.target.value })}
                      className="input-luxury"
                    />
                    <input
                      placeholder="Short Caption"
                      value={galForm.caption}
                      onChange={(e) => setGalForm({ ...galForm, caption: e.target.value })}
                      className="input-luxury sm:col-span-2"
                    />
                    <div className="flex items-center gap-5 text-xs font-medium text-obsidian">
                      <label className="inline-flex items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={galForm.featured}
                          onChange={(e) => setGalForm({ ...galForm, featured: e.target.checked })}
                        />
                        Featured
                      </label>
                      <label className="inline-flex items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={galForm.is_video}
                          onChange={(e) => setGalForm({ ...galForm, is_video: e.target.checked })}
                        />
                        Video Item
                      </label>
                    </div>
                  </div>
                  <button type="submit" className="btn-gold mt-5">
                    Publish to Gallery
                  </button>
                </form>

                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                  {gallery.map((g) => (
                    <div key={g.id} className="overflow-hidden rounded-2xl border border-obsidian/10 bg-white shadow-editorial">
                      <img src={g.image} alt={g.title} className="aspect-[4/3] w-full object-cover" />
                      <div className="flex items-start justify-between gap-2 p-3">
                        <div className="min-w-0">
                          <p className="truncate font-serif text-base font-medium text-obsidian">{g.title}</p>
                          <p className="text-[10px] uppercase tracking-wider text-gold-deep">{g.category_label}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteGallery(g.id)}
                          aria-label={`Delete ${g.title}`}
                          className="shrink-0 text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* REVIEWS */}
            {activeTab === 'reviews' && (
              <div className="space-y-6">
                <form onSubmit={handleCreateReview} className="rounded-2xl border border-gold/35 bg-white p-6 shadow-editorial">
                  <h2 className="font-serif text-2xl font-medium text-obsidian">Add Customer Review</h2>
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-4">
                    <input
                      required
                      placeholder="Client Name *"
                      value={revForm.name}
                      onChange={(e) => setRevForm({ ...revForm, name: e.target.value })}
                      className="input-luxury"
                    />
                    <input
                      placeholder="Event Type"
                      value={revForm.event}
                      onChange={(e) => setRevForm({ ...revForm, event: e.target.value })}
                      className="input-luxury"
                    />
                    <input
                      placeholder="Location"
                      value={revForm.location}
                      onChange={(e) => setRevForm({ ...revForm, location: e.target.value })}
                      className="input-luxury"
                    />
                    <select
                      value={revForm.rating}
                      onChange={(e) => setRevForm({ ...revForm, rating: Number(e.target.value) })}
                      className="input-luxury"
                    >
                      {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Stars</option>)}
                    </select>
                    <textarea
                      required
                      rows={3}
                      placeholder="Testimonial Quote *"
                      value={revForm.quote}
                      onChange={(e) => setRevForm({ ...revForm, quote: e.target.value })}
                      className="input-luxury sm:col-span-4"
                    />
                  </div>
                  <button type="submit" className="btn-gold mt-4">Add Review</button>
                </form>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {reviews.map((r) => (
                    <div key={r.id} className="flex flex-col justify-between rounded-2xl border border-obsidian/10 bg-white p-5 shadow-editorial">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-serif text-xl font-medium text-obsidian">{r.name}</p>
                          <button
                            type="button"
                            onClick={async () => {
                              await adminApi.deleteReview(r.id);
                              setReviews((prev) => prev.filter((x) => x.id !== r.id));
                              flash('success', 'Review deleted.');
                            }}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="text-xs text-gold-deep">{'★'.repeat(r.rating)} • {r.event} {r.location ? `• ${r.location}` : ''}</p>
                        <p className="mt-2 text-sm text-charcoal-muted">“{r.quote}”</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* BLOG POSTS */}
            {activeTab === 'posts' && (
              <div className="space-y-6">
                <form onSubmit={handleCreatePost} className="rounded-2xl border border-gold/35 bg-white p-6 shadow-editorial">
                  <h2 className="font-serif text-2xl font-medium text-obsidian">Publish Blog Article</h2>
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <input
                      required
                      placeholder="Article Title *"
                      value={postForm.title}
                      onChange={(e) => setPostForm({ ...postForm, title: e.target.value })}
                      className="input-luxury sm:col-span-2"
                    />
                    <input
                      placeholder="Category"
                      value={postForm.category}
                      onChange={(e) => setPostForm({ ...postForm, category: e.target.value })}
                      className="input-luxury"
                    />
                    <input
                      placeholder="Cover Image Path (e.g. /images/pre-wedding.jpg)"
                      value={postForm.cover_image}
                      onChange={(e) => setPostForm({ ...postForm, cover_image: e.target.value })}
                      className="input-luxury sm:col-span-3"
                    />
                    <input
                      placeholder="Short Excerpt"
                      value={postForm.excerpt}
                      onChange={(e) => setPostForm({ ...postForm, excerpt: e.target.value })}
                      className="input-luxury sm:col-span-3"
                    />
                    <textarea
                      required
                      rows={5}
                      placeholder="Article content (separate paragraphs with a blank line) *"
                      value={postForm.content}
                      onChange={(e) => setPostForm({ ...postForm, content: e.target.value })}
                      className="input-luxury sm:col-span-3"
                    />
                  </div>
                  <button type="submit" className="btn-gold mt-4">Publish Article</button>
                </form>

                <div className="space-y-3">
                  {posts.map((p) => (
                    <div key={p.id} className="flex items-center justify-between gap-4 rounded-2xl border border-obsidian/10 bg-white p-5 shadow-editorial">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-widest text-gold-deep">{p.category} • {p.date}</p>
                        <p className="font-serif text-xl font-medium text-obsidian">{p.title}</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminApi.deletePost(p.id);
                          setPosts((prev) => prev.filter((x) => x.id !== p.id));
                          flash('success', 'Post deleted.');
                        }}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* MESSAGES & SUBSCRIBERS */}
            {activeTab === 'messages' && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="rounded-2xl border border-obsidian/10 bg-white p-6 shadow-editorial lg:col-span-7">
                  <h2 className="font-serif text-2xl font-medium text-obsidian">Contact Messages ({contacts.length})</h2>
                  {contacts.length === 0 ? (
                    <p className="mt-3 text-sm text-charcoal-muted">No contact messages yet.</p>
                  ) : (
                    <div className="mt-4 space-y-4">
                      {contacts.map((c) => (
                        <div key={c.id} className="rounded-xl border border-obsidian/10 bg-ivory p-4">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-semibold text-obsidian">{c.name} <span className="text-xs font-normal text-gold-deep">({c.subject})</span></p>
                              <p className="text-xs text-charcoal-soft">{c.email} {c.phone ? `• ${c.phone}` : ''}</p>
                            </div>
                            <button
                              type="button"
                              onClick={async () => {
                                await adminApi.deleteContact(c.id);
                                setContacts((prev) => prev.filter((x) => x.id !== c.id));
                              }}
                              className="text-red-500"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          <p className="mt-2 text-sm text-charcoal-muted">{c.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-obsidian/10 bg-white p-6 shadow-editorial lg:col-span-5">
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif text-2xl font-medium text-obsidian">Subscribers ({subscribers.length})</h2>
                    <a href={adminApi.exportSubscribersUrl()} className="text-xs font-semibold text-gold-deep underline">Export CSV</a>
                  </div>
                  {subscribers.length === 0 ? (
                    <p className="mt-3 text-sm text-charcoal-muted">No newsletter subscribers yet.</p>
                  ) : (
                    <ul className="mt-4 divide-y divide-obsidian/8 text-sm">
                      {subscribers.map((s) => (
                        <li key={s.id} className="flex items-center justify-between py-2.5">
                          <span className="truncate">{s.email}</span>
                          <button
                            type="button"
                            onClick={async () => {
                              await adminApi.deleteSubscriber(s.id);
                              setSubscribers((prev) => prev.filter((x) => x.id !== s.id));
                            }}
                            className="text-red-500"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

            {/* SETTINGS */}
            {activeTab === 'settings' && settingsForm && (
              <div className="space-y-6">
                <form onSubmit={handleSaveSettings} className="rounded-2xl border border-obsidian/10 bg-white p-6 shadow-editorial sm:p-8">
                  <h2 className="font-serif text-3xl font-medium text-obsidian">Business &amp; Contact Settings</h2>
                  <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {[
                      ['brand_name', 'Brand Name'],
                      ['tagline', 'Tagline'],
                      ['owner_name', 'Owner Name'],
                      ['phone', 'Phone Number'],
                      ['whatsapp_number', 'WhatsApp Number (digits w/ country code)'],
                      ['email', 'Public Contact Email'],
                      ['notification_email', 'Booking Alert Recipient Email'],
                      ['currency_symbol', 'Currency Symbol'],
                      ['instagram_url', 'Instagram URL'],
                      ['instagram_handle', 'Instagram Handle'],
                      ['facebook_url', 'Facebook URL'],
                      ['youtube_url', 'YouTube URL'],
                    ].map(([key, label]) => (
                      <div key={key}>
                        <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-charcoal-soft">
                          {label}
                        </label>
                        <input
                          value={settingsForm[key] || ''}
                          onChange={(e) => setSettingsForm({ ...settingsForm, [key]: e.target.value })}
                          className="input-luxury"
                        />
                      </div>
                    ))}
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-charcoal-soft">Studio Address</label>
                      <input
                        value={settingsForm.studio_address || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, studio_address: e.target.value })}
                        className="input-luxury"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-charcoal-soft">Google Maps Embed URL</label>
                      <input
                        value={settingsForm.google_maps_embed_url || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, google_maps_embed_url: e.target.value })}
                        className="input-luxury"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="inline-flex items-center gap-2 text-sm text-obsidian">
                        <input
                          type="checkbox"
                          checked={Boolean(settingsForm.send_customer_autoreply)}
                          onChange={(e) => setSettingsForm({ ...settingsForm, send_customer_autoreply: e.target.checked })}
                        />
                        Send automatic confirmation email to customers after booking submission
                      </label>
                    </div>
                  </div>
                  <button type="submit" className="btn-gold mt-6">Save Studio Settings</button>
                </form>

                <div className="rounded-2xl border border-obsidian/10 bg-white p-6 shadow-editorial">
                  <h3 className="font-serif text-2xl font-medium text-obsidian">SMTP Diagnostics</h3>
                  <p className="mt-2 text-sm text-charcoal-muted">
                    SMTP credentials live strictly inside <code>backend/.env</code> (never exposed to React).
                    Status:{' '}
                    {smtpMeta.configured ? (
                      <strong className="text-emerald-700">Configured ({smtpMeta.host})</strong>
                    ) : (
                      <strong className="text-amber-700">Not configured yet</strong>
                    )}
                  </p>
                  <p className="mt-1 text-xs text-charcoal-soft">
                    CORS Allowed Origins: {smtpMeta.allowedOrigins.join(', ')}
                  </p>
                  <button
                    type="button"
                    disabled={testingEmail}
                    onClick={handleSendTestEmail}
                    className="btn-obsidian mt-4"
                  >
                    {testingEmail ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    Send Test Email
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
