import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { ServiceCard } from '../components/ServiceCard';
import { PHOTOGRAPHY_SERVICES } from '../data/services';
import { usePageMeta } from '../hooks/usePageMeta';

export function ServicesPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');

  usePageMeta({
    title: 'Photography Services',
    description:
      'Explore all 12 photography and videography services by चित्रस्पर्श: Wedding, Pre-Wedding, Engagement, Birthday, Event, Maternity, Baby, Portrait, Product, Fashion, Cinematic Videography, and Drone Photography.',
    canonicalPath: '/services',
    image: '/images/wedding-ceremony.jpg',
  });

  const categories = useMemo(() => {
    const unique = Array.from(new Set(PHOTOGRAPHY_SERVICES.map((s) => s.category)));
    return ['All', ...unique];
  }, []);

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return PHOTOGRAPHY_SERVICES;
    return PHOTOGRAPHY_SERVICES.filter((s) => s.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <>
      <PageHero
        eyebrow="What We Capture"
        title="Twelve bespoke photography & film services."
        subtitle="Each genre is approached with tailored lighting, curated planning, and a calm, luxury client experience from first conversation to final heirloom delivery."
        image="/images/pre-wedding.jpg"
        breadcrumb="Services"
      />

      <section className="bg-ivory py-16 lg:py-24">
        <div className="container-luxury">
          {/* Category Filter Pills */}
          <div
            className="mb-12 flex flex-wrap items-center justify-center gap-2.5"
            role="tablist"
            aria-label="Filter photography services"
          >
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] transition-all duration-300 ${
                    active
                      ? 'bg-obsidian text-gold-light shadow-luxury'
                      : 'border border-obsidian/15 bg-white text-charcoal-muted hover:border-gold hover:text-obsidian'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((service, idx) => (
              <ServiceCard key={service.id} service={service} index={idx} />
            ))}
          </div>

          {/* Custom Production Callout */}
          <div className="mt-16 rounded-[2rem] border border-gold/30 bg-obsidian p-8 text-center text-white shadow-luxury sm:p-12">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-light">
              Multi-Service Suites
            </p>
            <h2 className="mt-3 font-serif text-3xl font-medium sm:text-4xl">
              Planning a wedding, pre-wedding &amp; drone film together?
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-white/70">
              Combine any photography and videography services into one custom-quoted production
              designed around your schedule and venue.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-4">
              <Link to="/booking" className="btn-gold">
                <span>Request Custom Quote</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/packages" className="btn-outline-gold">
                <span>View Packages</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
