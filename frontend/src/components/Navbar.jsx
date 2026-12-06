import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { FEATURES } from '../config/features';
import useTheme from '../hooks/useTheme';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the mobile menu whenever the route changes, and on Escape
  useEffect(() => { setMenuOpen(false); }, [location.pathname, location.search]);
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const navLinkClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors relative after:absolute after:left-0 after:-bottom-1 after:h-0.5 after:bg-primary after:transition-all ${
      isActive ? 'text-primary after:w-full' : 'text-slate-700 dark:text-slate-300 hover:text-primary after:w-0 hover:after:w-full'
    }`;

  const hideSearchBar =
    location.pathname === '/login' ||
    location.pathname === '/register' ||
    location.pathname === '/about-us';

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const iconBtn = 'p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-700 dark:text-slate-300 inline-flex items-center justify-center';
  const isAdmin = (user?.role || '').toLowerCase() === 'admin';
  const mobileLink = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-4 py-3 text-base font-semibold transition-colors ${
      isActive ? 'bg-primary/10 text-primary' : 'text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
    }`;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/70 dark:border-slate-800 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md px-4 sm:px-6 lg:px-20 py-3 sm:py-4">
      <div className="w-full max-w-[1400px] mx-auto flex items-center justify-between gap-4 lg:gap-8">
        <div className="flex items-center gap-10 min-w-0">
          <Link to="/" className="flex items-center gap-2 sm:gap-3 shrink-0" aria-label="Gift Mart home">
            <div className="size-8 bg-primary rounded-lg flex items-center justify-center text-white shadow-md shadow-primary/30">
              <span className="material-symbols-outlined text-xl" aria-hidden>redeem</span>
            </div>
            <span className="text-lg sm:text-xl font-black tracking-tighter font-display uppercase text-slate-900 dark:text-white whitespace-nowrap">
              Gift Mart
            </span>
          </Link>
          <nav className="hidden md:flex items-center gap-8" aria-label="Main">
            <NavLink to="/products" className={navLinkClass}>Shop</NavLink>
            <NavLink to="/about-us" className={navLinkClass}>About</NavLink>
            <NavLink to="/track-order" className={navLinkClass}>Track order</NavLink>
          </nav>
        </div>
        <div className="flex flex-1 justify-end items-center gap-3 lg:gap-6">
          {!hideSearchBar && (
            <form onSubmit={handleSearch} role="search" className="hidden md:flex items-center bg-slate-100 dark:bg-slate-800 rounded-full px-4 py-2 w-full max-w-xs border border-transparent focus-within:border-primary focus-within:bg-white focus-within:shadow-md transition-all">
              <span className="material-symbols-outlined text-slate-400 text-xl" aria-hidden>search</span>
              <input
                type="search"
                aria-label="Search gifts"
                placeholder="Find the perfect gift..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent border-none outline-none focus:ring-0 text-sm w-full placeholder:text-slate-400 text-slate-900 dark:text-slate-100"
              />
            </form>
          )}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className={`${iconBtn} hidden sm:inline-flex`}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            >
              <span key={theme} className="material-symbols-outlined gm-theme-icon" aria-hidden>
                {theme === 'dark' ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
            <Link to="/cart" className={`${iconBtn} relative`} aria-label={`Cart${itemCount > 0 ? `, ${itemCount} items` : ''}`}>
              <span className="material-symbols-outlined" aria-hidden>shopping_bag</span>
              {itemCount > 0 && (
                <span key={itemCount} className="gm-badge-pop absolute top-0.5 right-0.5 min-w-4 h-4 px-0.5 bg-primary text-white text-[10px] flex items-center justify-center rounded-full font-bold">{itemCount > 99 ? '99+' : itemCount}</span>
              )}
            </Link>
            {user ? (
              <>
                <Link to="/wishlist" className={`${iconBtn} hidden sm:inline-flex`} title="Wishlist" aria-label="Wishlist">
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: '"FILL" 0' }} aria-hidden>favorite</span>
                </Link>
                {FEATURES.REMINDERS && (
                  <Link to="/reminders" className={`${iconBtn} hidden sm:inline-flex`} title="Reminders" aria-label="Reminders">
                    <span className="material-symbols-outlined" aria-hidden>notifications</span>
                  </Link>
                )}
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="hidden sm:flex items-center gap-1.5 px-2 py-1.5 sm:pr-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-primary"
                    title="Admin panel"
                    aria-label="Admin panel"
                  >
                    <span className="material-symbols-outlined text-[22px]" aria-hidden>admin_panel_settings</span>
                    <span className="hidden lg:inline text-sm font-semibold">Admin</span>
                  </Link>
                )}
                <Link to="/profile" className={iconBtn} title={user.name || user.email} aria-label="Your profile">
                  <span className="material-symbols-outlined" aria-hidden>person</span>
                </Link>
                <button type="button" onClick={logout} className="hidden sm:inline-flex text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-primary px-2 py-2 rounded-full transition-colors">
                  Logout
                </button>
              </>
            ) : (
              <Link to="/login" className={iconBtn} aria-label="Sign in">
                <span className="material-symbols-outlined" aria-hidden>person</span>
              </Link>
            )}
            <button
              type="button"
              className={`${iconBtn} md:hidden`}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen((o) => !o)}
            >
              <span className="material-symbols-outlined" aria-hidden>{menuOpen ? 'close' : 'menu'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        className={`md:hidden grid transition-[grid-template-rows,opacity] duration-300 ease-out ${menuOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'}`}
        aria-hidden={!menuOpen}
      >
        <div className="overflow-hidden">
          <div className="pt-4 pb-2 space-y-1">
            {!hideSearchBar && (
              <form onSubmit={handleSearch} role="search" className="flex items-center bg-white dark:bg-slate-800 rounded-full px-4 py-2.5 mb-3 border border-slate-200 dark:border-slate-700 focus-within:border-primary transition-all">
                <span className="material-symbols-outlined text-slate-400 text-xl" aria-hidden>search</span>
                <input
                  type="search"
                  aria-label="Search gifts"
                  placeholder="Find the perfect gift..."
                  value={searchQuery}
                  tabIndex={menuOpen ? 0 : -1}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent border-none outline-none focus:ring-0 text-base w-full placeholder:text-slate-400 text-slate-900 dark:text-slate-100 ml-2"
                />
              </form>
            )}
            <NavLink to="/products" className={mobileLink} tabIndex={menuOpen ? 0 : -1}><span className="material-symbols-outlined" aria-hidden>storefront</span>Shop</NavLink>
            <NavLink to="/about-us" className={mobileLink} tabIndex={menuOpen ? 0 : -1}><span className="material-symbols-outlined" aria-hidden>info</span>About</NavLink>
            <NavLink to="/track-order" className={mobileLink} tabIndex={menuOpen ? 0 : -1}><span className="material-symbols-outlined" aria-hidden>local_shipping</span>Track order</NavLink>
            <button
              type="button"
              tabIndex={menuOpen ? 0 : -1}
              onClick={toggleTheme}
              className="sm:hidden w-full flex items-center gap-3 rounded-xl px-4 py-3 text-base font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <span className="material-symbols-outlined" aria-hidden>{theme === 'dark' ? 'light_mode' : 'dark_mode'}</span>
              {theme === 'dark' ? 'Light mode' : 'Dark mode'}
            </button>
            {user && (
              <>
                <NavLink to="/wishlist" className={mobileLink} tabIndex={menuOpen ? 0 : -1}><span className="material-symbols-outlined" aria-hidden>favorite</span>Wishlist</NavLink>
                {FEATURES.REMINDERS && (
                  <NavLink to="/reminders" className={mobileLink} tabIndex={menuOpen ? 0 : -1}><span className="material-symbols-outlined" aria-hidden>notifications</span>Reminders</NavLink>
                )}
                {isAdmin && (
                  <NavLink to="/admin" className={mobileLink} tabIndex={menuOpen ? 0 : -1}><span className="material-symbols-outlined" aria-hidden>admin_panel_settings</span>Admin panel</NavLink>
                )}
                <button
                  type="button"
                  tabIndex={menuOpen ? 0 : -1}
                  onClick={() => { setMenuOpen(false); logout(); }}
                  className="w-full flex items-center gap-3 rounded-xl px-4 py-3 text-base font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                >
                  <span className="material-symbols-outlined" aria-hidden>logout</span>Logout
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
