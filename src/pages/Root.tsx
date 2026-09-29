import { Outlet, useLocation } from 'react-router';
import { useEffect } from 'react';
import { Navigation } from '../components/Navigation';

export function Root() {
  const { pathname } = useLocation();

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      {/* Skip link for keyboard navigation */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Navigation />

      <main id="main-content" className="mx-auto" style={{ maxWidth: 'var(--max-width)' }}>
        <Outlet />
      </main>

      <footer
        className="border-t py-10 text-center text-sm"
        style={{ borderColor: 'var(--border-custom)', color: 'var(--muted-custom)' }}
      >
        <div className="mx-auto max-w-5xl px-6">
          <p>&copy; {new Date().getFullYear()} Anurag Pandey. All rights reserved.</p>
        </div>
      </footer>
    </>
  );
}
