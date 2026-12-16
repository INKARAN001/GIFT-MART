import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { getImageSrc } from '../utils/imageUrl';
import { FEATURES } from '../config/features';
import { getApiBaseUrl } from '../utils/apiBase';
import { jsonFromResponse } from '../utils/jsonResponse';
import StarRating, { StarIcon } from '../components/product/StarRating';
import ProductGrid from '../components/product/ProductGrid';
import { findMockProduct } from '../data/mockProducts';
import { CATEGORY_FALLBACK } from '../data/shopCategories';
import { displayCategoryLabel } from '../utils/categoryLabel';
import { fetchProducts } from '../utils/fetchProducts';
import { SOCIAL } from '../config/social';

const API = getApiBaseUrl();

const PLACEHOLDER_IMAGE = '/placeholder-gift.svg';

export default function ProductDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user, fetchWithAuth } = useAuth();
    const { addToCart } = useCart();
    const [product, setProduct] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    // Inline feedback for cart / wishlist actions (replaces browser alert pop-ups)
    const [notice, setNotice] = useState(null); // { text, tone: 'success' | 'error', cart }
    const noticeTimerRef = useRef(null);
    const showNotice = (text, tone = 'success', cart = false) => {
        window.clearTimeout(noticeTimerRef.current);
        setNotice({ text, tone, cart });
        noticeTimerRef.current = window.setTimeout(() => setNotice(null), 5000);
    };
    useEffect(() => () => window.clearTimeout(noticeTimerRef.current), []);
    const [myReview, setMyReview] = useState(null);
    /** False until /reviews/me/product/:id returns (logged-in users only). */
    const [reviewMeLoaded, setReviewMeLoaded] = useState(false);
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewComment, setReviewComment] = useState('');
    const [reviewBusy, setReviewBusy] = useState(false);
    const [reviewFeedback, setReviewFeedback] = useState('');

    const [related, setRelated] = useState([]);
    const [imageFailed, setImageFailed] = useState(false);

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setQuantity(1);
        setNotice(null);
        setImageFailed(false);
        api.get(`/products/${encodeURIComponent(id)}`)
            .then((res) => (res.data?.name ? res.data : null))
            .catch(() => null)
            .then((data) => {
                if (cancelled) return;
                setProduct(data || findMockProduct(id));
                setLoading(false);
            });
        return () => { cancelled = true; };
    }, [id]);

    const category = product?.category;
    useEffect(() => {
        if (!category) return undefined;
        let cancelled = false;
        fetchProducts({ filters: { categories: [category] }, size: 12 }).then((list) => {
            if (!cancelled) setRelated(list.filter((x) => String(x._id || x.id) !== String(id)).slice(0, 4));
        });
        return () => { cancelled = true; };
    }, [category, id]);

    const productId = product?._id || product?.id || id;

    useEffect(() => {
        if (!FEATURES.REVIEWS || !productId) return undefined;
        let cancelled = false;
        api.get(`/reviews/product/${encodeURIComponent(productId)}`)
            .then((res) => {
                if (!cancelled && Array.isArray(res.data)) setReviews(res.data);
            })
            .catch(() => {
                if (!cancelled) setReviews([]);
            });
        return () => { cancelled = true; };
    }, [FEATURES.REVIEWS, productId]);

    useEffect(() => {
        if (!FEATURES.REVIEWS) {
            setMyReview(null);
            setReviewMeLoaded(true);
            return undefined;
        }
        if (!user || !productId) {
            setMyReview(null);
            setReviewMeLoaded(true);
            return undefined;
        }
        let cancelled = false;
        setReviewMeLoaded(false);
        fetchWithAuth(`${API}/reviews/me/product/${encodeURIComponent(productId)}`)
            .then(async (r) => jsonFromResponse(r, null))
            .then((data) => {
                if (!cancelled && data) setMyReview(data);
            })
            .catch(() => {
                if (!cancelled) setMyReview({ hasReview: false, canReview: false });
            })
            .finally(() => {
                if (!cancelled) setReviewMeLoaded(true);
            });
        return () => { cancelled = true; };
    }, [FEATURES.REVIEWS, user, productId, fetchWithAuth]);

    if (loading) {
        return (
            <div className="page-loading page-loading--spinner" style={{ minHeight: '50vh' }}>
                <span className="gm-spinner" aria-hidden />
                <span>Loading product…</span>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="s-wrap s-page s-empty">
                <h1 className="s-display">We can’t find that gift</h1>
                <p className="s-lede">It may have been removed, or the link may be wrong.</p>
                <Link to="/products" className="s-btn">See all gifts</Link>
            </div>
        );
    }

    const p = product;
    const image = p.image || p.imageUrl;
    const soldOut = p.active === false || p.stock === 0;
    const maxQty = typeof p.stock === 'number' ? Math.max(1, p.stock) : Infinity;
    const categoryInfo = CATEGORY_FALLBACK.find((c) => c.name === p.category);

    const buildCartPayload = () => ({
        _id: productId,
        id: productId,
        name: p?.name,
        price: p?.price,
        image: p?.image || p?.imageUrl
    });

    const handleAddToCart = async () => {
        if (!p || !productId) return;
        setNotice(null);
        const r = await addToCart(buildCartPayload(), quantity);
        if (r.ok) {
            showNotice(quantity > 1 ? `Added ${quantity} to your cart.` : 'Added to your cart.', 'success', true);
        } else showNotice(r.message || 'Could not add to cart', 'error');
    };

    const handleBuyNow = async () => {
        if (!p || !productId) return;
        const r = await addToCart(buildCartPayload(), quantity);
        if (r.ok) navigate('/cart');
        else showNotice(r.message || 'Could not add to cart', 'error');
    };

    const handleWishlist = async () => {
        if (!user) {
            navigate('/login');
            return;
        }
        if (!productId) return;
        const r = await fetchWithAuth(`${API}/wishlist/items`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ productId })
        });
        const data = await jsonFromResponse(r, {});
        if (r.ok) showNotice('Saved to your wishlist.');
        else showNotice(data?.message || 'Could not save to your wishlist.', 'error');
    };

    const displayReviews = reviews;
    const computedAvgFromList =
        displayReviews.length > 0
            ? displayReviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / displayReviews.length
            : null;
    const avgRating =
        typeof p?.averageRating === 'number' && p.averageRating > 0
            ? p.averageRating
            : computedAvgFromList != null && computedAvgFromList > 0
              ? computedAvgFromList
              : null;
    const reviewCount = typeof p?.reviewCount === 'number' ? p.reviewCount : displayReviews.length;

    const submitReview = async (e) => {
        e.preventDefault();
        if (!FEATURES.REVIEWS || !user || !productId) return;
        setReviewFeedback('');
        setReviewBusy(true);
        try {
            const r = await fetchWithAuth(`${API}/reviews`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    productId,
                    rating: reviewRating,
                    comment: reviewComment.trim(),
                }),
            });
            const data = await jsonFromResponse(r, {});
            if (!r.ok) {
                setReviewFeedback(data?.message || 'Could not submit review.');
                return;
            }
            setReviewFeedback('Thank you. Your review will appear after moderation.');
            setMyReview({ hasReview: true, canReview: false, moderationStatus: 'pending' });
            setReviewComment('');
            api.get(`/reviews/product/${encodeURIComponent(productId)}`).then((res) => {
                if (Array.isArray(res.data)) setReviews(res.data);
            }).catch(() => {});
        } catch {
            setReviewFeedback('Something went wrong.');
        } finally {
            setReviewBusy(false);
        }
    };

    const formatReviewDate = (d) => {
        if (!d) return '';
        const dt = new Date(d);
        return Number.isNaN(dt.getTime()) ? '' : dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    };

    return (
        <div className="s-wrap s-page">
            <nav className="s-crumbs" aria-label="Breadcrumb">
                <Link to="/products">All gifts</Link>
                {categoryInfo && (
                    <>
                        <span aria-hidden>/</span>
                        <Link to={`/products/${categoryInfo.slug}`}>{displayCategoryLabel(p.category)}</Link>
                    </>
                )}
            </nav>

            <div className="s-product">
                <div className="s-product__photo">
                    <img src={image && !imageFailed ? getImageSrc(image) : PLACEHOLDER_IMAGE} alt={p.name} onError={() => setImageFailed(true)} />
                </div>

                <div className="s-product__info">
                    <h1 className="s-display">{p.name}</h1>
                    {FEATURES.REVIEWS && avgRating != null && (
                        <a href="#reviews"><StarRating averageRating={avgRating} reviewCount={reviewCount} /></a>
                    )}
                    <p className="s-product__price">LKR {Number(p.price ?? 0).toLocaleString()}</p>
                    {(p.description || p.shortDescription) && <p className="s-lede">{p.description || p.shortDescription}</p>}

                    {soldOut ? (
                        <p className="s-notice">This gift is sold out right now.</p>
                    ) : (
                        <div className="s-qty" role="group" aria-label="Quantity">
                            <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} disabled={quantity <= 1} aria-label="One fewer">−</button>
                            <output aria-live="polite">{quantity}</output>
                            <button type="button" onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))} disabled={quantity >= maxQty} aria-label="One more">+</button>
                        </div>
                    )}

                    <div className="s-buy">
                        {!soldOut && (
                            <>
                                <button type="button" className="s-btn" onClick={handleAddToCart}>Add to cart</button>
                                <button type="button" className="s-btn s-btn--line" onClick={handleBuyNow}>Buy now</button>
                            </>
                        )}
                        <button type="button" className="s-btn s-btn--line" onClick={handleWishlist}>Save to wishlist</button>
                    </div>

                    {notice && (
                        <div role={notice.tone === 'error' ? 'alert' : 'status'} className={`s-notice${notice.tone === 'error' ? ' s-notice--error' : ''}`}>
                            {notice.text}
                            {notice.cart && <Link to="/cart" className="s-link">View cart</Link>}
                        </div>
                    )}

                    {p.customizable && (
                        <div className="s-note">
                            <h2>Make it personal</h2>
                            <p>Want your own photo, song, names or colours? <a href={SOCIAL.instagram} target="_blank" rel="noopener noreferrer" className="s-link">Message us on Instagram</a> before you order.</p>
                        </div>
                    )}
                    <div className="s-note">
                        <h2>Delivery</h2>
                        <p>Sent from Jaffna to anywhere in Sri Lanka. The cost depends on distance. You see it, with a 2% merchandise fee, before you pay.</p>
                    </div>
                </div>
            </div>

            {FEATURES.REVIEWS && (
                <section id="reviews" className="s-reviews s-section" style={{ paddingBottom: 0 }}>
                    <div className="grid gap-3 content-start">
                        <h2 className="s-display">Reviews</h2>
                        {!user && <p>Bought this? <Link to="/login" className="s-link">Sign in</Link> to leave a review.</p>}
                        {user && !reviewMeLoaded && <p>Checking whether you can review this…</p>}
                        {user && myReview?.hasReview && (
                            <p>
                                {myReview.moderationStatus === 'pending'
                                    ? 'Your review is waiting for approval.'
                                    : myReview.moderationStatus === 'rejected'
                                        ? 'Your review was not approved.'
                                        : 'Thanks for your review.'}
                            </p>
                        )}
                        {user && reviewMeLoaded && !myReview?.hasReview && !myReview?.canReview && <p>You can review this gift after you buy it.</p>}
                        {user && reviewMeLoaded && !myReview?.hasReview && myReview?.canReview && (
                            <form onSubmit={submitReview}>
                                <div className="s-rate" role="group" aria-label="Your rating">
                                    {[1, 2, 3, 4, 5].map((n) => (
                                        <button key={n} type="button" className={n <= reviewRating ? 'is-on' : ''} onClick={() => setReviewRating(n)} aria-label={`${n} star${n > 1 ? 's' : ''}`} aria-pressed={n === reviewRating}>
                                            <StarIcon />
                                        </button>
                                    ))}
                                </div>
                                <textarea className="form-control" rows={4} aria-label="Your review" placeholder="How was it?" value={reviewComment} onChange={(e) => setReviewComment(e.target.value)} required minLength={3} maxLength={2000} />
                                <button type="submit" className="s-btn mt-3" disabled={reviewBusy}>{reviewBusy ? 'Sending…' : 'Send review'}</button>
                            </form>
                        )}
                        {reviewFeedback && <p role="status" className="font-medium">{reviewFeedback}</p>}
                    </div>
                    <ul>
                        {reviews.length === 0 ? (
                            <li>No reviews yet.</li>
                        ) : (
                            reviews.map((rev) => (
                                <li key={rev._id || rev.id}>
                                    <div className="s-reviews__who">
                                        <strong>{rev.userName || 'Customer'}</strong>
                                        <StarRating averageRating={rev.rating} />
                                        <span style={{ color: 'var(--gm-ink-3)' }}>{formatReviewDate(rev.createdAt)}</span>
                                    </div>
                                    {rev.comment && <p>{rev.comment}</p>}
                                </li>
                            ))
                        )}
                    </ul>
                </section>
            )}

            {related.length > 0 && (
                <section className="s-section" style={{ paddingBottom: 0 }}>
                    <div className="s-head"><h2 className="s-display">More {displayCategoryLabel(p.category).toLowerCase()}</h2></div>
                    <ProductGrid products={related} four heading="h3" />
                </section>
            )}
        </div>
    );
}
