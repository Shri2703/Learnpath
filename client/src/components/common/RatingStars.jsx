import { Star } from 'lucide-react';
import clsx from 'clsx';

export function RatingStars({ rating = 0, size = 14, showValue = true, count }) {
  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            // eslint-disable-next-line react/no-array-index-key
            key={i}
            size={size}
            className={clsx(
              i < Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'fill-navy-100 text-navy-100'
            )}
          />
        ))}
      </div>
      {showValue ? <span className="text-xs font-semibold text-navy-700">{rating.toFixed(1)}</span> : null}
      {count !== undefined ? <span className="text-xs text-navy-400">({count.toLocaleString()})</span> : null}
    </div>
  );
}
