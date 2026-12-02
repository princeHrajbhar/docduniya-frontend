"use client";

import { QueryState } from "@/shared/ui/data";
import { ActionButton, ActionForm, TextArea } from "@/shared/ui/forms";
import { Empty, formatDate, Metric, PageHeading, Panel, StatusBadge } from "@/shared/ui/ui";
import { useDeleteReplyMutation, useListReceivedReviewsQuery, useReplyToReviewMutation } from "../api";

export function DoctorReviewsScreen() {
  const query = useListReceivedReviewsQuery({ limit: 50 });
  const [reply] = useReplyToReviewMutation();
  const [removeReply] = useDeleteReplyMutation();
  return (
    <>
      <PageHeading eyebrow="Practice" title="Patient reviews" description="Reply publicly. Doctors can't edit or delete a patient's rating." />
      <QueryState query={query}>
        {({ items, raw }) => {
          const summary = raw.summary as { averageRating: number; totalReviews: number; fiveStar: number };
          return (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-3">
                <Metric label="Average rating" value={summary.totalReviews ? summary.averageRating.toFixed(1) : "—"} />
                <Metric label="Reviews" value={summary.totalReviews} />
                <Metric label="Five-star" value={summary.fiveStar} />
              </div>
              <Panel eyebrow="Feedback" title="Reviews about you">
                {items.length ? (
                  <ul className="space-y-4">
                    {items.map((r) => (
                      <li key={r.id} className="dd-surface-muted rounded-2xl border p-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <p className="dd-text text-sm font-bold">{"★".repeat(r.rating)} <span className="dd-muted font-normal">· {r.reviewer?.displayName ?? "Patient"} · {formatDate(r.createdAt)}</span></p>
                          <StatusBadge value={r.status} />
                        </div>
                        {r.comment && <p className="dd-text-secondary mt-2 text-sm">{r.comment}</p>}
                        {r.doctorReply && (
                          <div className="dd-border mt-3 border-l-2 pl-3">
                            <p className="dd-text-secondary text-sm">{r.doctorReply.text}</p>
                            <div className="mt-2"><ActionButton action={() => removeReply(r.id).unwrap()} confirm="Confirm remove">Remove reply</ActionButton></div>
                          </div>
                        )}
                        <details className="mt-3">
                          <summary className="dd-accent cursor-pointer text-xs font-black">{r.doctorReply ? "Edit reply" : "Reply"}</summary>
                          <ActionForm submit="Save reply" success="Reply saved." className="mt-3" onSubmit={(form) => reply({ id: r.id, text: String(form.get("text")) }).unwrap()}>
                            <TextArea name="text" title="Your reply" required defaultValue={r.doctorReply?.text} maxLength={1000} />
                          </ActionForm>
                        </details>
                      </li>
                    ))}
                  </ul>
                ) : <Empty title="No reviews yet" />}
              </Panel>
            </div>
          );
        }}
      </QueryState>
    </>
  );
}
