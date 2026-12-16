import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="s-wrap s-empty">
      <h1 className="s-display">This page has gone missing</h1>
      <p className="s-lede">The link may be old or mistyped. The gifts are all still here.</p>
      <Link to="/products" className="s-btn">See all gifts</Link>
    </div>
  );
}
