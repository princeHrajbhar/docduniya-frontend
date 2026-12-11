"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Spinner";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { Tabs } from "@/components/ui/Tabs";
import { useReceivedReviewsQuery, type ReviewListParams } from "../api";
import { RatingSummaryCard } from "./RatingSummaryCard";
import { ReviewItem } from "./ReviewItem";

const FILTERS = [
  { value: "", label: "All" },
  { value: "false", label: "Awaiting reply" },
  { value: "true", label: "Replied" },
] as const;

export function ReviewsPage() {
  const [hasReply, setHasReply] = useState<NonNullable<ReviewListParams["hasReply"]>>("");
  const [page, setPage] = useState(1);
  const { data, isLoading, isFetching, isError, error, refetch } = useReceivedReviewsQuery({ page, limit: 10, hasReply });

  return (
    <>
      <PageHeader title="Reviews" description="What patients say about you. Replies are public." />
      {isLoading ? (
        <div className="space-y-4"><Skeleton className="h-40" /><Skeleton className="h-64" /></div>
      ) : isError || !data ? (
        <Card><ErrorState error={error} onRetry={refetch} /></Card>
      ) : (
        <div className="space-y-6">
          <RatingSummaryCard summary={data.summary} />
          <Card>
            <div className="border-b border-slate-100 p-4 sm:px-6">
              <Tabs label="Filter reviews" items={FILTERS} value={hasReply} onChange={(v) => { setHasReply(v); setPage(1); }} />
            </div>
            {data.items.length === 0 ? (
              <EmptyState icon="⭐" title={hasReply ? "Nothing here" : "No reviews yet"} description={hasReply ? "Try another filter." : "Reviews from your patients will appear here."} />
            ) : (
              <ul className={`divide-y divide-slate-100 ${isFetching ? "opacity-60" : ""}`}>
                {data.items.map((r) => <ReviewItem key={r.id} review={r} />)}
              </ul>
            )}
            <Pagination pagination={data.pagination} onPageChange={setPage} disabled={isFetching} />
          </Card>
        </div>
      )}
    </>
  );
}
