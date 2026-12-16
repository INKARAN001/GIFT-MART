import { useEffect, useState } from 'react';
import api from '../api/api';
import { CATEGORY_FALLBACK, categoryDetails } from '../data/shopCategories';

/** Categories from the API with our own photos and copy filled in. Starts with the built-in list so nothing jumps. */
export default function useCategories() {
  const [categories, setCategories] = useState(CATEGORY_FALLBACK);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    let cancelled = false;
    api.get('/categories')
      .then((res) => {
        if (cancelled || !Array.isArray(res.data) || res.data.length === 0) return;
        const merged = res.data.map((c) => {
          const own = categoryDetails(c.slug);
          return { ...c, image: c.image || own?.image || '/placeholder-gift.svg', text: own?.text || c.description || c.tagline || '' };
        });
        const order = (c) => {
          const i = CATEGORY_FALLBACK.findIndex((f) => f.slug === c.slug);
          return i === -1 ? CATEGORY_FALLBACK.length : i;
        };
        setCategories(merged.sort((a, b) => order(a) - order(b)));
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoaded(true); });
    return () => { cancelled = true; };
  }, []);
  return { categories, loaded };
}
