import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Phone } from 'lucide-react';
import { StoreHeader } from '../../components/store/StoreHeader';
import { StoreFooter } from '../../components/store/StoreFooter';
import { ProductCard } from '../../components/store/ProductCard';
import { storefrontService } from '../../services/storefrontService';
import './Storefront.css';

export const ShopPage = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadShop = async () => {
      setLoading(true);
      setError('');
      try {
        const result = await storefrontService.getShop(id);
        if (active) setData(result);
      } catch {
        if (active) setError('This workshop could not be found.');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadShop();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="store-shell">
        <StoreHeader />
        <div className="store-loading">Loading the workshop…</div>
        <StoreFooter />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="store-shell">
        <StoreHeader />
        <div className="store-empty">
          <h3>Workshop not found</h3>
          <p>{error}</p>
          <Link to="/" className="store-button primary">Back to the collection</Link>
        </div>
        <StoreFooter />
      </div>
    );
  }

  const { shop, products } = data;

  return (
    <div className="store-shell">
      <StoreHeader />

      <main className="store-shop-page">
        <Link to="/" className="store-back-link"><ArrowLeft size={15} /> All cloth</Link>

        <header className="store-shop-hero">
          <div className="store-shop-monogram">
            {shop.name ? shop.name.charAt(0) : 'W'}
          </div>
          <div>
            <span className="store-eyebrow">Bahir Dar workshop</span>
            <h1>{shop.name}</h1>
            <div className="store-shop-meta">
              {shop.location && <span><MapPin size={15} /> {shop.location}</span>}
              {shop.phone && <span><Phone size={15} /> {shop.phone}</span>}
              <span>{shop.products_count} pieces in the collection</span>
            </div>
            {shop.description && <p className="store-shop-about">{shop.description}</p>}
          </div>
        </header>

        <section className="store-catalog">
          <div className="store-section-head">
            <div>
              <span className="store-eyebrow">The collection</span>
              <h2>Pieces from this workshop</h2>
            </div>
          </div>

          {products.length === 0 ? (
            <div className="store-empty">
              <h3>No pieces listed yet</h3>
              <p>This workshop has not published any cloth to the marketplace.</p>
            </div>
          ) : (
            <div className="store-product-grid">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      </main>

      <StoreFooter />
    </div>
  );
};
