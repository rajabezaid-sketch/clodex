import { useState } from 'react';
import { Star } from 'lucide-react';
import { cn } from '../lib/utils';

export function StarRating({ 
  rating = 0, 
  maxStars = 5, 
  size = 'md',
  interactive = false,
  onChange,
  showCount = false,
  count = 0,
  className = ''
}) {
  const [hoverRating, setHoverRating] = useState(0);
  
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
    xl: 'w-8 h-8'
  };
  
  const sizeClass = sizes[size] || sizes.md;
  
  const handleClick = (value) => {
    if (interactive && onChange) {
      onChange(value);
    }
  };
  
  const displayRating = hoverRating || rating;
  
  return (
    <div className={cn("flex items-center gap-1", className)} data-testid="star-rating-container">
      <div className="flex items-center" data-testid="stars-container">
        {[...Array(maxStars)].map((_, index) => {
          const starValue = index + 1;
          const isFilled = displayRating >= starValue;
          const isHalfFilled = !isFilled && displayRating > index && displayRating < starValue;
          
          return (
            <button
              key={index}
              type="button"
              data-testid={`star-${starValue}${interactive ? '-interactive' : ''}`}
              onClick={() => handleClick(starValue)}
              onMouseEnter={() => interactive && setHoverRating(starValue)}
              onMouseLeave={() => interactive && setHoverRating(0)}
              className={cn(
                "transition-transform",
                interactive && "cursor-pointer hover:scale-110",
                !interactive && "cursor-default"
              )}
              disabled={!interactive}
            >
              <Star
                className={cn(
                  sizeClass,
                  "transition-colors",
                  isFilled && "fill-yellow-400 text-yellow-400",
                  isHalfFilled && "fill-yellow-400/50 text-yellow-400",
                  !isFilled && !isHalfFilled && "text-gray-300 dark:text-gray-600"
                )}
              />
            </button>
          );
        })}
      </div>
      
      {showCount && (
        <span className="text-sm text-[var(--text-secondary)] ml-1">
          {rating > 0 ? `${rating.toFixed(1)}` : '0.0'}
          {count > 0 && <span className="ml-1">({count})</span>}
        </span>
      )}
    </div>
  );
}

export function RatingDisplay({ rating, count, size = 'md' }) {
  return (
    <StarRating 
      rating={rating} 
      size={size} 
      showCount={true} 
      count={count}
      interactive={false}
    />
  );
}

export function RatingInput({ value, onChange, size = 'lg' }) {
  return (
    <StarRating 
      rating={value} 
      size={size} 
      interactive={true}
      onChange={onChange}
    />
  );
}

export default StarRating;
