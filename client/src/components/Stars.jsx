import { Star } from 'lucide-react';

export default function Stars({ value = 0, size = 14 }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`Rated ${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={size}
          className={value >= n - 0.25 ? 'fill-amber-400 text-amber-400' : value >= n - 0.75 ? 'fill-amber-200 text-amber-400' : 'text-slate-300'}
        />
      ))}
    </div>
  );
}
