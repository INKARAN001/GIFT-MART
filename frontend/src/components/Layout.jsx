import { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import FooterNew from './FooterNew';
import useRevealOnScroll from '../hooks/useRevealOnScroll';

function PageFallback() {
  return (
    <div role="status" aria-live="polite" className="flex min-h-[50vh] items-center justify-center gap-2 text-slate-500 dark:text-slate-400">
      <span className="gm-spinner" style={{ width: 22, height: 22, borderWidth: 2 }} aria-hidden />
      Loading…
    </div>
  );
}

export default function Layout() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  useRevealOnScroll(pathname);

  return (
    <div
      // bg-fixed only from md up: fixed backgrounds are janky/ignored on mobile browsers
      className="relative flex min-h-screen w-full flex-col overflow-x-hidden font-display text-slate-900 dark:text-slate-100 transition-colors duration-300 bg-center bg-no-repeat md:bg-fixed"
      style={{
        backgroundImage: "url('/Untitled%20design.png')",
        backgroundSize: 'cover',
      }}
    >
      {/* Overlay so content stays readable (darker in dark mode) */}
      <div className="fixed inset-0 bg-background-light/70 dark:bg-background-dark/90 pointer-events-none z-0 transition-colors duration-300" aria-hidden />
      <div className="relative z-10 flex min-h-screen w-full flex-col">
        <Navbar />
        <main className="flex-1">
          {/* Navbar/footer stay put while a lazily loaded page downloads */}
          <Suspense fallback={<PageFallback />}>
            {isHome ? (
              <div key={pathname} className="gm-page-enter"><Outlet /></div>
            ) : (
              <div key={pathname} className="gm-page-enter w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
                <Outlet />
              </div>
            )}
          </Suspense>
        </main>
        <FooterNew />
      </div>
    </div>
  );
}
