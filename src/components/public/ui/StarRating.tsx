export function StarRating({ rating, className = "" }: { rating: number; className?: string }) {
  const full = Math.round(rating);
  return (
    <span className={`text-amber-400 ${className}`} role="img" aria-label={`${rating} out of 5 stars`}>
      {"★".repeat(full)}
      <span className="text-slate-200">{"★".repeat(5 - full)}</span>
    </span>
  );
}
