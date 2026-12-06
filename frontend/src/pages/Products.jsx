import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api/api';
import ProductSearchBar from '../components/product/ProductSearchBar';
import ProductFilterPanel from '../components/product/ProductFilterPanel';
import ProductGrid from '../components/product/ProductGrid';
import EmptyResultsState from '../components/product/EmptyResultsState';
import ResultsSummary from '../components/product/ResultsSummary';
import Pagination from '../components/product/Pagination';
import { mockProducts } from '../data/mockProducts';
import { filterMockProducts, PRICE_FILTER_MAX } from '../utils/productFilters';
import { displayCategoryLabel } from '../utils/categoryLabel';

const PAGE_SIZE = 12;

function ProductGridSkeleton({ count = 8 }) {
    return (
        <div className="gm-product-grid" aria-hidden>
            {Array.from({ length: count }, (_, i) => (
                <div
                    key={i}
                    className="gm-card-surface"
                    style={{ padding: 0, overflow: 'hidden', border: 'none' }}
                >
                    <div className="gm-skeleton" style={{ height: 200, width: '100%', borderRadius: 0 }} />
                    <div style={{ padding: '1rem 1.1rem 1.25rem' }}>
                        <div className="gm-skeleton" style={{ height: 20, width: '75%', marginBottom: '0.65rem' }} />
                        <div className="gm-skeleton" style={{ height: 14, width: '40%', marginBottom: '0.75rem' }} />
                        <div className="gm-skeleton" style={{ height: 36, width: '100%', borderRadius: 10 }} />
                    </div>
                </div>
            ))}
        </div>
    );
}

function shuffleArray(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

const ALL_MOCK_SHUFFLED = shuffleArray(mockProducts);

export default function Products() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [expandedProductId, setExpandedProductId] = useState(null);
    const [searchParams, setSearchParams] = useSearchParams();
    const urlQuery = searchParams.get('q') || '';
    const [searchTerm, setSearchTerm] = useState(urlQuery);
    const [filters, setFilters] = useState({
        categories: [],
        customizableOnly: false,
        maxPrice: PRICE_FILTER_MAX
    });
    const [shopCategories, setShopCategories] = useState([]);
    const [categoriesLoaded, setCategoriesLoaded] = useState(false);

    // Navbar search navigates here with ?q=… — keep the search box in sync with the URL
    useEffect(() => {
        if (urlQuery) setSearchTerm(urlQuery);
    }, [urlQuery]);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const res = await api.get('/categories');
                if (!cancelled && Array.isArray(res.data)) setShopCategories(res.data);
            } catch {
                if (!cancelled) setShopCategories([]);
            } finally {
                if (!cancelled) setCategoriesLoaded(true);
            }
        })();
        return () => { cancelled = true; };
    }, []);

    const handleSearchChange = (term) => {
        setSearchTerm(term);
        // Once the user edits the search box, drop the stale ?q= from the URL
        if (searchParams.has('q')) {
            const next = new URLSearchParams(searchParams);
            next.delete('q');
            setSearchParams(next, { replace: true });
        }
    };
    
    const handleFilterChange = (newFilters) => setFilters(newFilters);
    
    const handleClearFilters = () => {
        handleSearchChange('');
        setFilters({ categories: [], customizableOnly: false, maxPrice: PRICE_FILTER_MAX });
    };

    // Live backend connection using the dynamic MongoDB filters
    useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);
            try {
                const params = new URLSearchParams();
                
                if (searchTerm.trim()) {
                    params.append('keyword', searchTerm.trim());
                }
                
                if (filters.categories.length > 0) {
                    filters.categories.forEach((cat) => params.append('categories', cat));
                }
                
                if (filters.customizableOnly) {
                    params.append('customizable', true);
                }
                
                if (filters.maxPrice != null && filters.maxPrice < PRICE_FILTER_MAX) {
                    params.append('maxPrice', filters.maxPrice);
                }
                
                params.append('size', 100); // Set high limit for single flat page query 
                
                const res = await api.get(`/products/search?${params.toString()}`);
                const raw = res.data.content || [];
                const fetched = raw.map(p => ({
                    ...p,
                    id: p._id || p.id,
                    shortDescription: p.description,
                    image: p.image || p.imageUrl
                }));
                setProducts(fetched);
            } catch (error) {
                console.error('Failed to fetch filtered products from database', error);
                setProducts(filterMockProducts(ALL_MOCK_SHUFFLED, searchTerm, filters));
            } finally {
                setLoading(false);
            }
        };

        // Network debounce
        const timerId = setTimeout(() => {
            fetchProducts();
        }, 300);

        return () => clearTimeout(timerId);
    }, [searchTerm, filters]);

    const totalResults = products.length;
    const totalPages = Math.max(1, Math.ceil(totalResults / PAGE_SIZE));
    const currentPage = Math.min(page, totalPages);
    const paginatedProducts = useMemo(
        () => products.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
        [products, currentPage]
    );

    useEffect(() => setPage(1), [searchTerm, filters]);

    useEffect(() => {
        setExpandedProductId(null);
    }, [searchTerm, filters, currentPage]);

    const handleProductCardClick = (product) => {
        const id = product._id || product.id;
        if (id == null) return;
        setExpandedProductId((prev) => (prev != null && String(prev) === String(id) ? null : id));
    };

    return (
        <div style={{ minHeight: '100vh' }}>
            <div className="relative">
                <img
                    src="/product-banner.png"
                    alt="Our Premium Collection"
                    style={{
                        width: '100%',
                        height: 'auto',
                        display: 'block',
                        verticalAlign: 'top',
                    }}
                />
                <span className="overlay-hero-label" style={{ top: '1.5rem', left: '1.5rem' }}>Trending Gifts</span>
                <p className="absolute bottom-4 left-0 right-0 text-center text-white font-semibold text-sm uppercase tracking-[0.2em] drop-shadow-md z-10">Premium Collection</p>
            </div>
            <div style={{ width: '100%', maxWidth: '1400px', margin: '0 auto', padding: '40px 0 60px' }}>
            <header style={{ marginBottom: '40px', textAlign: 'center' }}>
                <span className="section-label">Handpicked for You</span>
                <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '16px', color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
                    Our Premium Collection
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto 32px' }}>
                    Discover the perfect gift from our handpicked selection of luxury boxes, exquisite bouquets, and classic frames.
                </p>

                <div style={{ 
                    display: 'flex', 
                    justifyContent: 'center', 
                    gap: '16px', 
                    marginBottom: '32px', 
                    flexWrap: 'wrap' 
                }}>
                    {!categoriesLoaded ? (
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Loading collections…</span>
                    ) : shopCategories.length === 0 ? null : (
                        shopCategories.map((cat) => (
                            <Link
                                key={cat.id || cat._id || cat.slug}
                                to={`/products/${cat.slug || 'uncategorized'}`}
                                className="category-link-btn"
                            >
                                {displayCategoryLabel(cat.name)}
                            </Link>
                        ))
                    )}
                </div>

                <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <ProductSearchBar searchTerm={searchTerm} onSearchChange={handleSearchChange} />
                </div>
            </header>

            <div style={{ display: 'flex', gap: '32px', flexDirection: 'column' }} className="products-layout-wrapper">
                <style>{`
                    @media (min-width: 768px) {
                        .products-layout-wrapper {
                            flex-direction: row !important;
                        }
                    }
                    .category-link-btn {
                        padding: 10px 24px;
                        border-radius: 30px;
                        background: var(--surface-light);
                        border: 1px solid var(--border-color);
                        color: var(--text-primary);
                        text-decoration: none;
                        font-weight: 500;
                        transition: all 0.3s ease;
                    }
                    .category-link-btn:hover {
                        background: var(--primary-color);
                        color: white;
                        border-color: var(--primary-color);
                        transform: translateY(-2px);
                        box-shadow: 0 4px 12px rgba(0,0,0,0.1);
                    }
                `}</style>
                
                <div style={{ flex: '0 0 auto' }}>
                    <ProductFilterPanel 
                        filters={filters} 
                        onFilterChange={handleFilterChange} 
                        onClearFilters={handleClearFilters} 
                    />
                </div>

                <div style={{ flex: '1', display: 'flex', flexDirection: 'column' }}>
                    <ResultsSummary totalResults={loading ? 0 : totalResults} searchTerm={searchTerm} />
                    
                    {loading ? (
                        <div aria-busy="true" aria-live="polite">
                            <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                                <span className="gm-spinner" style={{ width: 20, height: 20, borderWidth: 2 }} aria-hidden />
                                Loading products…
                            </p>
                            <ProductGridSkeleton count={8} />
                        </div>
                    ) : products.length > 0 ? (
                        <>
                            <ProductGrid
                                products={paginatedProducts}
                                expandedProductId={expandedProductId}
                                onProductClick={handleProductCardClick}
                            />
                            <Pagination
                                currentPage={currentPage}
                                totalPages={totalPages}
                                totalResults={totalResults}
                                pageSize={PAGE_SIZE}
                                onPageChange={setPage}
                            />
                        </>
                    ) : (
                        <EmptyResultsState onClearFilters={handleClearFilters} searchTerm={searchTerm} />
                    )}
                </div>
            </div>
            </div>
        </div>
    );
}
