import { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import FooterNew from './FooterNew';

function PageFallback() {
  return (
    <div role="status" aria-live="polite" className="flex min-h-[60vh] items-center justify-center gap-2">
      <span className="gm-spinner" style={{ width: 22, height: 22, borderWidth: 2 }} aria-hidden />
      Loading…
    </div>
  );
}

// Storefront pages set their own width; the remaining pages get the shared padding.
const FULL_WIDTH = /^\/($|products|product\/|about-us)/;

export default function Layout() {
  const { pathname } = useLocation();
  return (
    <div className="flex min-h-screen w-full flex-col">
      <a href="#main" className="s-skip">Skip to content</a>
      <Navbar />
      <main id="main" className={`flex-1 ${FULL_WIDTH.test(pathname) ? '' : 'w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12'}`}>
        <Suspense fallback={<PageFallback />}>
          <Outlet />
        </Suspense>
      </main>
      <FooterNew />
    </div>
  );
}
