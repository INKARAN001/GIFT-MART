import React from 'react';
import ProductCard from './ProductCard';

export default function ProductGrid({ products, expandedProductId, onProductClick }) {
    return (
        <div className="gm-product-grid">
            {products.map((product, index) => {
                const pid = product._id || product.id;
                const expanded = expandedProductId != null && String(expandedProductId) === String(pid);
                return (
                    <div key={pid || index} data-reveal style={{ '--reveal-delay': `${(index % 4) * 60}ms` }}>
                    <ProductCard
                        product={product}
                        expanded={expanded}
                        onProductClick={onProductClick}
                        overlay={['Trending', 'New', 'Bestseller'][index % 3]}
                    />
                    </div>
                );
            })}
        </div>
    );
}
