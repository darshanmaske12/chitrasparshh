import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export function ServiceCard({ service, index = 0 }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, delay: (index % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="group flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-obsidian/8 bg-white shadow-editorial transition-all duration-500 hover:-translate-y-1.5 hover:border-gold/40 hover:shadow-luxury"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-obsidian-200">
        <img
          src={service.image}
          alt={service.title}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-obsidian/55 via-transparent to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-90"
          aria-hidden="true"
        />
        <span className="absolute left-4 top-4 rounded-full border border-white/25 bg-obsidian/55 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-pale backdrop-blur-md">
          {service.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <h3 className="font-serif text-2xl font-medium text-obsidian transition-colors group-hover:text-gold-deep">
          {service.title}
        </h3>
        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-charcoal-muted">
          {service.shortDesc || service.description}
        </p>

        {service.highlights && service.highlights.length > 0 && (
          <ul className="mt-4 space-y-1.5 border-t border-obsidian/8 pt-4 text-xs text-charcoal-soft">
            {service.highlights.slice(0, 3).map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span className="h-1 w-1 rounded-full bg-gold" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-6">
          <Link
            to={`/booking?service=${encodeURIComponent(service.title)}`}
            className="inline-flex w-full items-center justify-between rounded-full border border-obsidian/15 bg-ivory/70 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-obsidian transition-all duration-300 group-hover:border-obsidian group-hover:bg-obsidian group-hover:text-gold-light"
          >
            <span>Book Now</span>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
