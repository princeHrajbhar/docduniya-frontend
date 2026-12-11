"use client";

import { useState } from "react";
import { formatDate, humanize } from "@/core/format";
import { useApiAction } from "@/core/notifications/useApiAction";
import { options } from "@/core/options";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { PageHeader } from "@/components/ui/PageHeader";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Spinner";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { Stars } from "@/modules/doctor/reviews/components/Stars";
import { REVIEW_STATUSES, useAdminDeleteReplyMutation, useAdminDeleteReviewMutation, useAdminReviewsQuery, useAdminUpdateReviewMutation, useModerateReviewMutation, useRecalculateRatingsMutation, type AdminReview } from "../api";
import { ReviewFormModal } from "./ReviewFormModal";

const STATUS_TONE = { published: "green", hidden: "amber", removed: "red" } as const;

/** Every review: search, filter, moderate, correct, delete; rebuild doctor ratings. */
export function AdminReviews({ doctorId }: { doctorId?: string }) {
  const run = useApiAction();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [rating, setRating] = useState("");
  const [hasReply, setHasReply] = useState<"" | "true" | "false">("");
  const [page, setPage] = useState(1);
  const q = useDebouncedValue(search.trim());
  const { data, isLoading, isFetching, isError, error, refetch } = useAdminReviewsQuery({ page, limit: 20, search: q, status, rating: rating ? Number(rating) : undefined, hasReply, doctorId });
  const [recalc, recalculating] = useRecalculateRatingsMutation();
  const [deleteReply, deletingReply] = useAdminDeleteReplyMutation();
  const [remove, removing] = useAdminDeleteReviewMutation();
  const [update, updating] = useAdminUpdateReviewMutation();
  const [moderating, setModerating] = useState<AdminReview | null>(null);
  const [editing, setEditing] = useState<AdminReview | null>(null);
  const [deleting, setDeleting] = useState<AdminReview | null>(null);
  const reset = () => setPage(1);

  return (
    <>
      {!doctorId && (
        <PageHeader
          title="Reviews"
          description="Moderate what patients post about doctors. Hidden and removed reviews don't count towards ratings."
          actions={<Button variant="secondary" loading={recalculating.isLoading} onClick={() => run(() => recalc().unwrap(), { success: "Doctor ratings recalculated" })}>Recalculate ratings</Button>}
        />
      )}
      <Card>
        <div className="grid gap-3 border-b border-slate-100 p-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          <Input type="search" value={search} onChange={(e) => { setSearch(e.target.value); reset(); }} placeholder="Search comments" aria-label="Search reviews" />
          <Select value={status} onChange={(e) => { setStatus(e.target.value); reset(); }} aria-label="Status" placeholder="Any status" options={options(REVIEW_STATUSES)} />
          <Select value={rating} onChange={(e) => { setRating(e.target.value); reset(); }} aria-label="Rating" placeholder="Any rating" options={[5, 4, 3, 2, 1].map((n) => ({ value: String(n), label: `${n} star${n === 1 ? "" : "s"}` }))} />
          <Select value={hasReply} onChange={(e) => { setHasReply(e.target.value as "" | "true" | "false"); reset(); }} aria-label="Reply" options={[{ value: "", label: "With or without reply" }, { value: "true", label: "Doctor replied" }, { value: "false", label: "No reply" }]} />
        </div>
        {isLoading ? (
          <div className="space-y-2 p-5">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-20" />)}</div>
        ) : isError || !data ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : data.items.length === 0 ? (
          <EmptyState icon="⭐" title="No reviews found" />
        ) : (
          <ul className={isFetching ? "divide-y divide-slate-100 opacity-60" : "divide-y divide-slate-100"}>
            {data.items.map((r) => (
              <li key={r.id} className="flex flex-col gap-3 px-5 py-4 sm:px-6 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 text-sm">
                    <Stars rating={r.rating} />
                    <Badge tone={STATUS_TONE[r.status as keyof typeof STATUS_TONE] ?? "neutral"}>{humanize(r.status)}</Badge>
                    {r.isVerifiedVisit && <Badge tone="teal">Verified visit</Badge>}
                    {r.reviewer.isAnonymous && <Badge>Anonymous</Badge>}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    <span className="font-medium text-slate-900">{r.reviewer.displayName ?? "Patient"}</span> on <span className="font-medium text-slate-900">{r.doctor.displayName ?? "doctor"}</span> · {formatDate(r.createdAt)}
                  </p>
                  {r.comment && <p className="mt-1 text-sm text-slate-700">{r.comment}</p>}
                  {r.moderationReason && <p className="mt-1 text-xs text-amber-700">Moderation: {r.moderationReason}</p>}
                  {r.doctorReply && (
                    <div className="mt-2 flex items-start justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600">
                      <span><span className="font-medium text-slate-800">Reply: </span>{r.doctorReply.text}</span>
                      <button type="button" disabled={deletingReply.isLoading} onClick={() => run(() => deleteReply(r.id).unwrap(), { success: "Reply removed" })} className="shrink-0 text-xs font-medium text-rose-700 hover:underline">Remove reply</button>
                    </div>
                  )}
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <Button size="sm" onClick={() => setModerating(r)}>Moderate</Button>
                  <Button size="sm" variant="secondary" onClick={() => setEditing(r)}>Edit</Button>
                  <Button size="sm" variant="danger-outline" onClick={() => setDeleting(r)}>Delete</Button>
                </div>
              </li>
            ))}
          </ul>
        )}
        {data && <Pagination pagination={data.pagination} onPageChange={setPage} disabled={isFetching} />}
      </Card>

      <ModerateModal review={moderating} onClose={() => setModerating(null)} />
      <ReviewFormModal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit review"
        description="Correct a review on the patient's behalf (e.g. remove personal details)."
        editing
        initial={editing ? { rating: editing.rating, comment: editing.comment ?? "", isAnonymous: editing.reviewer.isAnonymous, visitDate: editing.visitDate ?? "", consultationMode: editing.consultationMode ?? "" } : undefined}
        busy={updating.isLoading}
        onSubmit={(changes) => run(() => update({ id: editing!.id, changes }).unwrap(), { success: "Review updated" })}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete this review permanently?"
        description="Prefer Moderate → Removed to keep an audit trail. Deleting can't be undone."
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

function ModerateModal({ review, onClose }: { review: AdminReview | null; onClose: () => void }) {
  return (
    <Modal open={Boolean(review)} onClose={onClose} title="Moderate review">
      {review && <ModerateForm key={review.id} review={review} onClose={onClose} />}
    </Modal>
  );
}

function ModerateForm({ review, onClose }: { review: AdminReview; onClose: () => void }) {
  const run = useApiAction();
  const [moderate, { isLoading }] = useModerateReviewMutation();
  const [status, setStatus] = useState(review.status);
  const [reason, setReason] = useState(review.moderationReason ?? "");
  const needsReason = status !== "published" && !reason.trim();
  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const ok = await run(() => moderate({ id: review.id, status, ...(reason.trim() ? { reason: reason.trim() } : {}) }).unwrap(), { success: (r) => `Review ${r.status}` });
        if (ok !== undefined) onClose();
      }}
    >
      <Field label="Visibility">{(p) => <Select {...p} value={status} onChange={(e) => setStatus(e.target.value)} options={options(REVIEW_STATUSES)} />}</Field>
      <Field label="Reason" hint={status !== "published" ? "Required; shown to the patient and doctor." : "Optional"}>{(p) => <Textarea {...p} rows={3} maxLength={1000} value={reason} onChange={(e) => setReason(e.target.value)} />}</Field>
      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
        <Button variant="secondary" onClick={onClose} disabled={isLoading}>Cancel</Button>
        <Button type="submit" loading={isLoading} disabled={needsReason}>Save</Button>
      </div>
    </form>
  );
}
