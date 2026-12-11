export function Stars({ rating, className = "text-sm" }: { rating: number; className?: string }) {
  const rounded = Math.round(rating);
  return (
    <span className={className} role="img" aria-label={`${rating.toFixed(1)} out of 5 stars`}>
      <span className="text-amber-400">{"★".repeat(rounded)}</span>
      <span className="text-slate-300">{"★".repeat(5 - rounded)}</span>
    </span>
  );
}
