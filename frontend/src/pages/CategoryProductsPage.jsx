import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import ProductGrid, { ProductGridSkeleton } from '../components/product/ProductGrid';
import Pagination from '../components/product/Pagination';
import CategoryTabs from '../components/product/CategoryTabs';
import useCategories from '../hooks/useCategories';
import { fetchProducts } from '../utils/fetchProducts';
import { displayCategoryLabel } from '../utils/categoryLabel';

const PAGE_SIZE = 12;

export default function CategoryProductsPage() {
  const slug = (useParams().categorySlug || '').toLowerCase();
  const { categories, loaded } = useCategories();
  const category = categories.find((c) => (c.slug || '').toLowerCase() === slug);
  const name = category?.name;
  const [products, setProducts] = useState(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!name) return undefined;
    let cancelled = false;
    setProducts(null);
    setPage(1);
    fetchProducts({ filters: { categories: [name] } }).then((list) => { if (!cancelled) setProducts(list); });
    return () => { cancelled = true; };
  }, [name]);

  if (loaded && !category) {
    return (
      <div className="s-wrap s-page s-empty">
        <h1 className="s-display">We don’t have that category</h1>
        <Link to="/products" className="s-btn">See all gifts</Link>
      </div>
    );
  }

  const totalPages = Math.max(1, Math.ceil((products?.length || 0) / PAGE_SIZE));
  const current = Math.min(page, totalPages);

  return (
    <div className="s-wrap s-page s-shop">
      <div className="grid gap-3">
        <h1 className="s-display">{displayCategoryLabel(name) || '…'}</h1>
        {category?.text && <p className="s-lede">{category.text}</p>}
      </div>
      <CategoryTabs activeSlug={slug} />
      {products === null ? (
        <ProductGridSkeleton four />
      ) : products.length === 0 ? (
        <div className="s-empty">
          <p className="s-lede">Nothing here yet. New gifts are added often.</p>
          <Link to="/products" className="s-btn">See all gifts</Link>
        </div>
      ) : (
        <>
          <ProductGrid products={products.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)} four />
          <Pagination currentPage={current} totalPages={totalPages} totalResults={products.length} pageSize={PAGE_SIZE} onPageChange={(p) => { setPage(p); window.scrollTo({ top: 0 }); }} />
        </>
      )}
    </div>
  );
}
