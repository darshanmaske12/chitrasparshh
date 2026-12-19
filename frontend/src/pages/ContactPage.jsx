import { useState } from 'react';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  MessageCircle,
  Instagram,
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  User,
} from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { FaqAccordion } from '../components/FaqAccordion';
import { SectionHeading } from '../components/SectionHeading';
import { usePageMeta } from '../hooks/usePageMeta';
import { useSiteSettings } from '../hooks/useSiteSettings';
import { validateContactForm } from '../utils/validation';
import { submitContactMessage } from '../services/api';
import { buildWhatsAppUrl, formatQuickWhatsAppMessage } from '../utils/whatsapp';
import { FAQ_ITEMS } from '../data/sampleContent';

export function ContactPage() {
  const { settings } = useSiteSettings();
  const [values, setValues] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'General Inquiry',
    message: '',
    website: '',
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: 'idle', message: '' });

  usePageMeta({
    title: 'Contact Us',
    description: `Contact ${settings.ownerName} at चित्रस्पर्श Photography. Call ${settings.phone}, email ${settings.email}, or chat via WhatsApp.`,
    canonicalPath: '/contact',
    image: '/images/about-studio.jpg',
  });

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    formatQuickWhatsAppMessage(values.subject || 'Photography Studio Inquiry')
  );

  function updateField(name, value) {
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    if (status.type === 'error') setStatus({ type: 'idle', message: '' });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validateContactForm(values);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setStatus({ type: 'loading', message: '' });
    try {
      const res = await submitContactMessage(values);
      setStatus({
        type: 'success',
        message:
          (res && res.message) ||
          'Your message has been saved and sent to our studio.',
      });
      setValues({
        name: '',
        email: '',
        phone: '',
        subject: 'General Inquiry',
        message: '',
        website: '',
      });
    } catch (err) {
      setStatus({
        type: 'error',
        message:
          err.message ||
          'Unable to reach the studio server. Your message was NOT saved.',
      });
    }
  }

  return (
    <>
      <PageHero
        eyebrow="Get in Touch"
        title="We would love to hear from you."
        subtitle="Call, email, message on WhatsApp, or write to us directly below. Studio location and contact details are configurable inside Studio Admin."
        image="/images/about-studio.jpg"
        breadcrumb="Contact Us"
      />

      <section className="bg-ivory py-16 lg:py-24">
        <div className="container-luxury grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Contact Cards */}
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-[2rem] border border-gold/25 bg-obsidian p-8 text-white shadow-luxury sm:p-10">
              <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-gold-light">
                Studio Owner
              </span>
              <h2 className="mt-2 font-serif text-3xl font-medium">{settings.ownerName}</h2>
              <p className="mt-1 font-devanagari text-lg text-gold-pale">चित्रस्पर्श • Chitrasparsh</p>

              <div className="editorial-divider my-6" />

              <ul className="space-y-5 text-sm">
                <li className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold">
                    <User className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/50">
                      Owner
                    </p>
                    <p className="mt-0.5 text-white">{settings.ownerName}</p>
                  </div>
                </li>

                <li className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold">
                    <Phone className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/50">
                      Phone
                    </p>
                    <a
                      href={`tel:${settings.phone}`}
                      className="mt-0.5 block text-white transition-colors hover:text-gold-light"
                    >
                      {settings.phone}
                    </a>
                  </div>
                </li>

                <li className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold">
                    <Mail className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/50">
                      Email
                    </p>
                    <a
                      href={`mailto:${settings.email}`}
                      className="mt-0.5 block break-all text-white transition-colors hover:text-gold-light"
                    >
                      {settings.email}
                    </a>
                  </div>
                </li>

                <li className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/50">
                      Studio Location
                    </p>
                    <p className="mt-0.5 text-white/80">{settings.studioAddress}</p>
                  </div>
                </li>

                <li className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold">
                    <Clock className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/50">
                      Hours
                    </p>
                    <p className="mt-0.5 text-white/80">{settings.workingHours}</p>
                  </div>
                </li>
              </ul>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-transform hover:scale-[1.02]"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp
                </a>
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline-gold flex-1 justify-center !px-5 !py-3"
                >
                  <Instagram className="h-4 w-4" />
                  Instagram
                </a>
              </div>
              <p className="mt-2.5 text-center text-[10px] text-white/45">
                WhatsApp opens direct chat and does not save an inquiry in the studio database.
              </p>
            </div>
          </div>

          {/* Message Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="h-full rounded-[2rem] border border-obsidian/10 bg-white p-7 shadow-editorial sm:p-10"
            >
              <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-gold-deep">
                Quick Message
              </span>
              <h2 className="mt-1.5 font-serif text-3xl font-medium text-obsidian">
                Write to {settings.ownerName}.
              </h2>
              <p className="mt-2 text-sm text-charcoal-muted">
                Questions about collaborations, commercial shoots, or destination travel? Send a note below.
              </p>

              {status.type === 'success' && (
                <div
                  role="status"
                  className="mt-6 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <p>{status.message}</p>
                </div>
              )}

              {status.type === 'error' && (
                <div
                  role="alert"
                  className="mt-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900"
                >
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                  <p>{status.message}</p>
                </div>
              )}

              {/* Honeypot */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
                aria-hidden="true"
                value={values.website}
                onChange={(e) => updateField('website', e.target.value)}
              />

              <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-obsidian">
                    Your Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={values.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    placeholder="Full name"
                    className={`input-luxury ${errors.name ? 'border-red-400' : ''}`}
                  />
                  {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
                </div>

                <div>
                  <label htmlFor="contact-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-obsidian">
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={values.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="you@example.com"
                    className={`input-luxury ${errors.email ? 'border-red-400' : ''}`}
                  />
                  {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
                </div>

                <div>
                  <label htmlFor="contact-phone" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-obsidian">
                    Phone Number
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    value={values.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    placeholder="Optional"
                    className={`input-luxury ${errors.phone ? 'border-red-400' : ''}`}
                  />
                  {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
                </div>

                <div>
                  <label htmlFor="contact-subject" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-obsidian">
                    Topic
                  </label>
                  <select
                    id="contact-subject"
                    value={values.subject}
                    onChange={(e) => updateField('subject', e.target.value)}
                    className="input-luxury"
                  >
                    <option value="General Inquiry">General Inquiry</option>
                    <option value="Wedding Availability">Wedding Availability</option>
                    <option value="Commercial / Product Shoot">Commercial / Product Shoot</option>
                    <option value="Collaboration">Collaboration</option>
                    <option value="Feedback / Review">Feedback / Review</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="contact-message" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-obsidian">
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    required
                    value={values.message}
                    onChange={(e) => updateField('message', e.target.value)}
                    placeholder="Share your message or question..."
                    className={`input-luxury resize-y ${errors.message ? 'border-red-400' : ''}`}
                  />
                  {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message}</p>}
                </div>
              </div>

              <button
                type="submit"
                disabled={status.type === 'loading'}
                className="btn-gold mt-7 w-full justify-center sm:w-auto disabled:opacity-65"
              >
                {status.type === 'loading' ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Send Message
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Configurable Google Maps Embed */}
      <section className="bg-ivory-warm/70 py-16">
        <div className="container-luxury">
          <SectionHeading
            eyebrow="Studio Location"
            title="Find us on the map."
            subtitle="The studio Google Maps embed URL is configurable directly in Studio Admin → Settings."
          />
          <div className="mt-10 overflow-hidden rounded-[2rem] border border-gold/25 bg-white shadow-editorial">
            <iframe
              title="चित्रस्पर्श Studio Location Map"
              src={settings.googleMapsEmbedUrl}
              width="100%"
              height="400"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="block w-full border-0"
            />
          </div>
        </div>
      </section>

      <section className="bg-ivory py-20">
        <div className="container-luxury max-w-4xl">
          <SectionHeading eyebrow="FAQ" title="Quick answers before you call." />
          <div className="mt-10">
            <FaqAccordion items={FAQ_ITEMS.slice(0, 4)} />
          </div>
        </div>
      </section>
    </>
  );
}
