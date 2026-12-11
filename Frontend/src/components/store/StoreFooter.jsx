import React from 'react';
import { Link } from 'react-router-dom';

export const StoreFooter = () => (
  <footer className="store-footer">
    <div className="store-footer-inner">
      <div className="store-footer-brand">
        <span className="store-brand-mark">✦</span>
        <div>
          <strong>Bahir Dar Cultural Cloth</strong>
          <p>Handwoven in Bahir Dar, delivered across Ethiopia.</p>
        </div>
      </div>

      <div className="store-footer-links">
        <Link to="/#catalog">Shop</Link>
        <Link to="/#shops">Weavers</Link>
        <Link to="/cart">Cart</Link>
        <Link to="/orders">My orders</Link>
      </div>

      <div className="store-footer-meta">
        <p>Bahir Dar, Amhara · Ethiopia</p>
        <p>Photo credits: Pexels &amp; Wikimedia Commons (see CREDITS.md)</p>
      </div>
    </div>
  </footer>
);
