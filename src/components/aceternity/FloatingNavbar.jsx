import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { cn } from '../../lib/utils';
import { NAV_LINKS, PROFILE } from '../../data/portfolio';

/**
 * Aceternity UI FloatingNavbar adapted to editorial typography & Obsidian/Blazer-Blue tokens.
 */
export function FloatingNavbar({ activeSection, onNavigate }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (e, id) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate?.(id);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-3 sm:px-8 sm:pt-4 pointer-events-none">
      <nav
        aria-label="Primary navigation"
        className={cn(
          'pointer-events-auto mx-auto flex max-w-[1380px] items-center justify-between rounded-full px-5 py-2.5 transition-all duration-500',
          scrolled
            ? 'border border-blazer/20 bg-obsidian/75 backdrop-blur-xl shadow-[0_12px_40px_rgba(7,8,12,0.55)]'
            : 'border border-white/10 bg-obsidian/35 backdrop-blur-md'
        )}
      >
        {/* Left Wordmark */}
        <a
          href="#hero"
          onClick={(e) => handleLinkClick(e, 'hero')}
          className="group flex items-baseline gap-1 font-sans text-[19px] font-semibold tracking-tight text-paper"
        >
          <span>{PROFILE.wordmark}</span>
          <span
            className="inline-block h-1.5 w-1.5 rounded-full bg-blazer transition-transform duration-300 group-hover:scale-125"
            aria-hidden="true"
          />
        </a>

        {/* Centered Desktop Links with Aceternity active pill */}
        <ul className="hidden md:flex items-center gap-1 rounded-full bg-panel/60 px-2 py-1 border border-white/5">
          {NAV_LINKS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={(e) => handleLinkClick(e, item.id)}
                  className={cn(
                    'relative block rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors',
                    isActive ? 'text-ink font-bold' : 'text-dim hover:text-paper'
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="aceternity-nav-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-full bg-blazer"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </a>
              </li>
            );
          })}
        </ul>

        {/* Right Resume CTA + Mobile Menu Toggle */}
        <div className="flex items-center gap-2">
          <a
            href={PROFILE.resumePath}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-blazer/35 bg-panel/80 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-paper transition-colors hover:border-blazer hover:bg-blazer hover:text-ink"
          >
            <span>Resume</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-panel/80 text-paper"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
            className="pointer-events-auto mx-auto mt-2 max-w-[440px] rounded-2xl border border-blazer/25 bg-obsidian/95 p-4 backdrop-blur-xl md:hidden"
          >
            <ul className="grid grid-cols-2 gap-2">
              {NAV_LINKS.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => handleLinkClick(e, item.id)}
                    className={cn(
                      'block rounded-xl px-3.5 py-2.5 font-mono text-xs uppercase tracking-[0.14em]',
                      activeSection === item.id
                        ? 'bg-blazer text-ink font-bold'
                        : 'bg-panel/80 text-paper/90 hover:bg-panel'
                    )}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
