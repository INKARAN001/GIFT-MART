import { useEffect } from 'react';

/**
 * Fades in every `[data-reveal]` element under <html> as it scrolls into view.
 * Re-scans when `dep` changes (pass the route pathname) and watches for elements
 * added later (e.g. after data loads).
 */
export default function useRevealOnScroll(dep) {
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const root = document.documentElement;
    root.classList.add('gm-reveal-ready');

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );

    const observeAll = () => {
      document.querySelectorAll('[data-reveal]:not(.is-visible)').forEach((el) => io.observe(el));
    };
    observeAll();

    const mo = new MutationObserver(observeAll);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [dep]);
}
