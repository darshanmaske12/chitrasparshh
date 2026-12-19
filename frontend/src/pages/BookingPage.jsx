import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  AlertCircle,
  Loader2,
  Phone,
  Mail,
  MessageCircle,
  ShieldCheck,
  Calendar,
  MapPin,
  Clock,
  Sparkles,
  ArrowRight,
  Info,
} from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { usePageMeta } from '../hooks/usePageMeta';
import { useSiteSettings } from '../hooks/useSiteSettings';
import { SERVICE_NAMES } from '../data/services';
import { BUDGET_OPTIONS } from '../data/siteDefaults';
import { getTodayISO, validateBookingForm } from '../utils/validation';
import { buildWhatsAppUrl, formatBookingWhatsAppMessage } from '../utils/whatsapp';
import { fetchFormToken, submitBookingInquiry } from '../services/api';

const INITIAL_VALUES = {
  name: '',
  phone: '',
  email: '',
  service: 'Wedding Photography',
  packageName: '',
  eventDate: '',
  location: '',
  guests: '',
  budget: '',
  requirements: '',
  website: '', // Honeypot
};

export function BookingPage() {
  const { settings, apiConnected } = useSiteSettings();
  const [searchParams] = useSearchParams();

  const [values, setValues] = useState(() => {
    const preService = searchParams.get('service');
    const prePackage = searchParams.get('package');
    return {
      ...INITIAL_VALUES,
      service:
        preService && SERVICE_NAMES.includes(preService) ? preService : INITIAL_VALUES.service,
      packageName: prePackage || '',
    };
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [successData, setSuccessData] = useState(null);
  const [formSecurity, setFormSecurity] = useState({ token: '', ts: Math.floor(Date.now() / 1000) });

  usePageMeta({
    title: 'Book Your Shoot',
    description:
      'Reserve your wedding, pre-wedding, portrait, or event photography date with चित्रस्पर्श. Inquiries are saved in our studio database and emailed directly to Ajay Sakhare.',
    canonicalPath: '/booking',
    image: '/images/wedding-ceremony.jpg',
  });

  useEffect(() => {
    let active = true;
    fetchFormToken().then((res) => {
      if (!active || !res) return;
      setFormSecurity({
        token: res.token || '',
        ts: res.timestamp || Math.floor(Date.now() / 1000),
      });
    });
    return () => {
      active = false;
    };
  }, []);

  function updateField(name, value) {
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    if (serverError) setServerError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError('');

    const validationErrors = validateBookingForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstKey = Object.keys(validationErrors)[0];
      const el = document.getElementById(`booking-${firstKey}`);
      if (el) el.focus();
      return;
    }

    setSubmitting(true);
    try {
      const response = await submitBookingInquiry({
        ...values,
        formToken: formSecurity.token,
        formTs: formSecurity.ts,
      });

      setSuccessData({
        referenceId: response.reference_id || `CS-${response.inquiry_id || ''}`,
        message:
          response.message ||
          'Thank you! Your inquiry has been saved and forwarded to our studio.',
        emailSent: Boolean(response.email_sent),
        snapshot: { ...values },
      });

      // Reset form values while keeping confirmation visible
      setValues({ ...INITIAL_VALUES });
      setErrors({});
    } catch (err) {
      if (err.fieldErrors && typeof err.fieldErrors === 'object') {
        setErrors((prev) => ({ ...prev, ...err.fieldErrors }));
      }
      setServerError(
        err.message ||
          'We could not save your inquiry right now. Please try again or reach out directly on WhatsApp.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  const draftWhatsAppUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    formatBookingWhatsAppMessage(
      successData
        ? { ...successData.snapshot, referenceId: successData.referenceId }
        : values
    )
  );

  return (
    <>
      <PageHero
        eyebrow="Reserve Your Date"
        title="Begin your booking inquiry."
        subtitle="Tell us about your celebration, preferred service, and event location. Submitting this form saves your request securely and sends an email notification straight to our studio."
        image="/images/hero-wedding.jpg"
        breadcrumb="Booking"
      />

      <section className="bg-ivory py-16 lg:py-24">
        <div className="container-luxury grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Main Booking Form or Confirmation */}
          <div className="lg:col-span-8">
            <AnimatePresence mode="wait">
              {successData ? (
                <motion.div
                  key="booking-success"
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  className="rounded-[2rem] border border-gold/40 bg-white p-8 shadow-luxury sm:p-12"
                  role="status"
                  aria-live="polite"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <CheckCircle2 className="h-9 w-9" />
                  </div>

                  <span className="mt-6 inline-block rounded-full bg-ivory-warm px-4 py-1 text-[10px] font-semibold uppercase tracking-[0.26em] text-gold-deep">
                    Inquiry Saved Successfully
                  </span>
                  <h2 className="mt-3 font-serif text-3xl font-medium text-obsidian sm:text-4xl">
                    Thank you, {successData.snapshot.name}.
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-charcoal-muted sm:text-base">
                    {successData.message}
                  </p>

                  <div className="mt-7 grid grid-cols-1 gap-4 rounded-2xl border border-obsidian/10 bg-ivory p-6 sm:grid-cols-2">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-charcoal-soft">
                        Reference ID
                      </p>
                      <p className="mt-1 font-serif text-2xl font-semibold text-gold-deep">
                        {successData.referenceId}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-charcoal-soft">
                        Email Notification
                      </p>
                      <p className="mt-1 text-sm font-medium text-obsidian">
                        {successData.emailSent
                          ? `Dispatched to ${settings.email}`
                          : 'Saved in studio database (SMTP email is not configured yet in backend/.env)'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-charcoal-soft">
                        Selected Service
                      </p>
                      <p className="mt-1 text-sm text-obsidian">
                        {successData.snapshot.service}
                        {successData.snapshot.packageName
                          ? ` — ${successData.snapshot.packageName}`
                          : ''}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-charcoal-soft">
                        Event Date &amp; Location
                      </p>
                      <p className="mt-1 text-sm text-obsidian">
                        {successData.snapshot.eventDate} • {successData.snapshot.location}
                      </p>
                    </div>
                  </div>

                  <div className="mt-8 flex flex-wrap gap-3">
                    <a
                      href={draftWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-gold"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Share Reference on WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setSuccessData(null)}
                      className="btn-outline-dark"
                    >
                      Submit Another Inquiry
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="booking-form"
                  onSubmit={handleSubmit}
                  noValidate
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-[2rem] border border-obsidian/10 bg-white p-6 shadow-editorial sm:p-10"
                >
                  <div className="mb-8 flex flex-wrap items-start justify-between gap-4 border-b border-obsidian/10 pb-6">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-gold-deep">
                        Photography Booking Form
                      </span>
                      <h2 className="mt-1.5 font-serif text-3xl font-medium text-obsidian">
                        Tell us about your event.
                      </h2>
                    </div>
                    <span
                      className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] ${
                        apiConnected
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${
                          apiConnected ? 'bg-emerald-500' : 'bg-amber-500'
                        }`}
                      />
                      {apiConnected ? 'Studio API Connected' : 'API Not Connected Yet'}
                    </span>
                  </div>

                  {!apiConnected && (
                    <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
                      <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                      <p>
                        <strong>Notice:</strong> The backend booking API is currently
                        unreachable. Start the Node.js backend (<code>npm run dev</code> from the project root) to save bookings, or click{' '}
                        <strong>Send Details via WhatsApp</strong> below for immediate chat.
                      </p>
                    </div>
                  )}

                  {serverError && (
                    <div
                      role="alert"
                      className="mb-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900"
                    >
                      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                      <div>
                        <p className="font-semibold">Booking could not be saved</p>
                        <p className="mt-1 text-xs leading-relaxed text-red-800">{serverError}</p>
                        <a
                          href={draftWhatsAppUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-red-900 underline underline-offset-2"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          Send these details directly on WhatsApp instead (not saved in database)
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Honeypot spam protection */}
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="booking-website">Leave this field empty</label>
                    <input
                      id="booking-website"
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      value={values.website}
                      onChange={(e) => updateField('website', e.target.value)}
                    />
                  </div>

                  {values.packageName && (
                    <div className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-gold/35 bg-ivory-warm px-4 py-3 text-sm">
                      <span className="inline-flex items-center gap-2 text-obsidian">
                        <Sparkles className="h-4 w-4 text-gold-deep" />
                        Selected Package: <strong>{values.packageName}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => updateField('packageName', '')}
                        className="text-xs font-semibold text-gold-deep underline underline-offset-2"
                      >
                        Clear
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    {/* Customer Name */}
                    <div>
                      <label
                        htmlFor="booking-name"
                        className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-obsidian"
                      >
                        Customer Name <span className="text-gold-deep">*</span>
                      </label>
                      <input
                        id="booking-name"
                        type="text"
                        required
                        autoComplete="name"
                        value={values.name}
                        onChange={(e) => updateField('name', e.target.value)}
                        placeholder="e.g. Rohan Deshmukh"
                        className={`input-luxury ${errors.name ? 'border-red-400 ring-1 ring-red-200' : ''}`}
                      />
                      {errors.name && (
                        <p className="mt-1.5 text-xs text-red-600">{errors.name}</p>
                      )}
                    </div>

                    {/* Mobile Number */}
                    <div>
                      <label
                        htmlFor="booking-phone"
                        className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-obsidian"
                      >
                        Mobile Number <span className="text-gold-deep">*</span>
                      </label>
                      <input
                        id="booking-phone"
                        type="tel"
                        required
                        autoComplete="tel"
                        value={values.phone}
                        onChange={(e) => updateField('phone', e.target.value)}
                        placeholder="e.g. 9876543210"
                        className={`input-luxury ${errors.phone ? 'border-red-400 ring-1 ring-red-200' : ''}`}
                      />
                      {errors.phone && (
                        <p className="mt-1.5 text-xs text-red-600">{errors.phone}</p>
                      )}
                    </div>

                    {/* Email Address */}
                    <div>
                      <label
                        htmlFor="booking-email"
                        className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-obsidian"
                      >
                        Email Address <span className="text-gold-deep">*</span>
                      </label>
                      <input
                        id="booking-email"
                        type="email"
                        required
                        autoComplete="email"
                        value={values.email}
                        onChange={(e) => updateField('email', e.target.value)}
                        placeholder="you@example.com"
                        className={`input-luxury ${errors.email ? 'border-red-400 ring-1 ring-red-200' : ''}`}
                      />
                      {errors.email && (
                        <p className="mt-1.5 text-xs text-red-600">{errors.email}</p>
                      )}
                    </div>

                    {/* Photography Service */}
                    <div>
                      <label
                        htmlFor="booking-service"
                        className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-obsidian"
                      >
                        Photography Service <span className="text-gold-deep">*</span>
                      </label>
                      <select
                        id="booking-service"
                        required
                        value={values.service}
                        onChange={(e) => updateField('service', e.target.value)}
                        className={`input-luxury ${errors.service ? 'border-red-400 ring-1 ring-red-200' : ''}`}
                      >
                        {SERVICE_NAMES.map((name) => (
                          <option key={name} value={name}>
                            {name}
                          </option>
                        ))}
                      </select>
                      {errors.service && (
                        <p className="mt-1.5 text-xs text-red-600">{errors.service}</p>
                      )}
                    </div>

                    {/* Event Date */}
                    <div>
                      <label
                        htmlFor="booking-eventDate"
                        className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-obsidian"
                      >
                        Event Date <span className="text-gold-deep">*</span>
                      </label>
                      <input
                        id="booking-eventDate"
                        type="date"
                        required
                        min={getTodayISO()}
                        value={values.eventDate}
                        onChange={(e) => updateField('eventDate', e.target.value)}
                        className={`input-luxury ${errors.eventDate ? 'border-red-400 ring-1 ring-red-200' : ''}`}
                      />
                      {errors.eventDate && (
                        <p className="mt-1.5 text-xs text-red-600">{errors.eventDate}</p>
                      )}
                    </div>

                    {/* Event Location */}
                    <div>
                      <label
                        htmlFor="booking-location"
                        className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-obsidian"
                      >
                        Event Location <span className="text-gold-deep">*</span>
                      </label>
                      <input
                        id="booking-location"
                        type="text"
                        required
                        value={values.location}
                        onChange={(e) => updateField('location', e.target.value)}
                        placeholder="City or venue name"
                        className={`input-luxury ${errors.location ? 'border-red-400 ring-1 ring-red-200' : ''}`}
                      />
                      {errors.location && (
                        <p className="mt-1.5 text-xs text-red-600">{errors.location}</p>
                      )}
                    </div>

                    {/* Number of Guests */}
                    <div>
                      <label
                        htmlFor="booking-guests"
                        className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-obsidian"
                      >
                        Number of Guests
                      </label>
                      <input
                        id="booking-guests"
                        type="number"
                        min={1}
                        max={10000}
                        value={values.guests}
                        onChange={(e) => updateField('guests', e.target.value)}
                        placeholder="e.g. 250"
                        className={`input-luxury ${errors.guests ? 'border-red-400 ring-1 ring-red-200' : ''}`}
                      />
                      {errors.guests && (
                        <p className="mt-1.5 text-xs text-red-600">{errors.guests}</p>
                      )}
                    </div>

                    {/* Budget */}
                    <div>
                      <label
                        htmlFor="booking-budget"
                        className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-obsidian"
                      >
                        Estimated Budget <span className="text-gold-deep">*</span>
                      </label>
                      <select
                        id="booking-budget"
                        required
                        value={values.budget}
                        onChange={(e) => updateField('budget', e.target.value)}
                        className={`input-luxury ${errors.budget ? 'border-red-400 ring-1 ring-red-200' : ''}`}
                      >
                        <option value="">Select budget range</option>
                        {BUDGET_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                      {errors.budget && (
                        <p className="mt-1.5 text-xs text-red-600">{errors.budget}</p>
                      )}
                    </div>

                    {/* Additional Requirements */}
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="booking-requirements"
                        className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-obsidian"
                      >
                        Additional Requirements
                      </label>
                      <textarea
                        id="booking-requirements"
                        rows={4}
                        maxLength={2000}
                        value={values.requirements}
                        onChange={(e) => updateField('requirements', e.target.value)}
                        placeholder="Share rituals, multi-day dates, drone/film requests, or inspiration notes..."
                        className={`input-luxury resize-y ${
                          errors.requirements ? 'border-red-400 ring-1 ring-red-200' : ''
                        }`}
                      />
                      <div className="mt-1 flex justify-between text-[11px] text-charcoal-soft">
                        <span>{errors.requirements || 'Optional, up to 2,000 characters'}</span>
                        <span>{values.requirements.length}/2000</span>
                      </div>
                    </div>
                  </div>

                  {/* Submit & WhatsApp actions */}
                  <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-gold flex-1 justify-center disabled:opacity-65"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Saving Inquiry...</span>
                        </>
                      ) : (
                        <>
                          <span>Submit Booking Inquiry</span>
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>

                    <a
                      href={draftWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-outline-dark justify-center"
                    >
                      <MessageCircle className="h-4 w-4 text-emerald-600" />
                      <span>Send via WhatsApp</span>
                    </a>
                  </div>

                  <p className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-charcoal-soft">
                    <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-deep" />
                    <span>
                      Submitting the form stores your inquiry securely in the studio database and notifies{' '}
                      <strong className="text-obsidian">{settings.email}</strong> (once SMTP is configured). Clicking
                      WhatsApp only opens a pre-filled chat window and does{' '}
                      <strong>not</strong> save your inquiry online.
                    </span>
                  </p>
                </motion.form>
              )}
            </AnimatePresence>
          </div>

          {/* Sidebar Info */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-[2rem] border border-gold/25 bg-obsidian p-8 text-white shadow-luxury">
              <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-gold-light">
                Direct Concierge
              </span>
              <h3 className="mt-2 font-serif text-3xl font-medium">
                {settings.ownerName}
              </h3>
              <p className="mt-1 text-xs uppercase tracking-[0.22em] text-white/55">
                Owner • चित्रस्पर्श Studio
              </p>

              <ul className="mt-6 space-y-4 text-sm text-white/80">
                <li className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  <a href={`tel:${settings.phone}`} className="hover:text-gold-light">
                    {settings.phoneDisplay || settings.phone}
                  </a>
                </li>
                <li className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  <a href={`mailto:${settings.email}`} className="break-all hover:text-gold-light">
                    {settings.email}
                  </a>
                </li>
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  <span className="text-white/65">{settings.studioAddress}</span>
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  <span className="text-white/65">{settings.workingHours}</span>
                </li>
              </ul>

              <a
                href={draftWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-transform hover:scale-[1.02]"
              >
                <MessageCircle className="h-4 w-4" />
                Chat on WhatsApp Now
              </a>
              <p className="mt-2.5 text-center text-[10px] text-white/45">
                Opens WhatsApp chat only (does not save to database)
              </p>
            </div>

            <div className="rounded-[2rem] border border-obsidian/10 bg-white p-8 shadow-editorial">
              <h3 className="font-serif text-2xl font-medium text-obsidian">What happens next?</h3>
              <ol className="mt-5 space-y-4 text-sm text-charcoal-muted">
                {[
                  { icon: Calendar, text: 'We verify availability for your event date within 24 hours.' },
                  { icon: Sparkles, text: 'Ajay schedules a quick call to align on style, schedule, and deliverables.' },
                  { icon: ShieldCheck, text: 'Receive a transparent custom proposal with itemized Silver, Gold, or Platinum options.' },
                ].map((step, i) => {
                  const Icon = step.icon;
                  return (
                    <li key={i} className="flex items-start gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ivory-warm text-gold-deep">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="pt-1 leading-relaxed">{step.text}</span>
                    </li>
                  );
                })}
              </ol>
              <Link
                to="/packages"
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold-deep hover:text-obsidian"
              >
                Review Packages <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
