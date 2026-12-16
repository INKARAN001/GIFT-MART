import { Link } from 'react-router-dom';
import { SOCIAL } from '../config/social';

export default function AboutUs() {
  return (
    <div className="s-wrap s-page">
      <div className="s-product">
        <div className="s-product__photo"><img src="/photos/home/about.webp" alt="One of our large bouquets, with jewellery, perfume and chocolate in burgundy and white wrap" /></div>
        <div className="s-product__info">
          <h1 className="s-display">A small gift studio in Jaffna</h1>
          <p className="s-lede">InT Gift Mart makes bouquets, frames, photo cards and gift boxes on KKS Road, and sends them across Sri Lanka.</p>
          <p className="s-lede">Most of what we make starts with something of yours: a photo, a song, a date, a few words. We build the gift around it and pack it like it’s going to someone we love.</p>
          <div className="s-buy">
            <Link to="/products" className="s-btn" style={{ flex: 'none' }}>Shop all gifts</Link>
            <a href={SOCIAL.instagram} target="_blank" rel="noopener noreferrer" className="s-btn s-btn--line">See us on Instagram</a>
          </div>
          <div className="s-note">
            <h2>Questions about an order?</h2>
            <p><Link to="/track-order" className="s-link">Track it here</Link>, or <Link to="/feedback" className="s-link">send us a message</Link>.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
