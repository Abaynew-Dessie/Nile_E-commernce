import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, Trash2 } from 'lucide-react';
import { StoreHeader } from '../../components/store/StoreHeader';
import { StoreFooter } from '../../components/store/StoreFooter';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import { formatETB } from '../../utils/format';
import './Storefront.css';

export const Cart = () => {
  const { items, subtotal, updateQuantity, removeItem } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const goToCheckout = () => {
    navigate(user ? '/checkout' : '/login');
  };

  return (
    <div className="store-shell">
      <StoreHeader />

      <main className="store-cart-page">
        <div className="store-section-head">
          <div>
            <span className="store-eyebrow">Your selection</span>
            <h1>Shopping cart</h1>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="store-empty">
            <h3>Your cart is empty</h3>
            <p>Browse kemis, netela, gabi and kuta from Bahir Dar weavers.</p>
            <Link to="/" className="store-button primary">Explore the collection <ArrowRight size={16} /></Link>
          </div>
        ) : (
          <div className="store-cart-layout">
            <div className="store-cart-lines">
              {items.map((item) => (
                <article key={item.id} className="store-cart-line">
                  <Link to={`/product/${item.slug}`} className="store-cart-image">
                    {item.image_url ? <img src={item.image_url} alt={item.name} /> : <span>✦</span>}
                  </Link>

                  <div className="store-cart-info">
                    <h3><Link to={`/product/${item.slug}`}>{item.name}</Link></h3>
                    {item.shop_name && <p className="store-muted">{item.shop_name}</p>}
                    <p className="store-cart-unit">{formatETB(item.price)} each</p>

                    <div className="store-cart-controls">
                      <div className="store-qty">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={14} />
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          aria-label="Increase quantity"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <button type="button" className="store-cart-remove" onClick={() => removeItem(item.id)}>
                        <Trash2 size={15} /> Remove
                      </button>
                    </div>
                  </div>

                  <strong className="store-cart-line-total">{formatETB(item.price * item.quantity)}</strong>
                </article>
              ))}
            </div>

            <aside className="store-cart-summary">
              <h2>Order summary</h2>
              <div>
                <span>Subtotal</span>
                <strong>{formatETB(subtotal)}</strong>
              </div>
              <div>
                <span>Delivery</span>
                <span>Confirmed by the seller</span>
              </div>
              <div className="store-cart-total">
                <span>Total</span>
                <strong>{formatETB(subtotal)}</strong>
              </div>
              <button type="button" className="store-button primary full" onClick={goToCheckout}>
                {user ? 'Continue to checkout' : 'Sign in to checkout'} <ArrowRight size={16} />
              </button>
              <p className="store-cart-note">
                Pay with Telebirr, CBE Birr or cash on delivery. No card details are collected.
              </p>
            </aside>
          </div>
        )}
      </main>

      <StoreFooter />
    </div>
  );
};
