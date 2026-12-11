"use client";

import { useState } from "react";
import { formatDate } from "@/core/format";
import { Card, CardHeader } from "@/components/ui/Card";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Spinner";
import { EmptyState } from "@/components/ui/States";
import { RatingSummaryCard } from "@/modules/doctor/reviews/components/RatingSummaryCard";
import { Stars } from "@/modules/doctor/reviews/components/Stars";
import { useDoctorPublicReviewsQuery, useDoctorRatingSummaryQuery } from "../api";

/** A doctor's rating breakdown and published reviews. */
export function DoctorReviewsPanel({ doctorId }: { doctorId: string }) {
  const [page, setPage] = useState(1);
  const summary = useDoctorRatingSummaryQuery(doctorId);
  const reviews = useDoctorPublicReviewsQuery({ doctorId, params: { page, limit: 5 } });

  return (
    <div className="space-y-4">
      {summary.isLoading ? <Skeleton className="h-36" /> : summary.data && <RatingSummaryCard summary={summary.data} />}
      <Card>
        <CardHeader title="What patients say" />
        {reviews.isLoading ? (
          <div className="space-y-2 p-5"><Skeleton className="h-16" /><Skeleton className="h-16" /></div>
        ) : !reviews.data || reviews.data.items.length === 0 ? (
          <EmptyState title="No reviews yet" className="py-8" />
        ) : (
          <ul className="divide-y divide-slate-100">
            {reviews.data.items.map((r) => (
              <li key={r.id} className="px-5 py-4 sm:px-6">
                <div className="flex items-center justify-between gap-2"><Stars rating={r.rating} /><span className="text-xs text-slate-500">{r.reviewer.displayName} · {formatDate(r.createdAt)}{r.isVerifiedVisit ? " · verified visit" : ""}</span></div>
                {r.comment && <p className="mt-1 text-sm text-slate-700">{r.comment}</p>}
                {r.doctorReply && <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600"><span className="font-medium text-slate-800">Doctor&apos;s reply: </span>{r.doctorReply.text}</p>}
              </li>
            ))}
          </ul>
        )}
        {reviews.data && reviews.data.pagination.totalPages > 1 && <Pagination pagination={reviews.data.pagination} onPageChange={setPage} disabled={reviews.isFetching} />}
      </Card>
    </div>
  );
}
