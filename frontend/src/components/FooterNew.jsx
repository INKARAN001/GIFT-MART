import { Link } from 'react-router-dom';
import { SOCIAL } from '../config/social';
import { CATEGORY_FALLBACK } from '../data/shopCategories';
import { displayCategoryLabel } from '../utils/categoryLabel';

export default function FooterNew() {
  return (
    <footer className="s-footer">
      <div className="s-wrap">
        <div className="s-footer__grid">
          <div>
            <Link to="/" className="s-logo"><img src="/logo.png" alt="" width="38" height="38" />InT Gift Mart</Link>
            <address className="not-italic mt-4">
              KKS Road, Jaffna, Sri Lanka<br />
              <a href="mailto:contact@giftmart.com">contact@giftmart.com</a>
            </address>
          </div>
          <div>
            <h2>Shop</h2>
            <ul>
              {CATEGORY_FALLBACK.map((c) => <li key={c.slug}><Link to={`/products/${c.slug}`}>{displayCategoryLabel(c.name)}</Link></li>)}
            </ul>
          </div>
          <div>
            <h2>Help</h2>
            <ul>
              <li><Link to="/track-order">Track your order</Link></li>
              <li><Link to="/feedback">Send feedback</Link></li>
              <li><Link to="/about-us">About us</Link></li>
            </ul>
          </div>
          <div>
            <h2>Follow</h2>
            <ul>
              <li><a href={SOCIAL.instagram} target="_blank" rel="noopener noreferrer">Instagram</a></li>
              <li><a href={SOCIAL.facebook} target="_blank" rel="noopener noreferrer">Facebook</a></li>
              <li><a href={SOCIAL.tiktok} target="_blank" rel="noopener noreferrer">TikTok</a></li>
            </ul>
          </div>
        </div>
        <div className="s-footer__end">
          <p>© {new Date().getFullYear()} InT Gift Mart</p>
          <Link to="/privacy-policy">Privacy policy</Link>
          <Link to="/terms-of-service">Terms of service</Link>
        </div>
      </div>
    </footer>
  );
}
