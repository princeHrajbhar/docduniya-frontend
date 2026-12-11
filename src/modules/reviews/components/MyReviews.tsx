"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatDate, humanize } from "@/core/format";
import { useApiAction } from "@/core/notifications/useApiAction";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { PageHeader } from "@/components/ui/PageHeader";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Spinner";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { Stars } from "@/modules/doctor/reviews/components/Stars";
import { useCreateReviewMutation, useDeleteMyReviewMutation, useMyReviewsQuery, useUpdateMyReviewMutation, type OwnReview } from "../api";
import { ReviewFormModal } from "./ReviewFormModal";

const STATUS_TONE = { published: "green", hidden: "amber", removed: "red" } as const;

/** Reviews the patient wrote; opens "write a review" when linked from a finished appointment. */
export type ReviewPrefill = { doctorId?: string; doctorName?: string; mode?: string; date?: string };

export function MyReviews({ prefill }: { prefill: ReviewPrefill }) {
  const router = useRouter();
  const run = useApiAction();
  const [page, setPage] = useState(1);
  const { data, isLoading, isFetching, isError, error, refetch } = useMyReviewsQuery({ page, limit: 10 });
  const [create, creating] = useCreateReviewMutation();
  const [update, updating] = useUpdateMyReviewMutation();
  const [remove, removing] = useDeleteMyReviewMutation();
  const [editing, setEditing] = useState<OwnReview | null>(null);
  const [deleting, setDeleting] = useState<OwnReview | null>(null);
  const newFor = prefill.doctorId;
  const closeNew = () => router.replace("/patient/reviews");

  return (
    <>
      <PageHeader title="My reviews" description="Reviews help other patients choose. You can edit or delete yours at any time." />
      <Card>
        {isLoading ? (
          <div className="space-y-2 p-5">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-20" />)}</div>
        ) : isError || !data ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : data.items.length === 0 ? (
          <EmptyState icon="⭐" title="No reviews yet" description="After a completed appointment, open it and choose “Review this doctor”." action={<ButtonLink href="/patient/appointments" variant="secondary">My appointments</ButtonLink>} />
        ) : (
          <ul className={isFetching ? "divide-y divide-slate-100 opacity-60" : "divide-y divide-slate-100"}>
            {data.items.map((r) => (
              <li key={r.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start sm:justify-between sm:px-6">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-slate-900">
                    {r.doctor.displayName ?? "Doctor"}{r.doctor.primarySpecialization && <span className="font-normal text-slate-500">· {r.doctor.primarySpecialization}</span>}
                    <Badge tone={STATUS_TONE[r.status as keyof typeof STATUS_TONE] ?? "neutral"}>{humanize(r.status)}</Badge>
                    {r.isAnonymous && <Badge>Anonymous</Badge>}
                  </p>
                  <div className="mt-1 flex items-center gap-2"><Stars rating={r.rating} /><span className="text-xs text-slate-500">{formatDate(r.createdAt)}{r.editedAt ? " · edited" : ""}</span></div>
                  {r.comment && <p className="mt-1 text-sm text-slate-700">{r.comment}</p>}
                  {r.moderationReason && <p className="mt-1 text-xs text-amber-700">Moderator: {r.moderationReason}</p>}
                  {r.doctorReply && <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600"><span className="font-medium text-slate-800">Reply: </span>{r.doctorReply.text}</p>}
                </div>
                <div className="flex shrink-0 gap-2">
                  {r.status !== "removed" && <Button size="sm" variant="secondary" onClick={() => setEditing(r)}>Edit</Button>}
                  <Button size="sm" variant="danger-outline" onClick={() => setDeleting(r)}>Delete</Button>
                </div>
              </li>
            ))}
          </ul>
        )}
        {data && <Pagination pagination={data.pagination} onPageChange={setPage} disabled={isFetching} />}
      </Card>

      <ReviewFormModal
        open={Boolean(newFor)}
        onClose={closeNew}
        title={`Review ${prefill.doctorName || "your doctor"}`}
        initial={{ consultationMode: prefill.mode ?? "", visitDate: prefill.date ?? "" }}
        busy={creating.isLoading}
        onSubmit={(input) => run(() => create({ doctorId: newFor!, ...input }).unwrap(), { success: "Thanks for your review", errorTitle: "Couldn't post the review" })}
      />
      <ReviewFormModal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit review"
        editing
        initial={editing ? { rating: editing.rating, comment: editing.comment ?? "", isAnonymous: editing.isAnonymous, visitDate: editing.visitDate ?? "", consultationMode: editing.consultationMode ?? "" } : undefined}
        busy={updating.isLoading}
        onSubmit={(changes) => run(() => update({ id: editing!.id, changes }).unwrap(), { success: "Review updated" })}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete this review?"
        description="It's removed from the doctor's profile and their rating is recalculated."
        confirmLabel="Delete review"
        loading={removing.isLoading}
        onConfirm={async () => {
          const ok = await run(() => remove(deleting!.id).unwrap(), { success: "Review deleted" });
          if (ok !== undefined) setDeleting(null);
        }}
      />
    </>
  );
}
