import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Minus } from 'lucide-react';

export function FaqAccordion({ items = [], dark = false }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="divide-y divide-gold/20 rounded-3xl border border-gold/20 bg-transparent">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={idx} className={dark ? 'bg-obsidian-300/40 first:rounded-t-3xl last:rounded-b-3xl' : 'bg-white/80 first:rounded-t-3xl last:rounded-b-3xl'}>
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? -1 : idx)}
              aria-expanded={isOpen}
              aria-controls={`faq-panel-${idx}`}
              className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors sm:px-8 sm:py-6"
            >
              <span
                className={`font-serif text-lg font-medium sm:text-xl ${
                  dark ? 'text-white' : 'text-obsidian'
                }`}
              >
                {item.q}
              </span>
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                  isOpen
                    ? 'border-gold bg-gold text-obsidian'
                    : dark
                      ? 'border-white/20 text-gold-light'
                      : 'border-obsidian/15 text-obsidian'
                }`}
                aria-hidden="true"
              >
                {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              </span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`faq-panel-${idx}`}
                  role="region"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <p
                    className={`px-6 pb-6 text-sm leading-relaxed sm:px-8 sm:pb-7 ${
                      dark ? 'text-white/70' : 'text-charcoal-muted'
                    }`}
                  >
                    {item.a}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
