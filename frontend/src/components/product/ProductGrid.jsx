import ProductCard from './ProductCard';

export default function ProductGrid({ products, four = false, heading = 'h2' }) {
  return (
    <div className={`s-grid${four ? ' s-grid--four' : ''}`}>
      {products.map((p, i) => <ProductCard key={p._id || p.id || i} product={p} eager={i < 4} heading={heading} />)}
    </div>
  );
}

export function ProductGridSkeleton({ count = 8, four = false }) {
  return (
    <div className={`s-grid${four ? ' s-grid--four' : ''}`} aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <div key={i}>
          <div className="gm-skeleton s-card__photo" />
          <div className="gm-skeleton" style={{ height: 18, width: '75%', marginTop: 14 }} />
          <div className="gm-skeleton" style={{ height: 18, width: '40%', marginTop: 10 }} />
        </div>
      ))}
    </div>
  );
}
