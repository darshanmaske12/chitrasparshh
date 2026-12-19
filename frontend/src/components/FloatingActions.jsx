import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, MessageCircle } from 'lucide-react';
import { useSiteSettings } from '../hooks/useSiteSettings';
import { useScrollProgress } from '../hooks/useScrollProgress';
import { buildWhatsAppUrl, formatQuickWhatsAppMessage } from '../utils/whatsapp';

export function FloatingActions() {
  const { settings } = useSiteSettings();
  const { progress, scrollY } = useScrollProgress();
  const [hovered, setHovered] = useState(false);

  const showTop = scrollY > 420;
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    formatQuickWhatsAppMessage('Photography & Booking Inquiry')
  );

  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3 sm:bottom-7 sm:right-7">
      {/* Back to top with progress ring */}
      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.7, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.7, y: 12 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Scroll back to top"
            className="relative flex h-12 w-12 items-center justify-center rounded-full bg-obsidian/90 text-gold-light shadow-luxury backdrop-blur-md transition-transform hover:-translate-y-1 hover:text-white"
          >
            <svg className="absolute inset-0 -rotate-90" viewBox="0 0 48 48" aria-hidden="true">
              <circle
                cx="24"
                cy="24"
                r={radius}
                fill="none"
                stroke="rgba(214,167,70,0.22)"
                strokeWidth="2"
              />
              <circle
                cx="24"
                cy="24"
                r={radius}
                fill="none"
                stroke="#D6A746"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
              />
            </svg>
            <ArrowUp className="h-4 w-4" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Floating WhatsApp CTA */}
      <div
        className="relative flex items-center"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <AnimatePresence>
          {hovered && (
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="pointer-events-none mr-3 hidden whitespace-nowrap rounded-full border border-gold/30 bg-obsidian/95 px-4 py-2 text-xs font-medium text-white shadow-glass-dark backdrop-blur-md sm:block"
            >
              WhatsApp {settings.ownerName}
              <span className="ml-2 text-gold-light">• Quick chat (not saved online)</span>
            </motion.div>
          )}
        </AnimatePresence>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open WhatsApp chat with चित्रस्पर्श (does not save booking inquiry)"
          className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl transition-transform duration-300 hover:scale-105"
        >
          <span
            className="absolute inset-0 animate-pulse-soft rounded-full bg-[#25D366]"
            aria-hidden="true"
          />
          <MessageCircle className="relative h-6 w-6 fill-white/15" />
        </a>
      </div>
    </div>
  );
}
