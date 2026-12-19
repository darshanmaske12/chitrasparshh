import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, Phone, Calendar } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useSiteSettings } from '../hooks/useSiteSettings';
import { useScrollProgress } from '../hooks/useScrollProgress';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/packages', label: 'Packages' },
  { to: '/reviews', label: 'Reviews' },
  { to: '/blog', label: 'Blog' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { settings } = useSiteSettings();
  const { progress, scrollY } = useScrollProgress();
  const location = useLocation();

  const isHome = location.pathname === '/';
  const isScrolled = scrollY > 40;
  const useDarkHeader = isScrolled || !isHome || mobileOpen;

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-gold focus:px-5 focus:py-2.5 focus:text-xs focus:font-semibold focus:uppercase focus:tracking-wider focus:text-obsidian"
      >
        Skip to main content
      </a>

      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          useDarkHeader
            ? 'border-b border-gold/15 bg-obsidian/92 shadow-glass-dark backdrop-blur-xl'
            : 'bg-gradient-to-b from-obsidian/80 via-obsidian/35 to-transparent'
        }`}
      >
        {/* Scroll Progress Indicator */}
        <div
          className="h-[2px] w-full origin-left bg-gold-gradient transition-transform duration-100"
          style={{ transform: `scaleX(${progress / 100})` }}
          aria-hidden="true"
        />

        <div className="container-luxury flex h-20 items-center justify-between gap-4">
          <Link to="/" aria-label="चित्रस्पर्श Home" className="shrink-0 focus-visible:rounded-lg">
            <BrandLogo variant="light" size="sm" showTagline={true} animated={isHome && !isScrolled} />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `relative rounded-full px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors duration-200 ${
                    isActive ? 'text-gold-light' : 'text-white/80 hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {link.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-dot"
                        className="absolute inset-x-3.5 -bottom-0.5 h-[1.5px] rounded-full bg-gold-gradient"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right CTA */}
          <div className="hidden items-center gap-3 lg:flex">
            <a
              href={`tel:${settings.phone}`}
              className="hidden items-center gap-2 text-xs font-medium tracking-wider text-white/75 transition-colors hover:text-gold-light xl:inline-flex"
            >
              <Phone className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              {settings.phone}
            </a>
            <Link to="/booking" className="btn-gold !px-5 !py-2.5">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              Book Shoot
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-gold/30 bg-obsidian/50 text-white transition-colors hover:border-gold hover:text-gold-light lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              id="mobile-navigation"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-gold/15 bg-obsidian/98 backdrop-blur-xl lg:hidden"
            >
              <nav
                className="container-luxury flex max-h-[calc(100vh-5rem)] flex-col gap-1 overflow-y-auto py-6"
                aria-label="Mobile navigation"
              >
                {NAV_LINKS.map((link, idx) => (
                  <motion.div
                    key={link.to}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.03 }}
                  >
                    <NavLink
                      to={link.to}
                      end={link.to === '/'}
                      className={({ isActive }) =>
                        `flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium uppercase tracking-[0.18em] transition-colors ${
                          isActive
                            ? 'bg-gold/15 text-gold-light'
                            : 'text-white/85 hover:bg-white/5 hover:text-white'
                        }`
                      }
                    >
                      <span>{link.label}</span>
                      <span className="h-1 w-1 rounded-full bg-gold/60" aria-hidden="true" />
                    </NavLink>
                  </motion.div>
                ))}

                <div className="editorial-divider my-4" />

                <div className="flex flex-col gap-3 px-2">
                  <Link to="/booking" className="btn-gold w-full justify-center">
                    <Calendar className="h-4 w-4" aria-hidden="true" />
                    Book Your Shoot
                  </Link>
                  <a
                    href={`tel:${settings.phone}`}
                    className="btn-outline-gold w-full justify-center"
                  >
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    Call {settings.phone}
                  </a>
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
