import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, Quote, ArrowRight } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { TestimonialsCarousel } from '../components/TestimonialsCarousel';
import { SampleDataNotice } from '../components/SampleDataNotice';
import { CardSkeleton } from '../components/Skeletons';
import { usePageMeta } from '../hooks/usePageMeta';
import { useCollection } from '../hooks/useCollection';
import { fetchReviews } from '../services/api';
import { SAMPLE_REVIEWS } from '../data/sampleContent';

function normalize(items) {
  return items.map((r) => ({
    id: r.id,
    name: r.name || r.title,
    event: r.event || 'Celebration',
    location: r.location || '',
    rating: Math.min(5, Math.max(1, Number(r.rating) || 5)),
    quote: r.quote || r.content || '',
    date: r.date || '',
    image: r.image || '',
    featured: Boolean(r.featured),
  }));
}

export function ReviewsPage() {
  const [minRating, setMinRating] = useState(0);

  usePageMeta({
    title: 'Customer Reviews',
    description:
      'Read heartfelt testimonials from couples, families, and brands photographed by चित्रस्पर्श (Chitrasparsh).',
    canonicalPath: '/reviews',
    image: '/images/pre-wedding.jpg',
  });

  const { items, loading, error, isSample, retry } = useCollection(
    fetchReviews,
    SAMPLE_REVIEWS,
    []
  );

  const reviews = useMemo(() => normalize(items), [items]);
  const filtered = useMemo(
    () => (minRating > 0 ? reviews.filter((r) => r.rating >= minRating) : reviews),
    [reviews, minRating]
  );

  const average = useMemo(() => {
    if (!reviews.length) return '5.0';
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  return (
    <>
      <PageHero
        eyebrow="Testimonials"
        title="Words from the hearts we photographed."
        subtitle="Authentic stories from weddings, pre-weddings, maternity sessions, and luxury events. Manage reviews directly in Studio Admin → Reviews."
        image="/images/maternity.jpg"
        breadcrumb="Customer Reviews"
      />

      <section className="bg-obsidian py-16 text-white lg:py-20">
        <div className="container-luxury">
          <TestimonialsCarousel reviews={reviews} />
        </div>
      </section>

      <section className="bg-ivory py-16 lg:py-24">
        <div className="container-luxury">
          {/* Summary Strip */}
          <div className="mb-10 flex flex-col items-center justify-between gap-6 rounded-3xl border border-obsidian/10 bg-white p-7 shadow-editorial sm:flex-row sm:p-9">
            <div className="flex items-center gap-5">
              <div className="font-serif text-5xl font-semibold text-gold-deep">{average}</div>
              <div>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} className="h-4 w-4 fill-gold text-gold" />
                  ))}
                </div>
                <p className="mt-1 text-xs uppercase tracking-[0.2em] text-charcoal-soft">
                  {reviews.length} {isSample ? 'Preview ' : ''}Client Stories
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {[
                { label: 'All Ratings', value: 0 },
                { label: '5 Stars Only', value: 5 },
                { label: '4+ Stars', value: 4 },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setMinRating(opt.value)}
                  className={`rounded-full px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] transition-all ${
                    minRating === opt.value
                      ? 'bg-obsidian text-gold-light'
                      : 'border border-obsidian/15 bg-ivory text-charcoal-muted hover:border-gold'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {isSample && (
            <SampleDataNotice
              className="mb-10"
              label="Preview Reviews"
              message="Displaying sample placeholder reviews while the backend server is offline. Replace or add real verified customer reviews in Studio Admin → Reviews."
            />
          )}

          {loading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {[1, 2, 3, 4].map((n) => (
                <CardSkeleton key={n} />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-3xl border border-amber-300 bg-amber-50 p-10 text-center text-sm text-amber-900">
              <p>{error}</p>
              <button type="button" onClick={retry} className="btn-obsidian mt-5">
                Retry
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-3xl border border-obsidian/10 bg-white p-12 text-center">
              <p className="font-serif text-2xl text-obsidian">No reviews match this filter.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
              {filtered.map((rev, idx) => (
                <motion.article
                  key={rev.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.55, delay: (idx % 2) * 0.08 }}
                  className="relative flex flex-col justify-between rounded-[2rem] border border-obsidian/8 bg-white p-8 shadow-editorial"
                >
                  <Quote className="absolute right-7 top-7 h-10 w-10 text-gold/18" aria-hidden="true" />
                  <div>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < rev.rating ? 'fill-gold text-gold' : 'text-obsidian/15'
                          }`}
                        />
                      ))}
                    </div>
                    <blockquote className="mt-5 font-serif text-xl italic leading-relaxed text-obsidian">
                      “{rev.quote}”
                    </blockquote>
                  </div>

                  <div className="mt-7 flex items-center gap-4 border-t border-obsidian/8 pt-5">
                    {rev.image && (
                      <img
                        src={rev.image}
                        alt={rev.name}
                        loading="lazy"
                        className="h-12 w-12 rounded-full border border-gold/40 object-cover object-top"
                      />
                    )}
                    <div>
                      <p className="font-serif text-lg font-semibold text-obsidian">{rev.name}</p>
                      <p className="text-[11px] uppercase tracking-[0.2em] text-gold-deep">
                        {rev.event}
                        {rev.location ? ` • ${rev.location}` : ''}
                      </p>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          )}

          <div className="mt-16 text-center">
            <Link to="/booking" className="btn-gold">
              <span>Create Your Own Story</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
