import { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useLocation } from 'react-router';

const NAV_LINKS = [
  { name: 'Work', path: '/work' },
  { name: 'Research', path: '/research' },
  { name: 'Experience', path: '/experience' },
  { name: 'Writing', path: '/writing' },
  { name: 'About', path: '/about' },
] as const;

export function Navigation() {
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isDark, setIsDark] = useState(
    () => document.documentElement.getAttribute('data-theme') === 'dark'
  );
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Focus trap and Escape handling for mobile menu
  useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        toggleRef.current?.focus();
      }

      if (e.key === 'Tab' && menuRef.current) {
        const focusable = menuRef.current.querySelectorAll<HTMLElement>(
          'a, button'
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  const toggleTheme = useCallback(() => {
    const next = isDark ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    document.documentElement.classList.toggle('dark', next === 'dark');
    localStorage.setItem('al-theme', next);
    setIsDark(!isDark);
  }, [isDark]);

  const isActive = (path: string) => {
    if (path === '/work') return pathname === '/work' || pathname.startsWith('/work/');
    return pathname === path;
  };

  return (
    <nav
      className="sticky top-0 z-50 border-b"
      style={{
        background: isDark ? 'rgba(12, 11, 15, 0.85)' : 'rgba(247, 246, 242, 0.85)',
        backdropFilter: 'blur(12px)',
        borderColor: 'var(--border-custom)',
      }}
      aria-label="Main navigation"
    >
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
        {/* Logo / Name */}
        <Link
          to="/"
          className="font-display text-lg font-bold tracking-tight"
          style={{ color: 'var(--text)' }}
        >
          Anurag Pandey
        </Link>

        {/* Desktop nav */}
        <div className="hidden items-center gap-6 text-sm font-medium md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className="transition-colors"
              style={{
                color: isActive(link.path) ? 'var(--accent-teal)' : 'var(--muted-custom)',
              }}
              onMouseEnter={(e) => {
                if (!isActive(link.path)) e.currentTarget.style.color = 'var(--text)';
              }}
              onMouseLeave={(e) => {
                if (!isActive(link.path)) e.currentTarget.style.color = 'var(--muted-custom)';
              }}
            >
              {link.name}
            </Link>
          ))}

          <a
            href="/resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors"
            style={{ color: 'var(--muted-custom)' }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text)')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--muted-custom)')}
          >
            Résumé
          </a>

          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="rounded p-1.5 transition-colors"
            style={{ color: 'var(--muted-custom)' }}
          >
            {isDark ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="5" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" /><line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" /><line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" /><line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>

          {/* Contact CTA */}
          <a
            href="mailto:anuragpandey2796@gmail.com"
            className="rounded-md px-4 py-2 text-sm font-medium text-white transition-colors"
            style={{ background: 'var(--accent-teal)' }}
          >
            Contact
          </a>
        </div>

        {/* Mobile toggle */}
        <div className="flex items-center gap-3 md:hidden">
          <button
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="rounded p-1.5"
            style={{ color: 'var(--muted-custom)' }}
          >
            {isDark ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" /></svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>
            )}
          </button>
          <button
            ref={toggleRef}
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label="Toggle navigation menu"
            className="rounded p-1.5"
            style={{ color: 'var(--text)' }}
          >
            {mobileOpen ? (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18M6 6l12 12" /></svg>
            ) : (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6h16M4 12h16M4 18h10" /></svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div
          id="mobile-menu"
          ref={menuRef}
          className="border-t px-6 py-4 md:hidden"
          style={{
            background: 'var(--bg)',
            borderColor: 'var(--border-custom)',
          }}
          role="menu"
        >
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                role="menuitem"
                className="rounded-md px-3 py-2 text-base font-medium"
                style={{
                  color: isActive(link.path) ? 'var(--accent-teal)' : 'var(--text)',
                  background: isActive(link.path) ? 'var(--surface)' : 'transparent',
                }}
              >
                {link.name}
              </Link>
            ))}
            <a
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              role="menuitem"
              className="rounded-md px-3 py-2 text-base font-medium"
              style={{ color: 'var(--text)' }}
            >
              Résumé ↗
            </a>
            <a
              href="mailto:anuragpandey2796@gmail.com"
              role="menuitem"
              className="mt-2 rounded-md px-3 py-2 text-center text-sm font-medium text-white"
              style={{ background: 'var(--accent-teal)' }}
            >
              Contact Anurag
            </a>
          </div>
        </div>
      )}
    </nav>
  );
}
