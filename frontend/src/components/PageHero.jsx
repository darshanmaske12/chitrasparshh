import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export function PageHero({ eyebrow, title, subtitle, image, breadcrumb }) {
  return (
    <section className="relative overflow-hidden bg-obsidian pb-20 pt-36 text-white sm:pb-24 sm:pt-44">
      {image && (
        <img
          src={image}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-25"
        />
      )}
      <div
        className="absolute inset-0 bg-gradient-to-b from-obsidian/85 via-obsidian/80 to-obsidian"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute right-0 top-0 h-96 w-96 rounded-full bg-gold/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="container-luxury relative z-10">
        {breadcrumb && (
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-white/55"
          >
            <Link to="/" className="transition-colors hover:text-gold-light">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-gold/60" aria-hidden="true" />
            <span className="text-gold-light">{breadcrumb}</span>
          </nav>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl"
        >
          {eyebrow && (
            <span className="mb-4 inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-gold-light">
              <span className="h-px w-9 bg-gold/70" aria-hidden="true" />
              {eyebrow}
            </span>
          )}
          <h1 className="font-serif text-4xl font-medium leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-white/70 sm:text-base">
              {subtitle}
            </p>
          )}
        </motion.div>
      </div>
    </section>
  );
}
