import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { FEATURES } from '../config/features';
import useTheme from '../hooks/useTheme';

function Icon({ name }) {
  return <span className="material-symbols-outlined" aria-hidden>{name}</span>;
}

function SearchForm({ onSearch }) {
  const [query, setQuery] = useState('');
  return (
    <form
      role="search"
      className="s-search"
      onSubmit={(e) => {
        e.preventDefault();
        if (!query.trim()) return;
        onSearch(query.trim());
        setQuery('');
      }}
    >
      <Icon name="search" />
      <input type="search" aria-label="Search gifts" placeholder="Search gifts" value={query} onChange={(e) => setQuery(e.target.value)} />
    </form>
  );
}

const LINKS = [
  ['/products', 'Shop'],
  ['/about-us', 'About'],
  ['/track-order', 'Track order'],
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const isAdmin = (user?.role || '').toLowerCase() === 'admin';
  // The shop page has its own search box
  const showSearch = pathname !== '/login' && pathname !== '/products';
  const onSearch = (q) => navigate(`/products?q=${encodeURIComponent(q)}`);

  useEffect(() => { setMenuOpen(false); }, [pathname, search]);
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const themeLabel = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <header className="s-header">
      <div className="s-wrap s-header__row">
        <Link to="/" className="s-logo" aria-label="InT Gift Mart home">
          <img src="/logo.png" alt="" width="38" height="38" />
          InT Gift Mart
        </Link>
        <nav className="s-nav" aria-label="Main">
          {LINKS.map(([to, label]) => <NavLink key={to} to={to}>{label}</NavLink>)}
          {isAdmin && <NavLink to="/admin">Admin</NavLink>}
        </nav>
        {showSearch ? <SearchForm onSearch={onSearch} /> : <span className="ml-auto" />}
        <div className="s-tools">
          <button type="button" className="s-icon s-icon--wide" onClick={toggleTheme} aria-label={themeLabel} title={themeLabel}>
            <Icon name={theme === 'dark' ? 'light_mode' : 'dark_mode'} />
          </button>
          {user && (
            <>
              <Link to="/wishlist" className="s-icon s-icon--wide" aria-label="Wishlist" title="Wishlist"><Icon name="favorite" /></Link>
              {FEATURES.REMINDERS && (
                <Link to="/reminders" className="s-icon s-icon--wide" aria-label="Reminders" title="Reminders"><Icon name="notifications" /></Link>
              )}
            </>
          )}
          <Link to={user ? '/profile' : '/login'} className="s-icon" aria-label={user ? 'Your profile' : 'Sign in'} title={user ? user.name || user.email : 'Sign in'}>
            <Icon name="person" />
          </Link>
          {user && (
            <button type="button" className="s-icon s-icon--wide" onClick={logout} aria-label="Log out" title="Log out"><Icon name="logout" /></button>
          )}
          <Link to="/cart" className="s-icon" aria-label={`Cart, ${itemCount} item${itemCount === 1 ? '' : 's'}`}>
            <Icon name="shopping_bag" />
            {itemCount > 0 && <span className="s-count" aria-hidden>{itemCount > 99 ? '99+' : itemCount}</span>}
          </Link>
          <button
            type="button"
            className="s-icon s-burger"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((o) => !o)}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} />
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="mobile-menu" className="s-wrap s-menu" aria-label="Menu">
          {showSearch && <SearchForm onSearch={onSearch} />}
          {LINKS.map(([to, label]) => <NavLink key={to} to={to}>{label}</NavLink>)}
          {user && <NavLink to="/wishlist">Wishlist</NavLink>}
          {user && FEATURES.REMINDERS && <NavLink to="/reminders">Reminders</NavLink>}
          {isAdmin && <NavLink to="/admin">Admin panel</NavLink>}
          <button type="button" className="s-menu__item" onClick={toggleTheme}>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</button>
          {user && <button type="button" className="s-menu__item" onClick={() => { setMenuOpen(false); logout(); }}>Log out</button>}
        </nav>
      )}
    </header>
  );
}
