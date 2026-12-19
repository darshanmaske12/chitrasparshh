import { motion } from 'framer-motion';

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'center', // 'center' | 'left'
  theme = 'light', // 'light' (ivory bg) | 'dark' (obsidian bg)
  className = '',
}) {
  const isDark = theme === 'dark';
  const alignClass = align === 'center' ? 'text-center items-center mx-auto' : 'text-left items-start';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className={`flex max-w-3xl flex-col ${alignClass} ${className}`}
    >
      {eyebrow && (
        <span
          className={`mb-3 inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] ${
            isDark ? 'text-gold-light' : 'text-gold-deep'
          }`}
        >
          <span className="h-px w-8 bg-gold/70" aria-hidden="true" />
          {eyebrow}
          {align === 'center' && <span className="h-px w-8 bg-gold/70" aria-hidden="true" />}
        </span>
      )}
      <h2
        className={`font-serif text-3xl font-medium leading-[1.12] tracking-tight sm:text-4xl lg:text-5xl ${
          isDark ? 'text-white' : 'text-obsidian'
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={`mt-4 max-w-2xl text-sm leading-relaxed sm:text-base ${
            isDark ? 'text-white/70' : 'text-charcoal-muted'
          }`}
        >
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}
