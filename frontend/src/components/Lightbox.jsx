import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, MapPin, Play } from 'lucide-react';

function getEmbedUrl(videoUrl) {
  if (!videoUrl) return null;
  const ytMatch = videoUrl.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0`;
  const vimeoMatch = videoUrl.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`;
  return null;
}

export function Lightbox({ items, currentIndex, onClose, onNavigate }) {
  const item = currentIndex !== null && items[currentIndex] ? items[currentIndex] : null;
  const embedUrl = item && item.isVideo ? getEmbedUrl(item.videoUrl) : null;

  useEffect(() => {
    if (!item) return undefined;

    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && items.length > 1) {
        onNavigate((currentIndex + 1) % items.length);
      }
      if (e.key === 'ArrowLeft' && items.length > 1) {
        onNavigate((currentIndex - 1 + items.length) % items.length);
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [item, currentIndex, items.length, onClose, onNavigate]);

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Full-screen preview: ${item.title}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-obsidian/96 p-4 backdrop-blur-lg sm:p-8"
          onClick={onClose}
        >
          {/* Top bar */}
          <div
            className="absolute inset-x-0 top-0 flex items-center justify-between px-5 py-4 text-white sm:px-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-xs uppercase tracking-[0.24em] text-gold-light">
              {currentIndex + 1} / {items.length}{' '}
              <span className="ml-3 text-white/50">{item.categoryLabel}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close lightbox"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:border-gold hover:bg-gold/15 hover:text-gold-light"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Prev Button */}
          {items.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onNavigate((currentIndex - 1 + items.length) % items.length);
              }}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 z-10 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-obsidian/70 text-white backdrop-blur-md transition-all hover:border-gold hover:text-gold-light sm:left-6"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
          )}

          {/* Media Frame */}
          <motion.div
            key={item.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="flex max-h-[82vh] w-full max-w-5xl flex-col items-center gap-4 pt-10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative flex max-h-[68vh] w-full items-center justify-center overflow-hidden rounded-2xl border border-gold/20 bg-black/50 shadow-2xl">
              {embedUrl ? (
                <iframe
                  src={embedUrl}
                  title={item.title}
                  className="aspect-video w-full max-w-4xl"
                  allow="autoplay; fullscreen; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <>
                  <img
                    src={item.fullImage || item.image}
                    alt={item.title}
                    className="max-h-[68vh] w-auto max-w-full object-contain"
                  />
                  {item.isVideo && !embedUrl && (
                    <div className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-obsidian/80 px-4 py-1.5 text-[11px] uppercase tracking-[0.2em] text-gold-pale backdrop-blur-md">
                      <Play className="h-3.5 w-3.5 fill-gold text-gold" />
                      Film Still — Add video URL in Studio Admin
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="max-w-2xl text-center">
              <h3 className="font-serif text-2xl font-medium text-white sm:text-3xl">
                {item.title}
              </h3>
              {item.caption && (
                <p className="mt-1.5 text-sm leading-relaxed text-white/70">{item.caption}</p>
              )}
              {item.location && (
                <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.22em] text-gold-light">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {item.location}
                </p>
              )}
            </div>
          </motion.div>

          {/* Next Button */}
          {items.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onNavigate((currentIndex + 1) % items.length);
              }}
              aria-label="Next image"
              className="absolute right-3 top-1/2 z-10 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-obsidian/70 text-white backdrop-blur-md transition-all hover:border-gold hover:text-gold-light sm:right-6"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
