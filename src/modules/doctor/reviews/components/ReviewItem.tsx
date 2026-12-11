"use client";

import { useState } from "react";
import { formatDate, humanize, timeAgo } from "@/core/format";
import { useApiAction } from "@/core/notifications/useApiAction";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Textarea } from "@/components/ui/Field";
import { REPLY_MAX_LENGTH, useDeleteReviewReplyMutation, useReplyToReviewMutation, type ReceivedReview } from "../api";
import { Stars } from "./Stars";

export function ReviewItem({ review }: { review: ReceivedReview }) {
  const run = useApiAction();
  const [reply, replying] = useReplyToReviewMutation();
  const [removeReply, removing] = useDeleteReviewReplyMutation();
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(review.doctorReply?.text ?? "");
  const [confirmRemove, setConfirmRemove] = useState(false);
  const canReply = review.status === "published";

  const save = async () => {
    const ok = await run(() => reply({ id: review.id, text: text.trim() }).unwrap(), { success: review.doctorReply ? "Reply updated" : "Reply posted" });
    if (ok !== undefined) setEditing(false);
  };

  return (
    <li className="px-5 py-5 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Stars rating={review.rating} />
            <span className="text-sm font-medium text-slate-900">{review.reviewer.displayName}</span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            {timeAgo(review.createdAt)}
            {review.visitDate ? ` · Visited ${formatDate(review.visitDate)}` : ""}
            {review.consultationMode ? ` · ${humanize(review.consultationMode)}` : ""}
            {review.editedAt ? " · edited" : ""}
          </p>
        </div>
        <div className="flex gap-1">
          {review.isVerifiedVisit && <Badge tone="green">Verified visit</Badge>}
          {review.status !== "published" && <Badge tone="red">{humanize(review.status)}</Badge>}
        </div>
      </div>
      {review.comment ? <p className="mt-3 whitespace-pre-line text-sm text-slate-700">{review.comment}</p> : <p className="mt-3 text-sm italic text-slate-400">No written comment.</p>}
      {review.moderationReason && <p className="mt-2 text-xs text-rose-700">Moderation note: {review.moderationReason}</p>}

      {editing ? (
        <div className="mt-4 space-y-2">
          <Textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} maxLength={REPLY_MAX_LENGTH} aria-label="Your reply" placeholder="Thank the patient or respond to their feedback. Don't share medical details publicly." autoFocus />
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-slate-400">{text.length}/{REPLY_MAX_LENGTH}</span>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" onClick={() => { setEditing(false); setText(review.doctorReply?.text ?? ""); }} disabled={replying.isLoading}>Cancel</Button>
              <Button size="sm" onClick={save} loading={replying.isLoading} disabled={!text.trim()}>Post reply</Button>
            </div>
          </div>
        </div>
      ) : review.doctorReply ? (
        <div className="mt-4 rounded-xl border-l-4 border-teal-400 bg-teal-50/50 px-4 py-3">
          <p className="text-xs font-semibold text-teal-800">Your reply · {timeAgo(review.doctorReply.updatedAt ?? review.doctorReply.repliedAt)}</p>
          <p className="mt-1 whitespace-pre-line text-sm text-slate-700">{review.doctorReply.text}</p>
          {canReply && (
            <div className="mt-2 flex gap-1">
              <Button size="sm" variant="ghost" onClick={() => setEditing(true)}>Edit</Button>
              <Button size="sm" variant="ghost" className="text-rose-700 hover:bg-rose-50" onClick={() => setConfirmRemove(true)}>Delete</Button>
            </div>
          )}
        </div>
      ) : (
        canReply && <Button size="sm" variant="secondary" className="mt-4" onClick={() => setEditing(true)}>Reply</Button>
      )}

      <ConfirmDialog
        open={confirmRemove}
        onClose={() => setConfirmRemove(false)}
        loading={removing.isLoading}
        title="Delete your reply?"
        description="Your public reply will be removed. The review stays."
        confirmLabel="Delete reply"
        onConfirm={async () => {
          const ok = await run(() => removeReply(review.id).unwrap(), { success: "Reply deleted" });
          if (ok !== undefined) {
            setConfirmRemove(false);
            setText("");
          }
        }}
      />
    </li>
  );
}
