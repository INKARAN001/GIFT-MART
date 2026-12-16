import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ProductGrid, { ProductGridSkeleton } from '../components/product/ProductGrid';
import Pagination from '../components/product/Pagination';
import CategoryTabs from '../components/product/CategoryTabs';
import { PRICE_FILTER_MAX } from '../utils/productFilters';
import { mixCategories } from '../utils/mixCategories';
import { fetchProducts } from '../utils/fetchProducts';

const PAGE_SIZE = 12;
const SORTS = {
  featured: null,
  low: (a, b) => (a.price || 0) - (b.price || 0),
  high: (a, b) => (b.price || 0) - (a.price || 0),
};

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') || '';
  const [term, setTerm] = useState(urlQuery);
  const [customizableOnly, setCustomizableOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState(PRICE_FILTER_MAX);
  const [sort, setSort] = useState('featured');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  // The header search lands here with ?q=…
  useEffect(() => { if (urlQuery) setTerm(urlQuery); }, [urlQuery]);

  const changeTerm = (value) => {
    setTerm(value);
    if (searchParams.has('q')) setSearchParams({}, { replace: true });
  };
  const clearFilters = () => { changeTerm(''); setCustomizableOnly(false); setMaxPrice(PRICE_FILTER_MAX); };

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      const list = await fetchProducts({ term, filters: { categories: [], customizableOnly, maxPrice } });
      if (cancelled) return;
      setProducts(list);
      setPage(1);
      setLoading(false);
    }, 250);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [term, customizableOnly, maxPrice]);

  const sorted = useMemo(() => (SORTS[sort] ? [...products].sort(SORTS[sort]) : mixCategories(products)), [products, sort]);
  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const priceLabel = maxPrice >= PRICE_FILTER_MAX ? 'Any price' : `LKR ${maxPrice.toLocaleString()}`;
  const filtered = Boolean(term.trim()) || customizableOnly || maxPrice < PRICE_FILTER_MAX;

  return (
    <div className="s-wrap s-page s-shop">
      <h1 className="s-display">All gifts</h1>
      <CategoryTabs />

      <div className="s-bar">
        <div className="s-search">
          <span className="material-symbols-outlined" aria-hidden>search</span>
          <input type="search" aria-label="Search gifts" placeholder="Try rose, song or chocolate" value={term} onChange={(e) => changeTerm(e.target.value)} />
        </div>
        <label><input type="checkbox" checked={customizableOnly} onChange={(e) => setCustomizableOnly(e.target.checked)} />Can be personalised</label>
        <label>
          Up to
          <input type="range" min="1000" max={PRICE_FILTER_MAX} step="500" value={maxPrice} aria-label="Highest price" aria-valuetext={priceLabel} onChange={(e) => setMaxPrice(Number(e.target.value))} />
          <output>{priceLabel}</output>
        </label>
        <label>
          Sort
          <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }}>
            <option value="featured">Featured</option>
            <option value="low">Price, low to high</option>
            <option value="high">Price, high to low</option>
          </select>
        </label>
      </div>

      {loading ? (
        <ProductGridSkeleton four />
      ) : sorted.length === 0 ? (
        <div className="s-empty" role="status">
          <h2 className="s-display">Nothing matches that</h2>
          <p className="s-lede">Try a shorter word, or raise the price limit.</p>
          {filtered ? <button type="button" className="s-btn" onClick={clearFilters}>Clear filters</button> : <Link to="/" className="s-btn">Back to home</Link>}
        </div>
      ) : (
        <>
          <p role="status" className="flex flex-wrap gap-x-4">
            <span>{sorted.length} gift{sorted.length === 1 ? '' : 's'}{term.trim() && ` for “${term.trim()}”`}</span>
            {filtered && <button type="button" className="s-link" onClick={clearFilters}>Clear filters</button>}
          </p>
          <ProductGrid products={sorted.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)} four />
          <Pagination currentPage={current} totalPages={totalPages} totalResults={sorted.length} pageSize={PAGE_SIZE} onPageChange={(p) => { setPage(p); window.scrollTo({ top: 0 }); }} />
        </>
      )}
    </div>
  );
}
