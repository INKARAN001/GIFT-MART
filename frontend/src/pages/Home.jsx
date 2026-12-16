import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import LightFrame from '../components/home/LightFrame';
import Newsletter from '../components/home/Newsletter';
import ProductGrid, { ProductGridSkeleton } from '../components/product/ProductGrid';
import useCategories from '../hooks/useCategories';
import { mixCategories } from '../utils/mixCategories';
import { fetchProducts } from '../utils/fetchProducts';
import { displayCategoryLabel } from '../utils/categoryLabel';
import { getImageSrc } from '../utils/imageUrl';
import { SOCIAL } from '../config/social';

const PERSONAL = [
  { to: '/products/frames', image: 'song-frame', title: 'Your words, in Tamil or English', text: 'A lyric or message under your picture, with the song beside it.' },
  { to: '/products/flash-cards', image: 'music-card', title: 'Your song, on a card', text: 'Scan the code and it plays. Add your date and a few words.' },
  { to: '/products/flash-cards', image: 'map-card', title: 'Your place, on the map', text: 'Where you met, shaped into a heart under your photo.' },
];

const WALL = [
  ['06', 'Bouquet of jewellery, perfume and nail colour in burgundy and white wrap'],
  ['05', 'Bouquet of red and black roses'],
  ['11', 'Earring bouquet with a pink spotted bow and blue butterfly'],
  ['14', 'Purple earring bouquet with red ribbon roses'],
  ['13', 'Pink and purple rose bouquet with jhumka earrings'],
  ['01', 'Bouquet of bangles and earrings with a velvet bow'],
  ['16', 'Earring bouquet in white wrap printed with the word Beautiful'],
  ['09', 'Earring and chocolate bouquet with a pink bow'],
  ['15', 'Lavender bouquet with a watch and necklace'],
];

export default function Home() {
  const { categories } = useCategories();
  const [products, setProducts] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetchProducts().then((list) => {
      if (!cancelled) setProducts(mixCategories(list.filter((p) => p.stock !== 0 && p.active !== false), 8));
    });
    return () => { cancelled = true; };
  }, []);

  return (
    <>
      <section className="s-hero">
        <div className="s-wrap s-hero__copy">
          <h1 className="s-display">Gifts made by hand in Jaffna</h1>
          <div className="s-hero__side">
            <p className="s-lede">Earring bouquets, light-up frames, music cards and gift boxes, sent anywhere in Sri Lanka.</p>
            <Link to="/products" className="s-btn">Shop all gifts</Link>
          </div>
        </div>
        <div className="s-panels">
          {categories.slice(0, 4).map((c, i) => (
            <Link key={c.slug} to={`/products/${c.slug}`} className="s-panel" style={{ '--i': i }}>
              <img src={getImageSrc(c.image)} alt="" fetchPriority={i === 0 ? 'high' : undefined} />
              <span className="s-panel__label">
                <strong>{displayCategoryLabel(c.name)}</strong>
                <span>{c.text}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {(products === null || products.length > 0) && (
        <section className="s-wrap s-section">
          <div className="s-head">
            <h2 className="s-display">Pick one and we start making it</h2>
            <Link to="/products" className="s-link">See all gifts</Link>
          </div>
          {products ? <ProductGrid products={products} four heading="h3" /> : <ProductGridSkeleton four />}
        </section>
      )}

      <LightFrame />

      <section className="s-wrap s-section">
        <div className="s-head"><h2 className="s-display">Made with something of yours</h2></div>
        <div className="s-own">
          {PERSONAL.map((item) => (
            <Link key={item.title} to={item.to}>
              <div className="s-own__photo"><img src={`/photos/home/${item.image}.webp`} alt="" loading="lazy" /></div>
              <div><h3>{item.title}</h3><p>{item.text}</p></div>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="s-wrap s-head">
          <h2 className="s-display">From our workbench</h2>
          <a href={SOCIAL.instagram} target="_blank" rel="noopener noreferrer" className="s-link">More on Instagram</a>
        </div>
        <div className="s-strip" tabIndex={0} role="region" aria-label="Photos of bouquets we have made">
          {WALL.map(([n, alt]) => <img key={n} src={`/photos/home/wall-${n}.webp`} alt={alt} loading="lazy" />)}
        </div>
      </section>

      <section className="s-wrap s-section">
        <dl className="s-facts">
          <div><dt>Sent island-wide from Jaffna</dt><dd>The delivery cost depends on distance. You see it, with a 2% merchandise fee, before you pay.</dd></div>
          <div><dt>Pay by card</dt><dd>Payments are handled by Stripe.</dd></div>
          <div><dt>Follow it on the way</dt><dd>Use your order number to <Link to="/track-order" className="s-link">track your order</Link> until it arrives.</dd></div>
        </dl>
      </section>

      <Newsletter />
    </>
  );
}
