import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Camera,
  Heart,
  Sparkles,
  Award,
  Instagram,
  Phone,
  MessageCircle,
  Clock,
  ShieldCheck,
  Film,
  Maximize2,
} from 'lucide-react';
import { usePageMeta } from '../hooks/usePageMeta';
import { useSiteSettings } from '../hooks/useSiteSettings';
import { useCollection } from '../hooks/useCollection';
import { fetchPackages, fetchGallery, fetchReviews } from '../services/api';
import { PHOTOGRAPHY_SERVICES } from '../data/services';
import {
  SAMPLE_PACKAGES,
  SAMPLE_GALLERY,
  SAMPLE_REVIEWS,
  INSTAGRAM_FEED,
  FAQ_ITEMS,
} from '../data/sampleContent';
import { SectionHeading } from '../components/SectionHeading';
import { ServiceCard } from '../components/ServiceCard';
import { PackageCard } from '../components/PackageCard';
import { TestimonialsCarousel } from '../components/TestimonialsCarousel';
import { FaqAccordion } from '../components/FaqAccordion';
import { Lightbox } from '../components/Lightbox';
import { SampleDataNotice } from '../components/SampleDataNotice';
import { PackageSkeleton, CardSkeleton } from '../components/Skeletons';
import { BrandLogo } from '../components/BrandLogo';
import { buildWhatsAppUrl, formatQuickWhatsAppMessage } from '../utils/whatsapp';

const WHY_CHOOSE_ITEMS = [
  {
    icon: Heart,
    title: 'Emotion-First Storytelling',
    desc: 'We chase authentic laughter, quiet glances, and heirloom family bonds—never stiff, overly posed checklists.',
  },
  {
    icon: Film,
    title: 'Cinema-Grade Lighting & Color',
    desc: 'Signature champagne-gold and true-to-life film grading designed to look effortlessly rich forty years from now.',
  },
  {
    icon: Clock,
    title: 'Timely, Curated Delivery',
    desc: 'Fast sneak-peek highlights within 72 hours for eligible packages, followed by meticulously retouched cloud galleries.',
  },
  {
    icon: ShieldCheck,
    title: 'Redundant Backup & Craft',
    desc: 'Dual-card recording cameras, encrypted multi-drive archival backups, and dedicated personal direction by Ajay Sakhare.',
  },
];

function normalizePackages(items) {
  return items.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    subtitle: p.subtitle || '',
    badge: p.badge || '',
    isPopular: Boolean(p.is_popular ?? p.isPopular),
    price: p.price === '' || p.price === null || p.price === undefined ? null : Number(p.price),
    originalPrice: p.original_price ? Number(p.original_price) : null,
    currency: p.currency || '₹',
    pricePrefix: p.price_prefix ?? p.pricePrefix ?? '',
    priceDisplay: p.price_display ?? p.priceDisplay ?? 'Custom Quote',
    billingNote: p.billing_note ?? p.billingNote ?? '',
    duration: p.duration || '',
    idealFor: p.ideal_for ?? p.idealFor ?? '',
    features: Array.isArray(p.features) ? p.features : [],
    ctaLabel: p.cta_label ?? p.ctaLabel ?? `Book ${p.title}`,
    isSample: Boolean(p.isSample),
  }));
}

function normalizeGallery(items) {
  return items.map((g) => ({
    id: g.id,
    title: g.title,
    category: g.category || 'wedding',
    categoryLabel: g.category_label ?? g.categoryLabel ?? g.category ?? 'Gallery',
    caption: g.caption || '',
    location: g.location || '',
    image: g.image || g.full_image || '',
    fullImage: g.full_image ?? g.fullImage ?? g.image ?? '',
    featured: Boolean(g.featured),
    isVideo: Boolean(g.is_video ?? g.isVideo),
    videoUrl: g.video_url ?? g.videoUrl ?? '',
  }));
}

function normalizeReviews(items) {
  return items.map((r) => ({
    id: r.id,
    name: r.name || r.title,
    event: r.event || 'Celebration',
    location: r.location || '',
    rating: Number(r.rating) || 5,
    quote: r.quote || r.content || '',
    date: r.date || '',
    image: r.image || '',
    featured: Boolean(r.featured),
  }));
}

export function HomePage() {
  const { settings } = useSiteSettings();
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const localBusinessSchema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'PhotographyBusiness',
      name: 'चित्रस्पर्श (Chitrasparsh) Photography',
      slogan: settings.tagline,
      telephone: `+91${settings.phone}`,
      email: settings.email,
      founder: { '@type': 'Person', name: settings.ownerName },
      url: settings.siteUrl,
      image: `${settings.siteUrl}/images/hero-wedding.jpg`,
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Pune',
        addressRegion: 'Maharashtra',
        addressCountry: 'IN',
      },
      sameAs: [settings.instagramUrl],
    }),
    [settings]
  );

  usePageMeta({
    title: 'Capture • Feel • Forever',
    description:
      'चित्रस्पर्श (Chitrasparsh) by Ajay Sakhare — Luxury wedding, pre-wedding, engagement, portrait, fashion, and cinematic film photography studio.',
    canonicalPath: '/',
    schema: localBusinessSchema,
  });

  const pkgState = useCollection(fetchPackages, SAMPLE_PACKAGES, []);
  const galState = useCollection(() => fetchGallery({ perPage: 12 }), SAMPLE_GALLERY, []);
  const revState = useCollection(fetchReviews, SAMPLE_REVIEWS, []);

  const packages = useMemo(() => normalizePackages(pkgState.items).slice(0, 3), [pkgState.items]);
  const galleryItems = useMemo(
    () => normalizeGallery(galState.items).slice(0, 6),
    [galState.items]
  );
  const reviews = useMemo(() => normalizeReviews(revState.items), [revState.items]);
  const featuredServices = useMemo(
    () => PHOTOGRAPHY_SERVICES.filter((s) => s.featured).slice(0, 6),
    []
  );

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    formatQuickWhatsAppMessage('Wedding / Shoot Booking Inquiry')
  );

  return (
    <>
      {/* 1. CINEMATIC HERO */}
      <section className="relative flex min-h-[100svh] items-center overflow-hidden bg-obsidian text-white">
        <motion.img
          src="/images/hero-wedding.jpg"
          alt="Luxury Indian wedding couple portrait beneath carved palace archway"
          initial={{ scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 h-full w-full object-cover object-[70%_center] sm:object-right"
        />
        {/* Luxury layered vignette ensuring razor-sharp text legibility */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/80 to-obsidian/15 sm:via-obsidian/65"
          aria-hidden="true"
        />
        <div
          className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-obsidian to-transparent"
          aria-hidden="true"
        />
        <div
          className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-obsidian/80 to-transparent"
          aria-hidden="true"
        />

        <div className="container-luxury relative z-10 pb-20 pt-32 sm:py-36">
          <div className="max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="mb-7 inline-flex items-center gap-3 rounded-full border border-gold/35 bg-obsidian/55 px-4 py-2 backdrop-blur-md"
            >
              <Sparkles className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-gold-pale sm:text-[11px]">
                {settings.tagline}
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="font-serif text-[42px] font-medium leading-[1.06] tracking-tight text-white sm:text-6xl lg:text-[68px]"
            >
              Every Moment Deserves to Be{' '}
              <span className="italic gold-text-gradient">Remembered.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.44 }}
              className="mt-6 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg"
            >
              We capture emotions, celebrations and beautiful memories that last forever.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.6 }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <Link to="/booking" className="btn-gold">
                <span>Book Your Shoot</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link to="/gallery" className="btn-outline-gold">
                <span>Explore Our Gallery</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </motion.div>

            {/* Glassmorphic Brand Stamp Strip */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.9, delay: 0.85 }}
              className="mt-14 inline-flex flex-wrap items-center gap-6 rounded-2xl border border-white/10 bg-obsidian/45 px-5 py-4 backdrop-blur-md sm:gap-8 sm:px-7"
            >
              <div className="flex flex-col">
                <span className="font-serif text-2xl font-semibold text-gold-light">12+</span>
                <span className="text-[10px] uppercase tracking-[0.22em] text-white/60">
                  Signature Genres
                </span>
              </div>
              <span className="h-8 w-px bg-white/15" aria-hidden="true" />
              <div className="flex flex-col">
                <span className="font-serif text-2xl font-semibold text-gold-light">4K</span>
                <span className="text-[10px] uppercase tracking-[0.22em] text-white/60">
                  Cinema &amp; Drone
                </span>
              </div>
              <span className="h-8 w-px bg-white/15" aria-hidden="true" />
              <div className="flex flex-col">
                <span className="font-serif text-2xl font-semibold text-gold-light">Bespoke</span>
                <span className="text-[10px] uppercase tracking-[0.22em] text-white/60">
                  By {settings.ownerName}
                </span>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-white/50 sm:flex"
          aria-hidden="true"
        >
          <span>Scroll</span>
          <span className="h-8 w-px bg-gradient-to-b from-gold to-transparent" />
        </motion.div>
      </section>

      {/* 2. FEATURED PHOTOGRAPHY & BRAND STORY */}
      <section className="relative overflow-hidden bg-ivory py-20 lg:py-28">
        <div className="container-luxury grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7 }}
            >
              <BrandLogo variant="dark" size="sm" animated={true} showTagline={true} />
              <h2 className="mt-7 font-serif text-3xl font-medium leading-[1.12] text-obsidian sm:text-4xl lg:text-[46px]">
                Editorial poise meets the warmth of Indian celebration.
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-charcoal-muted sm:text-base">
                Founded by <strong className="font-semibold text-obsidian">{settings.ownerName}</strong>,{' '}
                <span className="font-devanagari font-semibold text-obsidian">चित्रस्पर्श</span>{' '}
                translates literally to <em>“the touch of an image”</em>. Every frame is composed
                with patience, soft sculptural light, and reverence for the relationships that make
                your milestones sacred.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link to="/about" className="btn-obsidian">
                  <span>Our Studio Story</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href={`tel:${settings.phone}`}
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-obsidian transition-colors hover:text-gold-deep"
                >
                  <Phone className="h-4 w-4 text-gold-deep" aria-hidden="true" />
                  {settings.phone}
                </a>
              </div>
            </motion.div>
          </div>

          <div className="grid grid-cols-12 gap-4 sm:gap-5 lg:col-span-7">
            <motion.figure
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7 }}
              className="col-span-7 overflow-hidden rounded-[2rem] shadow-luxury"
            >
              <img
                src="/images/pre-wedding.jpg"
                alt="Pre-wedding sunrise editorial shoot on sandstone fort"
                loading="lazy"
                className="h-full max-h-[470px] w-full object-cover object-top transition-transform duration-700 hover:scale-105"
              />
            </motion.figure>
            <div className="col-span-5 flex flex-col gap-4 sm:gap-5">
              <motion.figure
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.7, delay: 0.12 }}
                className="flex-1 overflow-hidden rounded-[1.75rem] shadow-editorial"
              >
                <img
                  src="/images/engagement.jpg"
                  alt="Fine-art engagement diamond ring exchange"
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </motion.figure>
              <motion.figure
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.7, delay: 0.22 }}
                className="flex-1 overflow-hidden rounded-[1.75rem] shadow-editorial"
              >
                <img
                  src="/images/wedding-ceremony.jpg"
                  alt="Bride and groom beneath ornate palace archway"
                  loading="lazy"
                  className="h-full w-full object-cover object-top transition-transform duration-700 hover:scale-105"
                />
              </motion.figure>
            </div>
          </div>
        </div>
      </section>

      {/* 3. OUR SERVICES */}
      <section className="bg-ivory-warm/70 py-20 lg:py-28">
        <div className="container-luxury">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <SectionHeading
              align="left"
              eyebrow="Our Services"
              title="Crafted for every chapter worth keeping."
              subtitle="From grand multi-day weddings and editorial pre-weddings to intimate maternity portraits, couture lookbooks, and sweeping cinema films."
            />
            <Link to="/services" className="btn-outline-dark shrink-0">
              <span>View All 12 Services</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {featuredServices.map((service, idx) => (
              <ServiceCard key={service.id} service={service} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. WHY CHOOSE US */}
      <section className="relative overflow-hidden bg-obsidian py-20 text-white lg:py-28">
        <div
          className="pointer-events-none absolute -left-32 top-1/3 h-96 w-96 rounded-full bg-gold/8 blur-3xl"
          aria-hidden="true"
        />
        <div className="container-luxury relative z-10">
          <SectionHeading
            theme="dark"
            eyebrow="Why Choose चित्रस्पर्श"
            title="Luxury is not loudness—it is quiet precision."
            subtitle="Every wedding and portrait commission receives thoughtful pre-shoot planning, calm on-set direction, and timeless archival finishing."
          />

          <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.6, delay: idx * 0.08 }}
                  className="group rounded-3xl border border-white/10 bg-obsidian-300/75 p-7 transition-all duration-300 hover:border-gold/45 hover:bg-obsidian-200"
                >
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-gold/30 bg-gold/10 text-gold transition-colors group-hover:bg-gold group-hover:text-obsidian">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-6 font-serif text-2xl font-medium text-white">{item.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-white/65">{item.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. FEATURED PORTFOLIO */}
      <section className="bg-ivory py-20 lg:py-28">
        <div className="container-luxury">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <SectionHeading
              align="left"
              eyebrow="Featured Portfolio"
              title="Stories frozen in champagne & shadow."
              subtitle="Click any photograph to open our full-screen editorial lightbox."
            />
            <Link to="/gallery" className="btn-outline-dark shrink-0">
              <span>Full Gallery</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {galState.isSample && (
            <SampleDataNotice
              className="mt-6"
              message="Displaying curated studio preview gallery. Start the backend server to manage and upload live gallery photos."
            />
          )}

          {galState.loading ? (
            <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <CardSkeleton key={n} />
              ))}
            </div>
          ) : galState.error ? (
            <div className="mt-12 rounded-3xl border border-amber-300 bg-amber-50 p-8 text-center text-sm text-amber-900">
              <p>{galState.error}</p>
              <button type="button" onClick={galState.retry} className="btn-obsidian mt-4">
                Retry
              </button>
            </div>
          ) : (
            <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {galleryItems.map((item, idx) => (
                <motion.button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.55, delay: (idx % 3) * 0.08 }}
                  className="group relative aspect-[4/3] w-full overflow-hidden rounded-[1.75rem] bg-obsidian-200 text-left shadow-editorial focus-visible:ring-2 focus-visible:ring-gold"
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-obsidian/20 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-95" />
                  <div className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-obsidian/50 text-white opacity-0 backdrop-blur-md transition-all duration-300 group-hover:opacity-100">
                    <Maximize2 className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.26em] text-gold-light">
                      {item.categoryLabel}
                    </span>
                    <h3 className="mt-1 font-serif text-2xl font-medium text-white">
                      {item.title}
                    </h3>
                  </div>
                </motion.button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. PHOTOGRAPHY PACKAGES PREVIEW */}
      <section className="bg-ivory-warm/80 py-20 lg:py-28">
        <div className="container-luxury">
          <SectionHeading
            eyebrow="Packages & Pricing"
            title="Tailored collections for every celebration."
            subtitle="All final prices are dynamically editable inside the Studio Admin dashboard so your packages always stay up to date."
          />

          {pkgState.isSample && (
            <SampleDataNotice
              className="mx-auto mt-8 max-w-3xl"
              label="Dynamic Pricing"
              message="No hardcoded final prices are set here. Open Studio Admin → Packages once the backend server is running to edit Silver, Gold, and Platinum prices live."
            />
          )}

          {pkgState.loading ? (
            <div className="mt-14 grid grid-cols-1 gap-7 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <PackageSkeleton key={n} />
              ))}
            </div>
          ) : pkgState.error ? (
            <div className="mt-12 rounded-3xl border border-amber-300 bg-amber-50 p-8 text-center text-sm text-amber-900">
              <p>{pkgState.error}</p>
            </div>
          ) : (
            <div className="mt-16 grid grid-cols-1 items-stretch gap-7 lg:grid-cols-3">
              {packages.map((pkg, idx) => (
                <PackageCard key={pkg.id} pkg={pkg} index={idx} />
              ))}
            </div>
          )}

          <div className="mt-12 text-center">
            <Link
              to="/packages"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-obsidian transition-colors hover:text-gold-deep"
            >
              <span>Compare All Features &amp; Add-Ons</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 7. CUSTOMER TESTIMONIALS */}
      <section className="relative overflow-hidden bg-obsidian py-20 text-white lg:py-28">
        <div
          className="pointer-events-none absolute right-0 top-0 h-[500px] w-[500px] rounded-full bg-gold/6 blur-3xl"
          aria-hidden="true"
        />
        <div className="container-luxury relative z-10">
          <SectionHeading
            theme="dark"
            eyebrow="Kind Words"
            title="Cherished by couples & families."
            subtitle="Stories from the people who trusted चित्रस्पर्श with their most meaningful days."
          />

          <div className="mt-14">
            <TestimonialsCarousel reviews={reviews} />
          </div>

          <div className="mt-10 text-center">
            <Link to="/reviews" className="btn-outline-gold">
              <Award className="h-4 w-4" aria-hidden="true" />
              <span>Read All Reviews</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 8. INSTAGRAM GALLERY */}
      <section className="bg-ivory py-20 lg:py-24">
        <div className="container-luxury">
          <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
            <div>
              <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-deep">
                <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
                {settings.instagramHandle}
              </span>
              <h2 className="mt-2 font-serif text-3xl font-medium text-obsidian sm:text-4xl">
                Recent frames from our journal.
              </h2>
            </div>
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline-dark"
            >
              <Instagram className="h-4 w-4" aria-hidden="true" />
              <span>Follow on Instagram</span>
            </a>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {INSTAGRAM_FEED.map((post, idx) => (
              <motion.a
                key={post.id}
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, scale: 0.96 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.05 }}
                className="group relative aspect-square overflow-hidden rounded-2xl bg-obsidian-200 shadow-editorial"
              >
                <img
                  src={post.image}
                  alt={post.caption}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-obsidian/70 p-3 text-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <Instagram className="h-5 w-5 text-gold-light" aria-hidden="true" />
                  <span className="mt-2 text-[11px] leading-snug text-white/90">
                    {post.caption}
                  </span>
                </div>
              </motion.a>
            ))}
          </div>
        </div>
      </section>

      {/* 9. FAQ ACCORDION */}
      <section className="bg-ivory-warm/60 py-20 lg:py-24">
        <div className="container-luxury max-w-4xl">
          <SectionHeading
            eyebrow="Common Questions"
            title="Everything you should know before booking."
            subtitle="Transparent answers on booking timelines, editable packages, travel, and delivery."
          />
          <div className="mt-12">
            <FaqAccordion items={FAQ_ITEMS} />
          </div>
        </div>
      </section>

      {/* 10. FINAL BOOKING CTA */}
      <section className="relative overflow-hidden bg-obsidian py-24 text-white lg:py-32">
        <img
          src="/images/wedding-ceremony.jpg"
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-20"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/85 to-obsidian/75"
          aria-hidden="true"
        />
        <div className="container-luxury relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="mx-auto max-w-3xl"
          >
            <Camera className="mx-auto h-9 w-9 text-gold" aria-hidden="true" />
            <h2 className="mt-6 font-serif text-4xl font-medium leading-tight sm:text-5xl lg:text-6xl">
              Let’s turn your celebration into{' '}
              <span className="italic gold-text-gradient">timeless art.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-white/70 sm:text-base">
              Share your event date and story. Inquiries submitted through our booking form are
              saved securely in our studio database and sent directly to {settings.ownerName}.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link to="/booking" className="btn-gold">
                <span>Reserve Your Date</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline-gold"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
            <p className="mt-4 text-[11px] text-white/45">
              Or call directly: <a href={`tel:${settings.phone}`} className="text-gold-light hover:underline">{settings.phone}</a> •{' '}
              <a href={`mailto:${settings.email}`} className="text-gold-light hover:underline">{settings.email}</a>
            </p>
          </motion.div>
        </div>
      </section>

      <Lightbox
        items={galleryItems}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </>
  );
}
