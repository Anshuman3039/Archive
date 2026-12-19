import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useBookmarks } from '../../../hooks/useBookmarks';

const NAV_LINKS = [
  { name: 'Home', path: '/' },
  { name: 'Articles', path: '/articles' },
  { name: 'Climate', path: '/climate' },
  { name: 'Saved', path: '/saved' },
  { name: 'About', path: '/about' },
];

export default function Navbar() {
  const location = useLocation();
  const { savedSlugs } = useBookmarks();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const drawerRef = useRef(null);
  const closeButtonRef = useRef(null);
  const menuButtonRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    const currentDrawer = drawerRef.current;
    window.addEventListener('keydown', handleKeyDown);
    const timer = setTimeout(() => closeButtonRef.current?.focus(), 50);

    return () => {
      clearTimeout(timer);
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
      if (currentDrawer) {
        // cleanup
      }
    };
  }, [isMobileMenuOpen]);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 bg-[#E8752A] text-white px-4 py-2 text-xs uppercase tracking-wider font-semibold rounded-sm focus-visible:outline-offset-2"
      >
        Skip to main content
      </a>

      <header
        className={`no-print fixed top-0 left-0 right-0 z-40 transition-[background-color,box-shadow,padding] duration-300 ease-out ${
          isScrolled
            ? 'bg-[#F7F4EE]/95 backdrop-blur-md shadow-sm border-b border-[#171717]/5 py-3'
            : 'bg-[#F7F4EE]/80 backdrop-blur-sm border-b border-[#171717]/5 py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-3 font-serif text-2xl tracking-[0.04em] text-[#171717] hover:opacity-80 transition-opacity focus-visible:outline-[#E8752A]"
            aria-label="Archive homepage"
          >
            <svg viewBox="0 0 96 96" className="w-7 h-7 text-[#B94E14] shrink-0" aria-hidden="true">
              <rect x="24" y="8" width="48" height="6" rx="3" fill="currentColor" fillOpacity="0.35" />
              <rect x="16" y="18" width="64" height="6" rx="3" fill="currentColor" fillOpacity="0.6" />
              <rect x="8" y="30" width="80" height="18" rx="5" fill="currentColor" />
              <path
                fillRule="evenodd"
                fill="currentColor"
                d="M19 52h58a5 5 0 0 1 5 5v26a5 5 0 0 1-5 5H19a5 5 0 0 1-5-5V57a5 5 0 0 1 5-5zM39.5 64h17a3.5 3.5 0 0 1 0 7h-17a3.5 3.5 0 0 1 0-7z"
              />
            </svg>
            <span>Archive</span>
          </Link>

          <nav className="hidden md:flex items-center space-x-8" aria-label="Main navigation">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === '/'}
                className={({ isActive }) =>
                  `text-xs uppercase tracking-[0.2em] font-sans transition-colors duration-200 pb-1 border-b ${
                    isActive
                      ? 'text-[#E8752A] border-[#E8752A] font-semibold'
                      : 'text-[#171717]/80 border-transparent hover:text-[#E8752A]'
                  }`
                }
              >
                {link.path === '/saved' && savedSlugs.length > 0
                  ? `${link.name} (${savedSlugs.length})`
                  : link.name}
              </NavLink>
            ))}
          </nav>

          <button
            ref={menuButtonRef}
            onClick={() => setIsMobileMenuOpen(true)}
            className="md:hidden text-[#171717] p-2 focus-visible:outline-[#E8752A]"
            aria-label="Open navigation menu"
            aria-expanded={isMobileMenuOpen}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </header>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            ref={drawerRef}
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 bg-[#F7F4EE] flex flex-col p-8 md:hidden will-change-transform"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2.5 font-serif text-2xl tracking-[0.04em] text-[#171717]">
                <svg viewBox="0 0 96 96" className="w-6 h-6 text-[#B94E14]" aria-hidden="true">
                  <rect x="24" y="8" width="48" height="6" rx="3" fill="currentColor" fillOpacity="0.35" />
                  <rect x="16" y="18" width="64" height="6" rx="3" fill="currentColor" fillOpacity="0.6" />
                  <rect x="8" y="30" width="80" height="18" rx="5" fill="currentColor" />
                  <path
                    fillRule="evenodd"
                    fill="currentColor"
                    d="M19 52h58a5 5 0 0 1 5 5v26a5 5 0 0 1-5 5H19a5 5 0 0 1-5-5V57a5 5 0 0 1 5-5zM39.5 64h17a3.5 3.5 0 0 1 0 7h-17a3.5 3.5 0 0 1 0-7z"
                  />
                </svg>
                <span>Archive</span>
              </span>
              <button
                ref={closeButtonRef}
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-2 text-[#171717] hover:text-[#E8752A] transition-colors"
                aria-label="Close navigation menu"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <nav className="flex flex-col space-y-6 my-auto pb-12">
              {NAV_LINKS.map((link, idx) => (
                <motion.div
                  key={link.path}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.28, delay: 0.05 + idx * 0.04, ease: [0.22, 1, 0.36, 1] }}
                >
                  <NavLink
                    to={link.path}
                    end={link.path === '/'}
                    className={({ isActive }) =>
                      `block font-serif text-3xl transition-colors py-1 ${
                        isActive ? 'text-[#E8752A]' : 'text-[#171717] hover:text-[#E8752A]'
                      }`
                    }
                  >
                    {link.path === '/saved' && savedSlugs.length > 0
                      ? `${link.name} (${savedSlugs.length})`
                      : link.name}
                  </NavLink>
                </motion.div>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
