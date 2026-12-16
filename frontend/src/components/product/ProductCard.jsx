import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getImageSrc } from '../../utils/imageUrl';
import { useCart } from '../../context/CartContext';
import StarRating from './StarRating';

export default function ProductCard({ product, eager = false, heading: Heading = 'h2' }) {
  const { addToCart } = useCart();
  const [state, setState] = useState('idle'); // idle | adding | done
  const [error, setError] = useState('');
  const [imageFailed, setImageFailed] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const pid = product._id || product.id;
  const image = product.image || product.imageUrl;
  const soldOut = product.active === false || product.stock === 0;

  const handleAdd = async () => {
    if (!pid || state === 'adding' || soldOut) return;
    window.clearTimeout(timer.current);
    setError('');
    setState('adding');
    const r = await addToCart({ _id: pid, id: pid, name: product.name, price: product.price, image }, 1);
    if (r.ok) {
      setState('done');
      timer.current = window.setTimeout(() => setState('idle'), 2000);
    } else {
      setState('idle');
      setError(r.message || 'Could not add this to your cart. Try again.');
    }
  };

  return (
    <article className="s-card">
      <div className="s-card__photo">
        <img
          src={image && !imageFailed ? getImageSrc(image) : '/placeholder-gift.svg'}
          alt=""
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setImageFailed(true)}
        />
      </div>
      <Heading className="s-card__name"><Link to={`/product/${pid}`}>{product.name}</Link></Heading>
      {product.customizable && <p className="s-card__note">Can be personalised</p>}
      <StarRating averageRating={product.averageRating ?? product.rating} reviewCount={product.reviewCount} />
      <div className="s-card__row">
        <span className="s-price">LKR {product.price != null ? Number(product.price).toLocaleString() : '—'}</span>
        <button
          type="button"
          className={`s-add${state === 'done' ? ' is-done' : ''}`}
          onClick={handleAdd}
          disabled={soldOut || !pid}
          aria-label={soldOut ? `${product.name} is sold out` : `Add ${product.name} to cart`}
        >
          {soldOut ? 'Sold out' : state === 'done' ? 'Added' : 'Add to cart'}
        </button>
      </div>
      <span role="status" className="sr-only">{state === 'done' ? `${product.name} added to cart` : ''}</span>
      {error && <p role="alert" className="s-error">{error}</p>}
    </article>
  );
}
