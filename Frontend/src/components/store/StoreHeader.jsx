import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, Search, ShoppingBag, UserRound, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';

export const StoreHeader = () => {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');

  const handleSearch = (event) => {
    event.preventDefault();
    navigate(query.trim() ? `/?search=${encodeURIComponent(query.trim())}#catalog` : '/#catalog');
    setMenuOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setMenuOpen(false);
  };

  return (
    <header className="store-header">
      <div className="store-header-inner">
        <Link to="/" className="store-brand" onClick={() => setMenuOpen(false)}>
          <span className="store-brand-mark">✦</span>
          <span>
            <strong>Bahir Dar</strong>
            <small>Cultural Cloth</small>
          </span>
        </Link>

        <button
          type="button"
          className="store-menu-toggle"
          aria-label="Toggle menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <nav className={`store-nav ${menuOpen ? 'open' : ''}`}>
          <Link to="/#catalog" onClick={() => setMenuOpen(false)}>Shop cloth</Link>
          <Link to="/#shops" onClick={() => setMenuOpen(false)}>Weavers</Link>
          <Link to="/#story" onClick={() => setMenuOpen(false)}>Our story</Link>

          <form className="store-search" onSubmit={handleSearch}>
            <Search size={16} />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search kemis, netela…"
              aria-label="Search products"
            />
          </form>

          <div className="store-nav-actions">
            {user ? (
              <>
                <Link to="/orders" className="store-icon-link" onClick={() => setMenuOpen(false)}>
                  <UserRound size={18} />
                  <span>My orders</span>
                </Link>
                {user.role === 'seller' && (
                  <Link to="/seller/dashboard" className="store-text-link" onClick={() => setMenuOpen(false)}>
                    Seller dashboard
                  </Link>
                )}
                <button type="button" className="store-text-button" onClick={handleLogout}>
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="store-text-link" onClick={() => setMenuOpen(false)}>Sign in</Link>
                <Link to="/register?role=buyer" className="store-text-link" onClick={() => setMenuOpen(false)}>
                  Create account
                </Link>
              </>
            )}

            <Link to="/cart" className="store-cart-link" onClick={() => setMenuOpen(false)}>
              <ShoppingBag size={18} />
              <span>Cart</span>
              {count > 0 && <em>{count}</em>}
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
};
