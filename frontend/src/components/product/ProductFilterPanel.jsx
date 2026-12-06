import React, { useState, useEffect } from 'react';
import api from '../../api/api';
import { displayCategoryLabel } from '../../utils/categoryLabel';
import { PRICE_FILTER_MAX } from '../../utils/productFilters';

const MAX_PRICE = PRICE_FILTER_MAX;

export default function ProductFilterPanel({ filters, onFilterChange, onClearFilters }) {
  const [categories, setCategories] = useState([]);
  const [categoriesLoaded, setCategoriesLoaded] = useState(false);
  // Mobile: filters collapse behind a toggle so products are visible first
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.get('/categories');
        if (!cancelled && Array.isArray(res.data)) {
          setCategories(res.data);
        }
      } catch {
        if (!cancelled) setCategories([]);
      } finally {
        if (!cancelled) setCategoriesLoaded(true);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const handleCategoryChange = (catName) => {
    let newCats = [...filters.categories];
    if (newCats.includes(catName)) {
      newCats = newCats.filter((c) => c !== catName);
    } else {
      newCats.push(catName);
    }
    onFilterChange({ ...filters, categories: newCats });
  };

  const activeCount =
    filters.categories.length + (filters.customizableOnly ? 1 : 0) + (filters.maxPrice < MAX_PRICE ? 1 : 0);
  const priceLabel = filters.maxPrice >= MAX_PRICE ? `LKR ${MAX_PRICE.toLocaleString()}+` : `LKR ${filters.maxPrice.toLocaleString()}`;

  return (
    <aside className="filter-panel md:sticky md:top-24 md:min-w-[260px] md:self-start" style={{ padding: '20px 24px', background: 'var(--page-gold-light)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
      <div className="flex-between" style={{ gap: '0.75rem' }}>
        <button
          type="button"
          className="md:hidden flex items-center gap-2 font-semibold text-lg"
          aria-expanded={mobileOpen}
          aria-controls="product-filter-body"
          onClick={() => setMobileOpen((o) => !o)}
        >
          <span className="material-symbols-outlined" aria-hidden>tune</span>
          Filters
          {activeCount > 0 && (
            <span className="min-w-5 h-5 px-1.5 rounded-full bg-primary text-white text-xs font-bold inline-flex items-center justify-center">{activeCount}</span>
          )}
          <span className={`material-symbols-outlined transition-transform ${mobileOpen ? 'rotate-180' : ''}`} aria-hidden>expand_more</span>
        </button>
        <h3 className="hidden md:block" style={{ fontSize: '1.25rem', fontWeight: '600', margin: 0 }}>Filters</h3>
        {activeCount > 0 && (
          <button type="button" className="btn-ghost" onClick={onClearFilters} style={{ fontSize: '0.85rem', padding: '4px 8px' }}>
            Clear all
          </button>
        )}
      </div>

      <div id="product-filter-body" className={`${mobileOpen ? 'block' : 'hidden'} md:block`} style={{ marginTop: '1.5rem' }}>
        <div className="filter-group" style={{ marginBottom: '1.5rem' }}>
          <h4 style={{ fontSize: '1rem', marginBottom: '0.75rem', fontWeight: '500', color: 'var(--text-secondary)' }}>Category</h4>
          {!categoriesLoaded ? (
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Loading categories…</p>
          ) : categories.length === 0 ? (
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Categories unavailable right now.</p>
          ) : (
            categories.map((cat) => {
              const name = cat.name;
              return (
                <label key={cat.id || cat._id || name} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', cursor: 'pointer', fontSize: '0.95rem' }}>
                  <input
                    type="checkbox"
                    checked={filters.categories.includes(name)}
                    onChange={() => handleCategoryChange(name)}
                    style={{ width: '18px', height: '18px', accentColor: 'var(--primary)' }}
                  />
                  {displayCategoryLabel(name)}
                </label>
              );
            })
          )}
        </div>

        <div className="filter-group" style={{ marginBottom: '1.5rem' }}>
          <h4 style={{ fontSize: '1rem', marginBottom: '0.75rem', fontWeight: '500', color: 'var(--text-secondary)' }}>Options</h4>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.95rem' }}>
            <input
              type="checkbox"
              checked={filters.customizableOnly}
              onChange={(e) => onFilterChange({ ...filters, customizableOnly: e.target.checked })}
              style={{ width: '18px', height: '18px', accentColor: 'var(--primary)' }}
            />
            Customizable only
          </label>
        </div>

        <div className="filter-group">
          <div className="flex-between" style={{ marginBottom: '0.75rem' }}>
            <h4 id="max-price-label" style={{ fontSize: '1rem', margin: 0, fontWeight: '500', color: 'var(--text-secondary)' }}>Max Price</h4>
            <span style={{ fontSize: '0.9rem', color: 'var(--gold-muted)', fontWeight: '600' }}>
              {priceLabel}
            </span>
          </div>
          <input
            type="range"
            min="1000"
            max={MAX_PRICE}
            step="500"
            value={filters.maxPrice}
            aria-labelledby="max-price-label"
            aria-valuetext={priceLabel}
            onChange={(e) => onFilterChange({ ...filters, maxPrice: parseInt(e.target.value, 10) })}
            style={{ width: '100%', accentColor: 'var(--primary)', cursor: 'pointer' }}
          />
          <div className="flex-between" style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            <span>LKR 1,000</span>
            <span>Any price</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
