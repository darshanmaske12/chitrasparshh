import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Aperture, Award, Compass, Heart, Sparkles, Camera } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { SectionHeading } from '../components/SectionHeading';
import { BrandLogo } from '../components/BrandLogo';
import { usePageMeta } from '../hooks/usePageMeta';
import { useSiteSettings } from '../hooks/useSiteSettings';

const PHILOSOPHY = [
  {
    icon: Heart,
    title: 'Presence Over Posing',
    desc: 'We observe quietly until genuine emotion unfolds—never turning a sacred ceremony into a stressful film set.',
  },
  {
    icon: Aperture,
    title: 'Sculpted Natural Light',
    desc: 'Whether golden hour on historic ramparts or candlelight in a ballroom, light shapes the soul of every frame.',
  },
  {
    icon: Compass,
    title: 'Curated Storytelling',
    desc: 'Each gallery is sequenced like an editorial book—balancing sweeping architecture with intimate human warmth.',
  },
  {
    icon: Award,
    title: 'Heirloom Longevity',
    desc: 'True-to-life champagne-gold grading and museum-grade lay-flat prints crafted to endure for generations.',
  },
];

const MILESTONES = [
  { year: 'Craft', title: 'Full-Frame Mirrorless & Cinema Optics', detail: 'Fast prime lenses (35mm, 50mm, 85mm f/1.4), stabilized 4K gimbals, and calibrated color workflows.' },
  { year: 'Care', title: 'Personal Story Direction', detail: 'Every booking begins with a timeline, wardrobe, and lighting consultation directly with Ajay Sakhare.' },
  { year: 'Scale', title: 'Multi-Crew Wedding & Gala Coverage', detail: 'Trusted team of candid photographers, traditional documentarians, drone pilots, and film editors.' },
];

export function AboutPage() {
  const { settings } = useSiteSettings();

  usePageMeta({
    title: 'About Us',
    description: `Meet ${settings.ownerName}, founder of चित्रस्पर्श (Chitrasparsh) Photography — Capture • Feel • Forever.`,
    canonicalPath: '/about',
    image: '/images/about-studio.jpg',
  });

  return (
    <>
      <PageHero
        eyebrow="Our Studio"
        title="The heart & lens behind चित्रस्पर्श."
        subtitle="Born from a devotion to quiet honesty, Indian heritage, and cinematic craft—every frame we deliver carries the feeling of being back inside that exact moment."
        image="/images/hero-wedding.jpg"
        breadcrumb="About Us"
      />

      {/* Founder Story */}
      <section className="bg-ivory py-20 lg:py-28">
        <div className="container-luxury grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7 }}
            className="relative lg:col-span-5"
          >
            <div className="overflow-hidden rounded-[2rem] shadow-luxury">
              <img
                src="/images/about-studio.jpg"
                alt={`${settings.ownerName}, founder and lead photographer at चित्रस्पर्श`}
                className="aspect-[3/4] w-full object-cover object-top"
              />
            </div>
            <div className="mt-5 rounded-2xl border border-gold/30 bg-obsidian p-5 text-white shadow-glass-dark sm:absolute sm:-bottom-6 sm:-right-6 sm:mt-0 sm:max-w-[260px]">
              <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-gold-light">
                Founder &amp; Lead Artist
              </p>
              <p className="mt-1 font-serif text-2xl font-medium">{settings.ownerName}</p>
              <p className="mt-1 text-xs text-white/65">
                {settings.tagline}
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-7"
          >
            <BrandLogo variant="dark" size="sm" showTagline={true} />
            <h2 className="mt-6 font-serif text-3xl font-medium leading-tight text-obsidian sm:text-4xl lg:text-5xl">
              “A great photograph does not merely show how a day looked—it lets you feel it again.”
            </h2>
            <p className="mt-6 text-sm leading-relaxed text-charcoal-muted sm:text-base">
              In Marathi and Sanskrit, <strong className="text-obsidian">चित्रस्पर्श</strong>{' '}
              means the gentle touch of an image—the quiet spark when a photograph awakens a memory
              you thought had faded. Under the creative leadership of{' '}
              <strong className="text-obsidian">{settings.ownerName}</strong>, our studio partners
              with couples, families, designers, and cultural hosts who value elegance without
              pretense.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-charcoal-muted sm:text-base">
              From intimate ring ceremonies and soft natural-light maternity portraits to grand
              multi-day heritage weddings and commercial campaigns, we bring calm preparation,
              warm human connection, and editorial visual restraint to every commission.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-4 border-t border-obsidian/10 pt-8 sm:grid-cols-3">
              <div>
                <p className="font-serif text-3xl font-semibold text-gold-deep">12</p>
                <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-charcoal-soft">
                  Photography Disciplines
                </p>
              </div>
              <div>
                <p className="font-serif text-3xl font-semibold text-gold-deep">4K</p>
                <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-charcoal-soft">
                  Cinema &amp; Aerial Gear
                </p>
              </div>
              <div>
                <p className="font-serif text-3xl font-semibold text-gold-deep">Pan-India</p>
                <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-charcoal-soft">
                  Destination Travel
                </p>
              </div>
            </div>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link to="/booking" className="btn-gold">
                <span>Book a Consultation</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/gallery" className="btn-outline-dark">
                <span>View Portfolio</span>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Philosophy */}
      <section className="bg-obsidian py-20 text-white lg:py-28">
        <div className="container-luxury">
          <SectionHeading
            theme="dark"
            eyebrow="Studio Philosophy"
            title="Four quiet principles guiding every shutter click."
          />
          <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PHILOSOPHY.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: idx * 0.08 }}
                  className="rounded-3xl border border-white/10 bg-obsidian-300/75 p-7"
                >
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gold/15 text-gold-light">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-6 font-serif text-2xl font-medium">{item.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-white/65">{item.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Craft & Workflow */}
      <section className="bg-ivory-warm/70 py-20 lg:py-28">
        <div className="container-luxury">
          <SectionHeading
            eyebrow="Craft & Equipment"
            title="Prepared for candlelight, monsoon mist & palace scale."
            subtitle="Reliable technical discipline stays invisible in the background so your experience remains calm and joyful."
          />

          <div className="mt-14 grid grid-cols-1 gap-7 md:grid-cols-3">
            {MILESTONES.map((m, idx) => (
              <motion.div
                key={m.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.08 }}
                className="rounded-3xl border border-gold/25 bg-white p-8 shadow-editorial"
              >
                <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.26em] text-gold-deep">
                  <Sparkles className="h-3.5 w-3.5 text-gold" />
                  {m.year}
                </span>
                <h3 className="mt-4 font-serif text-2xl font-medium text-obsidian">{m.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-charcoal-muted">{m.detail}</p>
              </motion.div>
            ))}
          </div>

          <div className="mt-16 flex flex-col items-center justify-between gap-6 rounded-[2rem] bg-obsidian p-10 text-center text-white sm:flex-row sm:text-left sm:p-12">
            <div>
              <Camera className="mx-auto mb-3 h-7 w-7 text-gold sm:mx-0" />
              <h3 className="font-serif text-3xl font-medium">
                Ready to craft your story together?
              </h3>
              <p className="mt-2 text-sm text-white/65">
                Reach out to {settings.ownerName} on {settings.phone} or submit your booking request online.
              </p>
            </div>
            <Link to="/booking" className="btn-gold shrink-0">
              <span>Book Your Shoot</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
