import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Check, Sparkles, ArrowRight } from 'lucide-react';

export function PackageCard({ pkg, index = 0 }) {
  const isFeatured = Boolean(pkg.isPopular);
  const hasNumericPrice = typeof pkg.price === 'number' && pkg.price > 0;
  const formattedPrice = hasNumericPrice
    ? `${pkg.currency || '₹'}${pkg.price.toLocaleString('en-IN')}`
    : pkg.priceDisplay || 'Custom Quote';

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.65, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
      className={`relative flex h-full flex-col overflow-hidden rounded-[2rem] p-8 transition-all duration-500 sm:p-9 ${
        isFeatured
          ? 'border border-gold/55 bg-obsidian text-white shadow-luxury-gold lg:-translate-y-3'
          : 'border border-obsidian/10 bg-white text-obsidian shadow-editorial hover:-translate-y-1.5 hover:border-gold/40 hover:shadow-luxury'
      }`}
    >
      {isFeatured && (
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gold/15 blur-3xl"
          aria-hidden="true"
        />
      )}

      <div className="relative flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] ${
            isFeatured
              ? 'bg-gold-gradient text-obsidian'
              : 'border border-gold/35 bg-ivory-warm text-gold-deep'
          }`}
        >
          {isFeatured && <Sparkles className="h-3 w-3" aria-hidden="true" />}
          {pkg.badge || (isFeatured ? 'Most Popular' : 'Curated')}
        </span>

        {pkg.isSample && (
          <span
            className={`text-[10px] font-medium uppercase tracking-wider ${
              isFeatured ? 'text-white/45' : 'text-charcoal-soft/75'
            }`}
          >
            Editable in Admin
          </span>
        )}
      </div>

      <h3
        className={`relative mt-6 font-serif text-3xl font-medium sm:text-[34px] ${
          isFeatured ? 'text-white' : 'text-obsidian'
        }`}
      >
        {pkg.title}
      </h3>
      <p
        className={`relative mt-2 text-sm leading-relaxed ${
          isFeatured ? 'text-white/70' : 'text-charcoal-muted'
        }`}
      >
        {pkg.subtitle}
      </p>

      {/* Price Display (Dynamically managed via Studio Admin) */}
      <div
        className={`relative mt-7 border-y py-6 ${
          isFeatured ? 'border-white/15' : 'border-obsidian/10'
        }`}
      >
        {pkg.pricePrefix && (
          <span
            className={`block text-[10px] font-semibold uppercase tracking-[0.24em] ${
              isFeatured ? 'text-gold-light' : 'text-gold-deep'
            }`}
          >
            {pkg.pricePrefix}
          </span>
        )}
        <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
          <span
            className={`font-serif font-semibold ${
              hasNumericPrice ? 'text-4xl sm:text-5xl' : 'text-2xl sm:text-3xl'
            } ${isFeatured ? 'gold-text-gradient' : 'text-obsidian'}`}
          >
            {formattedPrice}
          </span>
          {pkg.originalPrice && pkg.originalPrice > (pkg.price || 0) && (
            <span
              className={`text-sm line-through ${
                isFeatured ? 'text-white/40' : 'text-charcoal-soft'
              }`}
            >
              {pkg.currency || '₹'}
              {pkg.originalPrice.toLocaleString('en-IN')}
            </span>
          )}
        </div>
        {pkg.billingNote && (
          <p
            className={`mt-2 text-xs ${
              isFeatured ? 'text-white/55' : 'text-charcoal-soft'
            }`}
          >
            {pkg.billingNote}
          </p>
        )}
      </div>

      {pkg.duration && (
        <p
          className={`mt-5 text-[11px] font-semibold uppercase tracking-[0.2em] ${
            isFeatured ? 'text-gold-light' : 'text-gold-deep'
          }`}
        >
          {pkg.duration}
        </p>
      )}

      <ul className="mt-4 flex-1 space-y-3 text-sm">
        {(pkg.features || []).map((feature, i) => (
          <li key={i} className="flex items-start gap-3">
            <span
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                isFeatured ? 'bg-gold/20 text-gold-light' : 'bg-gold/15 text-gold-deep'
              }`}
              aria-hidden="true"
            >
              <Check className="h-3 w-3 stroke-[2.5]" />
            </span>
            <span className={isFeatured ? 'text-white/85' : 'text-charcoal-muted'}>
              {feature}
            </span>
          </li>
        ))}
      </ul>

      <div className="relative mt-8">
        <Link
          to={`/booking?package=${encodeURIComponent(pkg.title)}&service=${encodeURIComponent(
            pkg.defaultService || 'Wedding Photography'
          )}`}
          className={`${isFeatured ? 'btn-gold' : 'btn-obsidian'} w-full justify-center`}
        >
          <span>{pkg.ctaLabel || `Book ${pkg.title}`}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        {pkg.idealFor && (
          <p
            className={`mt-3 text-center text-[11px] leading-relaxed ${
              isFeatured ? 'text-white/50' : 'text-charcoal-soft'
            }`}
          >
            Ideal for: {pkg.idealFor}
          </p>
        )}
      </div>
    </motion.article>
  );
}
