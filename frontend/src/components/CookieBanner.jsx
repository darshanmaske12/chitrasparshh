import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ShieldCheck, X } from 'lucide-react';

const STORAGE_KEY = 'cs_cookie_consent_v1';

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        const timer = setTimeout(() => setVisible(true), 1200);
        return () => clearTimeout(timer);
      }
    } catch {
      // Ignore storage errors in private browsing
    }
    return undefined;
  }, []);

  function respond(choice) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ choice, at: new Date().toISOString() }));
    } catch {
      // Ignore
    }
    setVisible(false);
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          role="dialog"
          aria-live="polite"
          aria-label="Cookie and privacy consent"
          className="fixed bottom-4 left-4 right-4 z-50 max-w-md rounded-2xl border border-gold/25 bg-obsidian/95 p-5 text-white shadow-glass-dark backdrop-blur-xl sm:bottom-6 sm:left-6"
        >
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
            <div className="flex-1">
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-sm font-semibold tracking-wide text-white">
                  Privacy &amp; Cookie Notice
                </h2>
                <button
                  type="button"
                  onClick={() => respond('essential')}
                  aria-label="Dismiss cookie notice"
                  className="text-white/50 transition-colors hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-white/65">
                We use essential cookies to keep our booking experience smooth and secure. Read how
                your inquiry details are handled in our{' '}
                <Link
                  to="/privacy-policy"
                  className="font-medium text-gold-light underline underline-offset-2 hover:text-white"
                >
                  Privacy Policy
                </Link>
                .
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => respond('all')}
                  className="btn-gold !px-4 !py-2 !text-[10px]"
                >
                  Accept All
                </button>
                <button
                  type="button"
                  onClick={() => respond('essential')}
                  className="rounded-full border border-white/20 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/80 transition-colors hover:border-gold/50 hover:text-white"
                >
                  Essential Only
                </button>
              </div>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
