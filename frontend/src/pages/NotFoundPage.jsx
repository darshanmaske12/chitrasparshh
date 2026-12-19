import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Compass, Calendar } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { usePageMeta } from '../hooks/usePageMeta';

export function NotFoundPage() {
  usePageMeta({
    title: 'Page Not Found',
    description: 'The requested page could not be found on चित्रस्पर्श Photography.',
    canonicalPath: '/404',
  });

  return (
    <section className="relative flex min-h-[85vh] items-center justify-center overflow-hidden bg-obsidian px-6 pb-24 pt-36 text-center text-white">
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/8 blur-3xl"
        aria-hidden="true"
      />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="relative z-10 mx-auto max-w-xl"
      >
        <BrandLogo variant="light" size="icon" animated={true} className="mb-6 justify-center" />
        <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-gold-light">
          Out of Frame
        </p>
        <h1 className="mt-2 font-serif text-7xl font-medium gold-text-gradient sm:text-9xl">
          404
        </h1>
        <h2 className="mt-4 font-serif text-3xl font-medium text-white">
          This moment wasn’t in our viewfinder.
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-white/65">
          The page you tried to visit may have moved or no longer exists. Let’s guide you back to our portfolio or booking desk.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <Link to="/" className="btn-gold">
            <ArrowLeft className="h-4 w-4" />
            Return Home
          </Link>
          <Link to="/gallery" className="btn-outline-gold">
            <Compass className="h-4 w-4" />
            Explore Gallery
          </Link>
          <Link to="/booking" className="btn-outline-gold">
            <Calendar className="h-4 w-4" />
            Book Shoot
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
