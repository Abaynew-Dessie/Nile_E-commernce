import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ShoppingBag, Star } from 'lucide-react';
import { formatETB } from '../../utils/format';
import { useCart } from '../../hooks/useCart';

export const ProductCard = ({ product }) => {
  const { addItem } = useCart();
  const hasDiscount = Number(product.discount_price) > 0;

  return (
    <article className="product-card">
      <Link to={`/product/${product.slug}`} className="product-card-media">
        {product.image_url ? (
          <img src={product.image_url} alt={product.name} loading="lazy" />
        ) : (
          <div className="product-card-placeholder">✦</div>
        )}
        {hasDiscount && (
          <span className="product-card-badge">
            Save {Math.round(((product.price - product.discount_price) / product.price) * 100)}%
          </span>
        )}
        {!product.in_stock && <span className="product-card-soldout">Sold out</span>}
      </Link>

      <div className="product-card-body">
        <p className="product-card-category">{product.category?.name || 'Cultural cloth'}</p>
        <h3>
          <Link to={`/product/${product.slug}`}>{product.name}</Link>
        </h3>

        <div className="product-card-rating">
          <Star size={13} />
          <span>{product.rating || 'New'}</span>
          {product.reviews_count > 0 && <small>({product.reviews_count})</small>}
        </div>

        <div className="product-card-footer">
          <div>
            <strong>{formatETB(product.effective_price)}</strong>
            {hasDiscount && <s>{formatETB(product.price)}</s>}
          </div>

          <button
            type="button"
            className="product-card-add"
            disabled={!product.in_stock}
            onClick={() => addItem(product)}
            aria-label={`Add ${product.name} to cart`}
          >
            <ShoppingBag size={16} />
          </button>
        </div>

        {product.shop?.location && (
          <p className="product-card-shop">
            <MapPin size={12} /> {product.shop.name} · {product.shop.location}
          </p>
        )}
      </div>
    </article>
  );
};
