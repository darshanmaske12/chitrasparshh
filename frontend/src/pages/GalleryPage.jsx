import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Maximize2, Play, MapPin, Image as ImageIcon, ArrowRight } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { Lightbox } from '../components/Lightbox';
import { MasonrySkeleton } from '../components/Skeletons';
import { SampleDataNotice } from '../components/SampleDataNotice';
import { usePageMeta } from '../hooks/usePageMeta';
import { useCollection } from '../hooks/useCollection';
import { fetchGallery } from '../services/api';
import { GALLERY_CATEGORIES } from '../data/siteDefaults';
import { SAMPLE_GALLERY } from '../data/sampleContent';

function normalizeItem(g) {
  return {
    id: g.id,
    title: g.title,
    category: (g.category || 'wedding').toLowerCase(),
    categoryLabel: g.category_label ?? g.categoryLabel ?? g.category ?? 'Gallery',
    caption: g.caption || '',
    location: g.location || '',
    image: g.image || g.full_image || '',
    fullImage: g.full_image ?? g.fullImage ?? g.image ?? '',
    isVideo: Boolean(g.is_video ?? g.isVideo),
    videoUrl: g.video_url ?? g.videoUrl ?? '',
  };
}

export function GalleryPage() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [lightboxIndex, setLightboxIndex] = useState(null);

  usePageMeta({
    title: 'Gallery',
    description:
      'Browse the luxury photography portfolio of चित्रस्पर्श: Wedding, Pre-Wedding, Engagement, Birthday, Events, Portraits, Nature, and Cinematic Videos.',
    canonicalPath: '/gallery',
    image: '/images/hero-wedding.jpg',
  });

  const { items, loading, error, isSample, retry } = useCollection(
    () => fetchGallery({ perPage: 60 }),
    SAMPLE_GALLERY,
    []
  );

  const normalized = useMemo(() => items.map(normalizeItem), [items]);

  const filtered = useMemo(() => {
    if (activeCategory === 'all') return normalized;
    return normalized.filter((item) => item.category === activeCategory);
  }, [normalized, activeCategory]);

  return (
    <>
      <PageHero
        eyebrow="Portfolio Archive"
        title="Curated frames of joy, grace & heritage."
        subtitle="Filter by celebration or discipline and click any frame to explore it full-screen. Gallery uploads are managed directly inside Studio Admin."
        image="/images/event-gala.jpg"
        breadcrumb="Gallery"
      />

      <section className="min-h-[60vh] bg-ivory py-16 lg:py-24">
        <div className="container-luxury">
          {/* Category Filter Bar */}
          <div
            className="mb-10 flex flex-wrap items-center justify-center gap-2.5"
            role="tablist"
            aria-label="Gallery categories"
          >
            {GALLERY_CATEGORIES.map((cat) => {
              const active = activeCategory === cat.slug;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setActiveCategory(cat.slug);
                    setLightboxIndex(null);
                  }}
                  className={`rounded-full px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] transition-all duration-300 ${
                    active
                      ? 'bg-obsidian text-gold-light shadow-luxury'
                      : 'border border-obsidian/15 bg-white text-charcoal-muted hover:border-gold hover:text-obsidian'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {isSample && (
            <SampleDataNotice
              className="mx-auto mb-10 max-w-3xl"
              label="Preview Gallery"
              message="Showing locally bundled preview photographs while the backend API is offline. Upload your real client galleries in Studio Admin → Gallery."
            />
          )}

          {loading ? (
            <MasonrySkeleton />
          ) : error ? (
            <div className="mx-auto max-w-xl rounded-3xl border border-amber-300 bg-amber-50 p-10 text-center text-amber-900">
              <ImageIcon className="mx-auto h-8 w-8 text-amber-600" />
              <h2 className="mt-4 font-serif text-2xl font-medium">Unable to load gallery</h2>
              <p className="mt-2 text-sm">{error}</p>
              <button type="button" onClick={retry} className="btn-obsidian mt-6">
                Try Again
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="mx-auto max-w-xl rounded-3xl border border-obsidian/10 bg-white p-12 text-center shadow-editorial">
              <ImageIcon className="mx-auto h-10 w-10 text-gold-deep" />
              <h2 className="mt-4 font-serif text-2xl font-medium text-obsidian">
                No works in this category yet
              </h2>
              <p className="mt-2 text-sm text-charcoal-muted">
                Upload photographs tagged with this category inside Studio Admin, or explore another collection.
              </p>
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className="btn-gold mt-6"
              >
                Show All Works
              </button>
            </div>
          ) : (
            <motion.div
              layout
              className="columns-1 gap-5 space-y-5 sm:columns-2 lg:columns-3"
            >
              <AnimatePresence mode="popLayout">
                {filtered.map((item, idx) => (
                  <motion.figure
                    layout
                    key={item.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="group relative break-inside-avoid overflow-hidden rounded-[1.5rem] bg-obsidian-200 shadow-editorial"
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxIndex(idx)}
                      className="block w-full text-left focus-visible:outline-gold"
                      aria-label={`Open ${item.title} full screen`}
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-obsidian/15 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                      <div className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-obsidian/60 text-white opacity-0 backdrop-blur-md transition-all duration-300 group-hover:opacity-100">
                        {item.isVideo ? (
                          <Play className="h-4 w-4 fill-gold text-gold" />
                        ) : (
                          <Maximize2 className="h-4 w-4" />
                        )}
                      </div>
                      {item.isVideo && (
                        <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-obsidian/75 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-pale backdrop-blur-md">
                          <Play className="h-3 w-3 fill-gold text-gold" />
                          Film
                        </span>
                      )}
                      <figcaption className="absolute inset-x-0 bottom-0 translate-y-2 p-5 text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-light">
                          {item.categoryLabel}
                        </span>
                        <h3 className="mt-1 font-serif text-xl font-medium">{item.title}</h3>
                        {item.location && (
                          <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-white/75">
                            <MapPin className="h-3 w-3 text-gold" />
                            {item.location}
                          </p>
                        )}
                      </figcaption>
                    </button>
                  </motion.figure>
                ))}
              </AnimatePresence>
            </motion.div>
          )}

          <div className="mt-16 text-center">
            <p className="text-sm text-charcoal-muted">
              Love our editorial warmth and storytelling rhythm?
            </p>
            <Link to="/booking" className="btn-gold mt-5">
              <span>Book Your Own Session</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <Lightbox
        items={filtered}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </>
  );
}
