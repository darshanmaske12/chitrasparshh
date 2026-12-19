import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Instagram,
  Phone,
  Mail,
  MapPin,
  Clock,
  ArrowUpRight,
  Loader2,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  Facebook,
  Youtube,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useSiteSettings } from '../hooks/useSiteSettings';
import { subscribeNewsletter } from '../services/api';
import { isValidEmail } from '../utils/validation';
import { buildWhatsAppUrl, formatQuickWhatsAppMessage } from '../utils/whatsapp';

export function Footer() {
  const { settings } = useSiteSettings();
  const [email, setEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState({ type: 'idle', message: '' });

  async function handleSubscribe(e) {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setStatus({ type: 'error', message: 'Please enter a valid email address.' });
      return;
    }

    setStatus({ type: 'loading', message: '' });
    try {
      const res = await subscribeNewsletter(email, honeypot);
      setStatus({
        type: 'success',
        message: (res && res.message) || 'Thank you for subscribing to our studio journal.',
      });
      setEmail('');
    } catch (err) {
      setStatus({
        type: 'error',
        message:
          err.message ||
          'Could not reach the studio server. Your email was not subscribed.',
      });
    }
  }

  const whatsappHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    formatQuickWhatsAppMessage('Photography Inquiry')
  );

  return (
    <footer className="relative overflow-hidden bg-obsidian text-white">
      <div className="editorial-divider" aria-hidden="true" />

      {/* Decorative subtle glow */}
      <div
        className="pointer-events-none absolute -top-40 right-1/4 h-80 w-80 rounded-full bg-gold/5 blur-3xl"
        aria-hidden="true"
      />

      <div className="container-luxury relative z-10 py-16 lg:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link to="/" className="inline-block">
              <BrandLogo variant="light" size="md" showTagline={true} />
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/65">
              Luxury wedding, editorial portrait, and cinematic film studio led by{' '}
              <span className="text-white/90">{settings.ownerName}</span>. Crafting timeless
              heirlooms filled with emotion, warmth, and honest artistry.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow चित्रस्पर्श on Instagram"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/75 transition-all hover:border-gold hover:bg-gold/15 hover:text-gold-light"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow चित्रस्पर्श on Facebook"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/75 transition-all hover:border-gold hover:bg-gold/15 hover:text-gold-light"
              >
                <Facebook className="h-4 w-4" />
              </a>
              <a
                href={settings.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Watch चित्रस्पर्श on YouTube"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/75 transition-all hover:border-gold hover:bg-gold/15 hover:text-gold-light"
              >
                <Youtube className="h-4 w-4" />
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat on WhatsApp"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/75 transition-all hover:border-emerald-400 hover:bg-emerald-500/15 hover:text-emerald-300"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.26em] text-gold-light">
              Explore
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-white/65">
              {[
                { label: 'Home', to: '/' },
                { label: 'About Us', to: '/about' },
                { label: 'Services', to: '/services' },
                { label: 'Gallery', to: '/gallery' },
                { label: 'Packages & Pricing', to: '/packages' },
              ].map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="inline-flex items-center gap-1 transition-colors hover:text-gold-light"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* More Links */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.26em] text-gold-light">
              Studio
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-white/65">
              {[
                { label: 'Book a Shoot', to: '/booking' },
                { label: 'Customer Reviews', to: '/reviews' },
                { label: 'Photography Blog', to: '/blog' },
                { label: 'Contact Us', to: '/contact' },
                { label: 'Privacy Policy', to: '/privacy-policy' },
              ].map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="inline-flex items-center gap-1 transition-colors hover:text-gold-light"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Newsletter */}
          <div className="lg:col-span-4">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.26em] text-gold-light">
              Direct Contact
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-white/75">
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                <a
                  href={`tel:${settings.phone}`}
                  className="transition-colors hover:text-gold-light"
                >
                  {settings.ownerName} — {settings.phone}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                <a
                  href={`mailto:${settings.email}`}
                  className="break-all transition-colors hover:text-gold-light"
                >
                  {settings.email}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                <span className="text-white/65">{settings.studioAddress}</span>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                <span className="text-white/65">{settings.workingHours}</span>
              </li>
            </ul>

            <form onSubmit={handleSubscribe} className="mt-7" noValidate>
              <label
                htmlFor="footer-newsletter-email"
                className="block text-[11px] font-semibold uppercase tracking-[0.24em] text-gold-light"
              >
                Studio Journal &amp; Offers
              </label>
              <div className="mt-2.5 flex gap-2">
                {/* Honeypot */}
                <input
                  type="text"
                  name="website"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  className="hidden"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                />
                <input
                  id="footer-newsletter-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status.type !== 'idle') setStatus({ type: 'idle', message: '' });
                  }}
                  placeholder="your@email.com"
                  className="input-luxury-dark !py-2.5 !text-xs"
                  required
                />
                <button
                  type="submit"
                  disabled={status.type === 'loading'}
                  className="btn-gold shrink-0 !px-4 !py-2.5 disabled:opacity-60"
                  aria-label="Subscribe to newsletter"
                >
                  {status.type === 'loading' ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ArrowUpRight className="h-4 w-4" />
                  )}
                </button>
              </div>
              {status.type === 'success' && (
                <p className="mt-2 flex items-center gap-1.5 text-xs text-emerald-300" role="status">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  {status.message}
                </p>
              )}
              {status.type === 'error' && (
                <p className="mt-2 flex items-start gap-1.5 text-xs text-amber-300" role="alert">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  {status.message}
                </p>
              )}
            </form>
          </div>
        </div>

        <div className="editorial-divider my-10 opacity-50" aria-hidden="true" />

        <div className="flex flex-col items-center justify-between gap-4 text-center text-xs text-white/50 sm:flex-row sm:text-left">
          <p>
            © {new Date().getFullYear()} <span className="font-devanagari text-white/80">चित्रस्पर्श</span>{' '}
            (Chitrasparsh) Photography. All rights reserved. Owned by {settings.ownerName}.
          </p>
          <div className="flex items-center gap-5">
            <Link to="/admin" className="transition-colors hover:text-gold-light">
              Studio Admin
            </Link>
            <Link to="/privacy-policy" className="transition-colors hover:text-gold-light">
              Privacy &amp; Cookies
            </Link>
            <Link to="/booking" className="transition-colors hover:text-gold-light">
              Book Now
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
