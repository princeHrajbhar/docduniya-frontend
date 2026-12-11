import type { Pagination as PaginationData } from "@/core/api/types";
import { Button } from "./Button";

export function Pagination({ pagination, onPageChange, disabled }: { pagination: PaginationData; onPageChange: (page: number) => void; disabled?: boolean }) {
  const { page, totalPages, total, limit } = pagination;
  if (total === 0) return null;
  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);
  return (
    <nav aria-label="Pagination" className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 text-sm text-slate-600 sm:flex-row sm:px-6">
      <p>
        Showing <span className="font-medium text-slate-900">{from.toLocaleString()}</span>–<span className="font-medium text-slate-900">{to.toLocaleString()}</span> of{" "}
        <span className="font-medium text-slate-900">{total.toLocaleString()}</span>
      </p>
      <div className="flex items-center gap-2">
        <Button size="sm" variant="secondary" disabled={disabled || page <= 1} onClick={() => onPageChange(page - 1)}>← Previous</Button>
        <span className="px-1 text-xs">Page {page} of {Math.max(totalPages, 1)}</span>
        <Button size="sm" variant="secondary" disabled={disabled || page >= totalPages} onClick={() => onPageChange(page + 1)}>Next →</Button>
      </div>
    </nav>
  );
}
