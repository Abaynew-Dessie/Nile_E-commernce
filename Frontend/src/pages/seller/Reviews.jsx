import React, { useState, useEffect } from 'react';
import { Star, MessageSquare, ThumbsUp, RefreshCw } from 'lucide-react';
import api from '../../services/api';
import './Reviews.css';

export const Reviews = () => {
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState({ average: 0, total: 0 });

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const response = await api.get('/seller/reviews');
      setReviews(response.data.data || []);
      setStats({
        average: response.data.average_rating || 0,
        total: response.data.total_reviews || 0,
      });
    } catch (err) {
      console.warn('Failed to fetch reviews:', err);
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <Star
        key={index}
        size={16}
        className={index < rating ? 'rv-star-filled' : 'rv-star-empty'}
      />
    ));
  };

  if (loading) {
    return <div className="rv-loading">Loading customer reviews...</div>;
  }

  return (
    <div className="rv-container">
      <div className="rv-header">
        <div>
          <h1 className="rv-title">Customer Reviews</h1>
          <p className="rv-subtitle">Manage and respond to feedback from your buyers.</p>
        </div>
        <div className="rv-summary-card">
          <div className="rv-score">{stats.average.toFixed(1)}</div>
          <div className="rv-stars">{renderStars(Math.round(stats.average))}</div>
          <div className="rv-count">{stats.total} total reviews</div>
        </div>
      </div>

      {reviews.length === 0 ? (
        <div className="rv-empty">
          <MessageSquare size={40} />
          <p>No customer reviews yet.</p>
        </div>
      ) : (
        <div className="rv-list">
          {reviews.map((rev) => (
            <div key={rev.id} className="rv-card">
              <div className="rv-card-header">
                <div>
                  <h4 className="rv-customer">{rev.user_name || 'Anonymous Buyer'}</h4>
                  <span className="rv-product">Item: {rev.product_name}</span>
                </div>
                <span className="rv-date">{rev.created_at}</span>
              </div>

              <div className="rv-rating">{renderStars(rev.rating)}</div>
              <p className="rv-comment">{rev.comment}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};