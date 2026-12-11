import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PackageOpen } from 'lucide-react';
import { StoreHeader } from '../../components/store/StoreHeader';
import { StoreFooter } from '../../components/store/StoreFooter';
import { storefrontService } from '../../services/storefrontService';
import { storageUrl } from '../../services/api';
import { formatDate, formatETB } from '../../utils/format';
import './Storefront.css';

export const BuyerOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadOrders = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await storefrontService.getMyOrders();
        if (active) setOrders(data.data || []);
      } catch {
        if (active) setError('Your orders could not be loaded. Please refresh or sign in again.');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadOrders();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="store-shell">
      <StoreHeader />

      <main className="store-orders-page">
        <div className="store-section-head">
          <div>
            <span className="store-eyebrow">Your account</span>
            <h1>My orders</h1>
            <p>Track orders placed with Bahir Dar workshops.</p>
          </div>
          <Link to="/" className="store-button ghost">Continue shopping</Link>
        </div>

        {error && <div className="store-alert error">{error}</div>}

        {loading ? (
          <div className="store-loading">Loading your orders…</div>
        ) : orders.length === 0 ? (
          <div className="store-empty">
            <PackageOpen size={38} />
            <h3>No orders yet</h3>
            <p>Your orders will appear here after you check out.</p>
            <Link to="/" className="store-button primary">Explore the collection</Link>
          </div>
        ) : (
          <div className="store-orders-list">
            {orders.map((order) => (
              <article key={order.id} className="store-order-card">
                <header className="store-order-header">
                  <div>
                    <span className="store-eyebrow">Order</span>
                    <h2>#{order.order_number || order.id}</h2>
                    <p className="store-muted">
                      Placed {formatDate(order.created_at)}
                      {order.shop?.shop_name || order.shop?.name ? ` · ${order.shop.shop_name || order.shop.name}` : ''}
                    </p>
                  </div>
                  <div className="store-order-status-group">
                    <span className={`store-status ${order.status}`}>{order.status}</span>
                    <span className={`store-status payment ${order.payment_status}`}>{order.payment_status}</span>
                  </div>
                </header>

                <div className="store-order-items">
                  {order.items?.map((item) => (
                    <div key={item.id} className="store-order-item">
                      <div className="store-order-thumb">
                        {item.product?.images?.[0] ? (
                          <img
                            src={storageUrl(item.product.images[0].image_path)}
                            alt={item.product?.name || 'Product'}
                          />
                        ) : (
                          <span>✦</span>
                        )}
                      </div>
                      <div>
                        <strong>{item.product?.name || 'Cultural cloth'}</strong>
                        <p className="store-muted">{item.quantity} × {formatETB(item.unit_price)}</p>
                      </div>
                      <strong>{formatETB(item.subtotal)}</strong>
                    </div>
                  ))}
                </div>

                <footer className="store-order-footer">
                  <span>
                    {order.payment_method === 'cash'
                      ? 'Cash on delivery'
                      : order.payment_method === 'cbe_birr'
                        ? 'CBE Birr'
                        : 'Telebirr'}
                  </span>
                  <strong>{formatETB(order.total_amount)}</strong>
                </footer>
              </article>
            ))}
          </div>
        )}
      </main>

      <StoreFooter />
    </div>
  );
};
