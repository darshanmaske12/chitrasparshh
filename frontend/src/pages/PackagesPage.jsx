import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Check, Minus, ArrowRight, Sparkles } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { PackageCard } from '../components/PackageCard';
import { FaqAccordion } from '../components/FaqAccordion';
import { PackageSkeleton } from '../components/Skeletons';
import { SampleDataNotice } from '../components/SampleDataNotice';
import { SectionHeading } from '../components/SectionHeading';
import { usePageMeta } from '../hooks/usePageMeta';
import { useSiteSettings } from '../hooks/useSiteSettings';
import { useCollection } from '../hooks/useCollection';
import { fetchPackages } from '../services/api';
import { SAMPLE_PACKAGES, FAQ_ITEMS } from '../data/sampleContent';

const ADD_ONS = [
  { name: 'Licensed Drone Aerial Coverage', desc: '4K aerial stills & sweeping palace/venue flyovers.' },
  { name: 'Same-Day Sangeet Highlight Reel', desc: 'Edited 60–90 second reel screened during reception.' },
  { name: 'Luxury Lay-Flat Parent Albums', desc: 'Matched archival heirloom copies for both families.' },
  { name: 'Extra Lead Photographer / Filmmaker', desc: 'Ideal for weddings exceeding 400+ guests.' },
  { name: 'Destination Pre-Wedding Shoot', desc: 'Full-day editorial travel session with mood direction.' },
  { name: 'Express 48-Hour Photo Preview', desc: 'Priority curation of 40 hero images right after the event.' },
];

const COMPARISON_ROWS = [
  { label: 'Lead Candid Photographer', silver: true, gold: true, platinum: true },
  { label: 'Traditional Event Coverage', silver: true, gold: true, platinum: true },
  { label: 'Private Cloud Gallery', silver: true, gold: true, platinum: true },
  { label: '4K Cinematic Highlight Film', silver: false, gold: true, platinum: true },
  { label: 'Printed Lay-Flat Photo Album', silver: false, gold: '1 Album', platinum: '2 Albums + Parents' },
  { label: 'Pre-Wedding Editorial Session', silver: false, gold: 'Mini Session', platinum: 'Full Destination' },
  { label: 'Aerial Drone Photo & Video', silver: false, gold: 'Optional Add-On', platinum: true },
  { label: 'Multi-Day Crew Coverage', silver: '1 Day', gold: '2 Days', platinum: '3+ Days' },
];

function normalize(items) {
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

function renderCell(val) {
  if (val === true) {
    return (
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-gold/20 text-gold-deep">
        <Check className="h-4 w-4 stroke-[2.5]" />
      </span>
    );
  }
  if (val === false) {
    return <Minus className="mx-auto h-4 w-4 text-charcoal-soft/45" />;
  }
  return <span className="text-xs font-medium text-obsidian">{val}</span>;
}

export function PackagesPage() {
  const { settings } = useSiteSettings();

  usePageMeta({
    title: 'Packages & Pricing',
    description:
      'Explore Silver, Gold, and Platinum photography packages from चित्रस्पर्श. All final prices are editable live through the Studio Admin dashboard.',
    canonicalPath: '/packages',
    image: '/images/engagement.jpg',
  });

  const { items, loading, error, isSample, retry } = useCollection(
    fetchPackages,
    SAMPLE_PACKAGES,
    []
  );

  const packages = useMemo(() => normalize(items), [items]);

  return (
    <>
      <PageHero
        eyebrow="Investment"
        title="Silver, Gold & Platinum collections."
        subtitle="Thoughtfully structured starting collections. Every final price, badge, and deliverable list is editable directly in Studio Admin—zero hardcoded final pricing."
        image="/images/birthday.jpg"
        breadcrumb="Packages & Pricing"
      />

      <section className="bg-ivory py-16 lg:py-24">
        <div className="container-luxury">
          {isSample && (
            <SampleDataNotice
              className="mx-auto mb-10 max-w-3xl"
              label="Editable Dynamic Pricing"
              message="These package structures are preview placeholders while the backend API is offline. Start the server and update prices anytime in Studio Admin → Packages."
            />
          )}

          {loading ? (
            <div className="grid grid-cols-1 gap-7 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <PackageSkeleton key={n} />
              ))}
            </div>
          ) : error ? (
            <div className="mx-auto max-w-xl rounded-3xl border border-amber-300 bg-amber-50 p-10 text-center text-amber-900">
              <p className="text-sm">{error}</p>
              <button type="button" onClick={retry} className="btn-obsidian mt-5">
                Retry
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 items-stretch gap-7 pt-4 lg:grid-cols-3">
              {packages.map((pkg, idx) => (
                <PackageCard key={pkg.id} pkg={pkg} index={idx} />
              ))}
            </div>
          )}

          <p className="mx-auto mt-10 max-w-2xl text-center text-xs leading-relaxed text-charcoal-soft">
            {settings.pricingNote}
          </p>
        </div>
      </section>

      {/* Comparison Matrix */}
      <section className="bg-ivory-warm/75 py-20 lg:py-24">
        <div className="container-luxury">
          <SectionHeading
            eyebrow="Side-by-Side"
            title="Compare typical collection highlights."
            subtitle="Customize any line item to match your exact event timeline."
          />

          <div className="mt-12 overflow-x-auto rounded-3xl border border-obsidian/10 bg-white shadow-editorial">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-obsidian/10 bg-obsidian text-white">
                  <th className="px-6 py-5 font-serif text-xl font-medium">Deliverable</th>
                  <th className="px-6 py-5 text-center text-xs font-semibold uppercase tracking-[0.22em] text-white/80">
                    Silver
                  </th>
                  <th className="px-6 py-5 text-center text-xs font-semibold uppercase tracking-[0.22em] text-gold-light">
                    Gold ★
                  </th>
                  <th className="px-6 py-5 text-center text-xs font-semibold uppercase tracking-[0.22em] text-white/80">
                    Platinum
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-obsidian/8">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.label} className="transition-colors hover:bg-ivory/70">
                    <td className="px-6 py-4 font-medium text-obsidian">{row.label}</td>
                    <td className="px-6 py-4 text-center">{renderCell(row.silver)}</td>
                    <td className="bg-gold/5 px-6 py-4 text-center">{renderCell(row.gold)}</td>
                    <td className="px-6 py-4 text-center">{renderCell(row.platinum)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Bespoke Add-ons */}
      <section className="bg-obsidian py-20 text-white lg:py-24">
        <div className="container-luxury">
          <SectionHeading
            theme="dark"
            eyebrow="Enhance Your Story"
            title="Optional cinematic & archival add-ons."
          />
          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {ADD_ONS.map((addon) => (
              <div
                key={addon.name}
                className="rounded-3xl border border-white/10 bg-obsidian-300/80 p-7 transition-colors hover:border-gold/45"
              >
                <Sparkles className="h-5 w-5 text-gold" aria-hidden="true" />
                <h3 className="mt-4 font-serif text-2xl font-medium">{addon.name}</h3>
                <p className="mt-2 text-sm text-white/65">{addon.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link to="/booking" className="btn-gold">
              <span>Request Personalized Proposal</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-ivory py-20 lg:py-24">
        <div className="container-luxury max-w-4xl">
          <SectionHeading eyebrow="Booking FAQ" title="Questions on pricing & delivery." />
          <div className="mt-12">
            <FaqAccordion items={FAQ_ITEMS} />
          </div>
        </div>
      </section>
    </>
  );
}
