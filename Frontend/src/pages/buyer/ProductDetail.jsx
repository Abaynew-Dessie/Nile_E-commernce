import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, MapPin, Minus, Plus, ShoppingBag, Store, Truck } from 'lucide-react';
import { StoreHeader } from '../../components/store/StoreHeader';
import { StoreFooter } from '../../components/store/StoreFooter';
import { ProductCard } from '../../components/store/ProductCard';
import { RatingStars } from '../../components/store/RatingStars';
import { storefrontService } from '../../services/storefrontService';
import { useCart } from '../../hooks/useCart';
import { useAuth } from '../../hooks/useAuth';
import { formatDate, formatETB } from '../../utils/format';
import './Storefront.css';

export const ProductDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { user } = useAuth();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [added, setAdded] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewMessage, setReviewMessage] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadProduct = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await storefrontService.getProduct(slug);
      setData(result);
      setActiveImage(0);
    } catch {
      setError('This piece could not be found. It may have been removed from the catalogue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProduct();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const product = data?.product;

  const handleAdd = () => {
    if (!product) return;
    addItem(product, quantity);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  const handleBuyNow = () => {
    if (!product) return;
    addItem(product, quantity);
    navigate('/checkout');
  };

  const handleReview = async (event) => {
    event.preventDefault();
    setReviewError('');
    setReviewMessage('');
    setSubmittingReview(true);

    try {
      await storefrontService.addReview(product.id, { rating, comment });
      setReviewMessage('Thank you — your review is live.');
      setComment('');
      await loadProduct();
    } catch (err) {
      const message = err.response?.data?.message || 'Your review could not be saved.';
      setReviewError(message);
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="store-shell">
        <StoreHeader />
        <div className="store-loading">Loading the piece…</div>
        <StoreFooter />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="store-shell">
        <StoreHeader />
        <div className="store-empty">
          <h3>Piece not found</h3>
          <p>{error}</p>
          <Link to="/" className="store-button primary">Back to the collection</Link>
        </div>
        <StoreFooter />
      </div>
    );
  }

  const hasDiscount = Number(product.discount_price) > 0;
  const images = product.images?.length ? product.images : [{ id: 'fallback', url: null }];

  return (
    <div className="store-shell">
      <StoreHeader />

      <main className="store-product-page">
        <Link to="/" className="store-back-link"><ArrowLeft size={15} /> All cloth</Link>

        <div className="store-product-layout">
          <div className="store-product-gallery">
            <div className="store-product-main-image">
              {images[activeImage]?.url ? (
                <img src={images[activeImage].url} alt={product.name} />
              ) : (
                <div className="product-card-placeholder">✦</div>
              )}
            </div>
            {images.length > 1 && (
              <div className="store-product-thumbs">
                {images.map((image, index) => (
                  <button
                    key={image.id}
                    type="button"
                    className={index === activeImage ? 'active' : ''}
                    onClick={() => setActiveImage(index)}
                  >
                    <img src={image.url} alt={`${product.name} view ${index + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="store-product-info">
            <p className="store-eyebrow">{product.category?.name || 'Cultural cloth'}</p>
            <h1>{product.name}</h1>

            <div className="store-product-rating">
              <RatingStars value={product.rating} />
              <span>{product.rating || 'New'} · {product.reviews_count} review{product.reviews_count === 1 ? '' : 's'}</span>
            </div>

            <div className="store-product-price">
              <strong>{formatETB(product.effective_price)}</strong>
              {hasDiscount && <s>{formatETB(product.price)}</s>}
              {hasDiscount && <em>You save {formatETB(product.price - product.discount_price)}</em>}
            </div>

            <p className="store-product-description">{product.description}</p>

            <div className="store-product-stock">
              {product.in_stock ? (
                <><Check size={16} /> In stock · {product.stock_quantity} available</>
              ) : (
                <>Currently sold out</>
              )}
            </div>

            <div className="store-product-buy">
              <div className="store-qty">
                <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">
                  <Minus size={15} />
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock_quantity || 1, q + 1))}
                  aria-label="Increase quantity"
                >
                  <Plus size={15} />
                </button>
              </div>

              <button type="button" className="store-button primary" disabled={!product.in_stock} onClick={handleAdd}>
                <ShoppingBag size={17} /> {added ? 'Added to cart' : 'Add to cart'}
              </button>
              <button type="button" className="store-button ghost" disabled={!product.in_stock} onClick={handleBuyNow}>
                Buy now
              </button>
            </div>

            <div className="store-product-assurance">
              <span><Truck size={16} /> Delivery across Ethiopia</span>
              <span><Store size={16} /> Direct from the workshop</span>
            </div>

            {product.shop && (
              <Link to={`/shops/${product.shop.id}`} className="store-product-shop">
                <div>
                  <p>Woven by</p>
                  <h3>{product.shop.name}</h3>
                  <span><MapPin size={14} /> {product.shop.location || 'Bahir Dar'}</span>
                  {product.shop.description && <p className="store-product-shop-description">{product.shop.description}</p>}
                </div>
                <span className="store-shop-link">Visit workshop →</span>
              </Link>
            )}
          </div>
        </div>

        <section className="store-reviews">
          <div className="store-reviews-head">
            <div>
              <span className="store-eyebrow">Reviews</span>
              <h2>What customers say</h2>
            </div>
            <div className="store-review-summary">
              <strong>{product.rating || '—'}</strong>
              <RatingStars value={product.rating} />
              <span>{product.reviews_count} review{product.reviews_count === 1 ? '' : 's'}</span>
            </div>
          </div>

          <div className="store-reviews-grid">
            <div className="store-review-list">
              {product.reviews?.length ? (
                product.reviews.map((review) => (
                  <article key={review.id} className="store-review-card">
                    <div className="store-review-top">
                      <div>
                        <strong>{review.user_name}</strong>
                        <RatingStars value={review.rating} size={13} />
                      </div>
                      <span>{formatDate(review.created_at)}</span>
                    </div>
                    {review.comment && <p>{review.comment}</p>}
                    {review.reply && (
                      <div className="store-review-reply">
                        <strong>Seller reply</strong>
                        <p>{review.reply}</p>
                      </div>
                    )}
                  </article>
                ))
              ) : (
                <p className="store-muted">No reviews yet. Be the first to write one.</p>
              )}
            </div>

            <form className="store-review-form" onSubmit={handleReview}>
              <h3>Write a review</h3>
              {!user ? (
                <p className="store-muted">
                  <Link to="/login">Sign in</Link> to leave a review for this piece.
                </p>
              ) : (
                <>
                  <label>
                    Rating
                    <select value={rating} onChange={(event) => setRating(Number(event.target.value))}>
                      {[5, 4, 3, 2, 1].map((value) => (
                        <option key={value} value={value}>{value} star{value === 1 ? '' : 's'}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Your review
                    <textarea
                      rows="4"
                      value={comment}
                      onChange={(event) => setComment(event.target.value)}
                      placeholder="How is the weave, the fit, the colour?"
                      required
                    />
                  </label>
                  {reviewMessage && <p className="store-form-success">{reviewMessage}</p>}
                  {reviewError && <p className="store-form-error">{reviewError}</p>}
                  <button type="submit" className="store-button primary" disabled={submittingReview}>
                    {submittingReview ? 'Saving…' : 'Submit review'}
                  </button>
                </>
              )}
            </form>
          </div>
        </section>

        {data.related?.length > 0 && (
          <section className="store-related">
            <div className="store-section-head">
              <div>
                <span className="store-eyebrow">More like this</span>
                <h2>From the same collection</h2>
              </div>
            </div>
            <div className="store-product-grid">
              {data.related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </main>

      <StoreFooter />
    </div>
  );
};
