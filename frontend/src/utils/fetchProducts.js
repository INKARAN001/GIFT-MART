import api from '../api/api';
import { mockProducts } from '../data/mockProducts';
import { filterMockProducts, PRICE_FILTER_MAX } from './productFilters';

const NO_FILTERS = { categories: [], customizableOnly: false, maxPrice: PRICE_FILTER_MAX };

/** Search the catalogue. Falls back to the sample catalogue when the API cannot be reached. */
export async function fetchProducts({ term = '', filters = NO_FILTERS, size = 100 } = {}) {
  const params = new URLSearchParams();
  if (term.trim()) params.append('keyword', term.trim());
  (filters.categories || []).forEach((c) => params.append('categories', c));
  if (filters.customizableOnly) params.append('customizable', true);
  if (filters.maxPrice != null && filters.maxPrice < PRICE_FILTER_MAX) params.append('maxPrice', filters.maxPrice);
  params.append('size', size);
  try {
    const res = await api.get(`/products/search?${params}`);
    if (!Array.isArray(res.data?.content)) throw new Error('Unexpected response from /products/search');
    return res.data.content.map((p) => ({ ...p, id: p._id || p.id, image: p.image || p.imageUrl }));
  } catch (error) {
    console.warn('Product API not reachable, showing the sample catalogue.', error.message);
    return filterMockProducts(mockProducts, term, filters).slice(0, size);
  }
}
