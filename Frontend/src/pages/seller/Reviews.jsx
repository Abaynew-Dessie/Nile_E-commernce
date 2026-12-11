import React, { useEffect, useState } from 'react';
import { MessageSquare, RefreshCw, Star } from 'lucide-react';
import { reviewService } from '../../services/reviewService';
import { formatDate } from '../../utils/format';
import './Reviews.css';

export const Reviews = () => {
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState({ average: 0, total: 0 });
  const [error, setError] = useState('');
  const [replyDrafts, setReplyDrafts] = useState({});
  const [savingId, setSavingId] = useState(null);

  const fetchReviews = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await reviewService.getReviews();
      setReviews(data.reviews || []);
      setSummary(data.summary || { average: 0, total: 0 });
    } catch {
      setReviews([]);
      setError('Reviews could not be loaded. Please refresh.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleReply = async (reviewId) => {
    const reply = (replyDrafts[reviewId] || '').trim();
    if (!reply) return;

    setSavingId(reviewId);
    setError('');
    try {
      const result = await reviewService.sendReply(reviewId, reply);
      setReviews((prev) =>
        prev.map((review) => (review.id === reviewId ? { ...review, reply: result.review.reply } : review))
      );
      setReplyDrafts((prev) => ({ ...prev, [reviewId]: '' }));
    } catch {
      setError('Your reply could not be saved.');
    } finally {
      setSavingId(null);
    }
  };

  const renderStars = (rating) =>
    Array.from({ length: 5 }, (_, index) => (
      <Star
        key={index}
        size={16}
        className={index < rating ? 'rv-star-filled' : 'rv-star-empty'}
      />
    ));

  if (loading) return <div className="rv-loading">Loading customer reviews…</div>;

  return (
    <div className="rv-container">
      <div className="rv-header">
        <div>
          <h1 className="rv-title">Customer Reviews</h1>
          <p className="rv-subtitle">Manage and respond to feedback from your buyers.</p>
        </div>
        <div className="rv-summary-card">
          <div className="rv-score">{Number(summary.average || 0).toFixed(1)}</div>
          <div className="rv-stars">{renderStars(Math.round(summary.average || 0))}</div>
          <div className="rv-count">{summary.total || 0} total reviews</div>
        </div>
      </div>

      {error && <div className="rv-error">{error}</div>}

      {reviews.length === 0 ? (
        <div className="rv-empty">
          <MessageSquare size={40} />
          <p>No customer reviews yet.</p>
        </div>
      ) : (
        <div className="rv-list">
          {reviews.map((review) => (
            <div key={review.id} className="rv-card">
              <div className="rv-card-header">
                <div>
                  <h4 className="rv-customer">{review.user_name || 'Customer'}</h4>
                  <span className="rv-product">Item: {review.product_name || '—'}</span>
                </div>
                <span className="rv-date">{formatDate(review.created_at)}</span>
              </div>

              <div className="rv-rating">{renderStars(review.rating)}</div>
              {review.comment && <p className="rv-comment">{review.comment}</p>}

              {review.reply ? (
                <div className="rv-reply">
                  <strong>Your reply</strong>
                  <p>{review.reply}</p>
                </div>
              ) : (
                <div className="rv-reply-form">
                  <textarea
                    rows="2"
                    placeholder="Reply to this customer…"
                    value={replyDrafts[review.id] || ''}
                    onChange={(event) =>
                      setReplyDrafts((prev) => ({ ...prev, [review.id]: event.target.value }))
                    }
                  />
                  <button
                    type="button"
                    onClick={() => handleReply(review.id)}
                    disabled={savingId === review.id || !(replyDrafts[review.id] || '').trim()}
                  >
                    {savingId === review.id ? <RefreshCw size={14} className="spin" /> : 'Post reply'}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
