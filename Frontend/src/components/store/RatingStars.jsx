import React from 'react';
import { Star } from 'lucide-react';

export const RatingStars = ({ value = 0, size = 15 }) => (
  <span className="rating-stars" aria-label={`${value} out of 5 stars`}>
    {Array.from({ length: 5 }, (_, index) => (
      <Star
        key={index}
        size={size}
        className={index < Math.round(value) ? 'is-filled' : 'is-empty'}
      />
    ))}
  </span>
);
