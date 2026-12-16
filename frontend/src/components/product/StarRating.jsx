const STAR = 'M10 1.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.600 7.700l5.800-.8z';

/** Rating out of 5 with an optional count. Renders nothing until there is a rating. */
export default function StarRating({ averageRating, reviewCount }) {
  const value = Math.min(5, Math.max(0, Number(averageRating) || 0));
  const count = Math.max(0, parseInt(reviewCount, 10) || 0);
  if (value === 0) return null;
  return (
    <span className="s-stars">
      <svg viewBox="0 0 104 20" role="img" aria-label={`Rated ${value.toFixed(1)} out of 5`}>
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={STAR} transform={`translate(${i * 21} 0)`} fill={i < Math.round(value) ? 'var(--gm-ribbon)' : 'var(--gm-line-strong)'} />
        ))}
      </svg>
      {count > 0 && <span>{count} review{count === 1 ? '' : 's'}</span>}
    </span>
  );
}

export function StarIcon() {
  return <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden><path d={STAR} /></svg>;
}
