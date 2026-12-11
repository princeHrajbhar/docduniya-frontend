import { Card } from "@/components/ui/Card";
import type { RatingSummary } from "../api";
import { Stars } from "./Stars";

const ROWS = [
  [5, "fiveStar"],
  [4, "fourStar"],
  [3, "threeStar"],
  [2, "twoStar"],
  [1, "oneStar"],
] as const;

export function RatingSummaryCard({ summary }: { summary: RatingSummary }) {
  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
        <div className="text-center sm:w-40">
          <p className="text-4xl font-bold text-slate-900">{summary.averageRating.toFixed(1)}</p>
          <Stars rating={summary.averageRating} className="text-lg" />
          <p className="mt-1 text-sm text-slate-500">{summary.totalReviews.toLocaleString()} review{summary.totalReviews === 1 ? "" : "s"}</p>
        </div>
        <ul className="flex-1 space-y-1.5" aria-label="Rating breakdown">
          {ROWS.map(([stars, key]) => {
            const count = summary[key];
            const pct = summary.totalReviews ? Math.round((count / summary.totalReviews) * 100) : 0;
            return (
              <li key={key} className="flex items-center gap-3 text-sm">
                <span className="w-8 text-slate-600">{stars}★</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <span className="block h-full rounded-full bg-amber-400" style={{ width: `${pct}%` }} />
                </span>
                <span className="w-10 text-right text-slate-500">{count}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </Card>
  );
}
