import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Banknote, Building2, CheckCircle2, ChevronRight, Smartphone } from 'lucide-react';
import { StoreHeader } from '../../components/store/StoreHeader';
import { StoreFooter } from '../../components/store/StoreFooter';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import { storefrontService } from '../../services/storefrontService';
import { formatETB } from '../../utils/format';
import './Storefront.css';

const paymentOptions = [
  {
    id: 'telebirr',
    name: 'Telebirr',
    icon: Smartphone,
    note: 'The seller confirms your Telebirr transfer before dispatch.',
  },
  {
    id: 'cbe_birr',
    name: 'CBE Birr',
    icon: Building2,
    note: 'Pay by CBE Birr after the seller confirms your order.',
  },
  {
    id: 'cash',
    name: 'Cash on delivery',
    icon: Banknote,
    note: 'Pay the courier when your cloth arrives.',
  },
];

const errorText = (error) => {
  const data = error.response?.data;
  if (data?.errors) {
    return Object.values(data.errors).flat().join(' ');
  }
  return data?.message || 'We could not place your order. Please try again.';
};

export const Checkout = () => {
  const { user } = useAuth();
  const { items, subtotal, clearCart } = useCart();

  const [form, setForm] = useState({
    shipping_address: '',
    phone_number: user?.phone || '',
    payment_method: 'telebirr',
  });
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (items.length === 0) {
      setError('Your cart is empty.');
      return;
    }

    setPlacing(true);
    try {
      const result = await storefrontService.placeOrder({
        items: items.map((item) => ({ product_id: item.id, quantity: item.quantity })),
        shipping_address: form.shipping_address,
        phone_number: form.phone_number,
        payment_method: form.payment_method,
      });
      setPlacedOrder(result.order);
      clearCart();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setPlacing(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="store-shell">
        <StoreHeader />
        <main className="store-checkout-success">
          <CheckCircle2 size={54} />
          <h1>Order placed</h1>
          <p>Your order <strong>#{placedOrder.order_number}</strong> has been sent to the workshop.</p>
          <div className="store-checkout-success-card">
            <div><span>Total</span><strong>{formatETB(placedOrder.total_amount)}</strong></div>
            <div><span>Payment</span><strong>{placedOrder.payment_method}</strong></div>
            <div><span>Status</span><strong>{placedOrder.status}</strong></div>
          </div>
          <p className="store-muted">
            The seller will confirm payment and delivery by phone. Keep your order number for reference.
          </p>
          <div className="store-hero-actions">
            <Link to="/orders" className="store-button primary">View my orders <ChevronRight size={16} /></Link>
            <Link to="/" className="store-button ghost">Continue shopping</Link>
          </div>
        </main>
        <StoreFooter />
      </div>
    );
  }

  return (
    <div className="store-shell">
      <StoreHeader />

      <main className="store-checkout-page">
        <div className="store-section-head">
          <div>
            <span className="store-eyebrow">Secure checkout</span>
            <h1>Confirm your order</h1>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="store-empty">
            <h3>Nothing to check out</h3>
            <p>Your cart is empty. Choose a piece from the collection first.</p>
            <Link to="/" className="store-button primary">Browse cloth</Link>
          </div>
        ) : (
          <form className="store-checkout-layout" onSubmit={handleSubmit}>
            <div className="store-checkout-form">
              <section className="store-checkout-block">
                <h2>Delivery details</h2>
                <label>
                  Delivery address
                  <textarea
                    name="shipping_address"
                    rows="4"
                    required
                    value={form.shipping_address}
                    onChange={handleChange}
                    placeholder="Sub-city, kebele, house number, landmark"
                  />
                </label>
                <label>
                  Phone number
                  <input
                    type="tel"
                    name="phone_number"
                    required
                    value={form.phone_number}
                    onChange={handleChange}
                    placeholder="0911 234 567"
                  />
                </label>
                <p className="store-cart-note">
                  Delivering as {user?.full_name || 'your account'}. The seller may call this number to confirm.
                </p>
              </section>

              <section className="store-checkout-block">
                <h2>Payment method</h2>
                <div className="store-payment-options">
                  {paymentOptions.map(({ id, name, icon: Icon, note }) => (
                    <label key={id} className={`store-payment-option ${form.payment_method === id ? 'active' : ''}`}>
                      <input
                        type="radio"
                        name="payment_method"
                        value={id}
                        checked={form.payment_method === id}
                        onChange={handleChange}
                      />
                      <Icon size={20} />
                      <span>
                        <strong>{name}</strong>
                        <small>{note}</small>
                      </span>
                    </label>
                  ))}
                </div>
                <p className="store-cart-note">
                  This demo collects no card or wallet credentials. Payment is arranged directly with the Bahir Dar seller.
                </p>
              </section>

              {error && <div className="store-alert error">{error}</div>}

              <button type="submit" className="store-button primary full" disabled={placing}>
                {placing ? 'Placing order…' : `Place order · ${formatETB(subtotal)}`}
              </button>
            </div>

            <aside className="store-cart-summary">
              <h2>Your order</h2>
              {items.map((item) => (
                <div key={item.id} className="store-checkout-item">
                  <span>{item.quantity} × {item.name}</span>
                  <strong>{formatETB(item.price * item.quantity)}</strong>
                </div>
              ))}
              <div className="store-cart-total">
                <span>Total</span>
                <strong>{formatETB(subtotal)}</strong>
              </div>
              <p className="store-cart-note">
                Stock is checked again when the order is placed. If an item has just sold out, you will be asked to adjust the cart.
              </p>
            </aside>
          </form>
        )}
      </main>

      <StoreFooter />
    </div>
  );
};
