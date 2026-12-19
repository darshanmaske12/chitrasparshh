import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';

export function TestimonialsCarousel({ reviews = [] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = reviews.length;

  useEffect(() => {
    if (count <= 1 || paused) return undefined;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % count);
    }, 6500);
    return () => clearInterval(timer);
  }, [count, paused]);

  if (!count) return null;
  const active = reviews[index % count];

  return (
    <div
      className="relative mx-auto max-w-4xl"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Customer testimonials"
    >
      <div className="relative overflow-hidden rounded-[2rem] border border-gold/25 bg-obsidian-300/80 p-8 shadow-glass-dark backdrop-blur-xl sm:p-12 lg:p-14">
        <Quote
          className="absolute right-8 top-8 h-14 w-14 text-gold/15 sm:h-20 sm:w-20"
          aria-hidden="true"
        />

        <AnimatePresence mode="wait">
          <motion.div
            key={active.id || index}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center text-center"
          >
            {/* Star rating */}
            <div
              className="mb-6 flex items-center gap-1.5"
              aria-label={`Rated ${active.rating || 5} out of 5 stars`}
            >
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-4 w-4 ${
                    i < (active.rating || 5)
                      ? 'fill-gold text-gold'
                      : 'text-white/20'
                  }`}
                />
              ))}
            </div>

            <blockquote className="font-serif text-xl font-normal italic leading-relaxed text-white/95 sm:text-2xl lg:text-[26px]">
              “{active.quote}”
            </blockquote>

            <div className="mt-8 flex items-center gap-4">
              {active.image && (
                <img
                  src={active.image}
                  alt={active.name}
                  loading="lazy"
                  className="h-14 w-14 rounded-full border border-gold/50 object-cover object-top"
                />
              )}
              <div className="text-left">
                <p className="font-serif text-xl font-medium text-white">{active.name}</p>
                <p className="text-[11px] uppercase tracking-[0.22em] text-gold-light">
                  {active.event}
                  {active.location ? ` • ${active.location}` : ''}
                </p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Controls */}
        {count > 1 && (
          <div className="mt-10 flex items-center justify-center gap-5">
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev - 1 + count) % count)}
              aria-label="Previous testimonial"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-gold hover:text-gold-light"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2" role="tablist" aria-label="Select testimonial">
              {reviews.map((rev, i) => (
                <button
                  key={rev.id || i}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`View review by ${rev.name}`}
                  onClick={() => setIndex(i)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    i === index ? 'w-7 bg-gold' : 'w-2 bg-white/25 hover:bg-white/45'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => setIndex((prev) => (prev + 1) % count)}
              aria-label="Next testimonial"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-gold hover:text-gold-light"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
