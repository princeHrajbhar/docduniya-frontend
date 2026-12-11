"use client";

import { useState } from "react";
import { localToday, toDateInput } from "@/core/format";
import { options } from "@/core/options";
import { Button } from "@/components/ui/Button";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { CONSULTATION_MODES } from "@/modules/doctor/constants";
import { COMMENT_MAX_LENGTH, type ReviewInput } from "../api";

export type ReviewValues = { rating: number; comment: string; isAnonymous: boolean; visitDate: string; consultationMode: string };

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  initial?: Partial<ReviewValues>;
  /** Receives create-style values (empty fields left out) or, when editing, only what changed. */
  onSubmit: (input: ReviewInput & { rating: number }) => Promise<unknown>;
  editing?: boolean;
  busy?: boolean;
  allowAnonymous?: boolean;
};

export function ReviewFormModal(props: Props) {
  return (
    <Modal open={props.open} onClose={props.onClose} title={props.title} description={props.description}>
      {props.open && <ReviewForm {...props} />}
    </Modal>
  );
}

function ReviewForm({ onClose, initial, onSubmit, editing, busy, allowAnonymous = true }: Props) {
  const start: ReviewValues = { rating: initial?.rating ?? 0, comment: initial?.comment ?? "", isAnonymous: initial?.isAnonymous ?? false, visitDate: toDateInput(initial?.visitDate) || "", consultationMode: initial?.consultationMode ?? "" };
  const [v, setV] = useState<ReviewValues>(start);
  const [error, setError] = useState("");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (v.rating < 1) return setError("Pick a star rating");
    setError("");
    let input: ReviewInput & { rating: number };
    if (editing) {
      input = { rating: v.rating };
      if (v.comment.trim() !== start.comment.trim()) input.comment = v.comment.trim() || null;
      if (v.isAnonymous !== start.isAnonymous) input.isAnonymous = v.isAnonymous;
      if (v.visitDate !== start.visitDate) input.visitDate = v.visitDate || null;
      if (v.consultationMode !== start.consultationMode) input.consultationMode = v.consultationMode || null;
    } else {
      input = { rating: v.rating, isAnonymous: v.isAnonymous, ...(v.comment.trim() ? { comment: v.comment.trim() } : {}), ...(v.visitDate ? { visitDate: v.visitDate } : {}), ...(v.consultationMode ? { consultationMode: v.consultationMode } : {}) };
    }
    const ok = await onSubmit(input);
    if (ok !== undefined) onClose();
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <p className="text-sm font-medium text-slate-700">Your rating</p>
        <div className="mt-1 flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" aria-label={`${n} star${n === 1 ? "" : "s"}`} aria-pressed={v.rating === n} onClick={() => setV((x) => ({ ...x, rating: n }))} className={n <= v.rating ? "text-3xl leading-none text-amber-400" : "text-3xl leading-none text-slate-300 hover:text-amber-200"}>★</button>
          ))}
        </div>
        {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
      </div>
      <Field label="Your experience" hint="Optional. Be specific and kind; no personal details.">
        {(p) => <Textarea {...p} rows={4} maxLength={COMMENT_MAX_LENGTH} value={v.comment} onChange={(e) => setV((x) => ({ ...x, comment: e.target.value }))} />}
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Visit date">{(p) => <Input {...p} type="date" max={localToday()} value={v.visitDate} onChange={(e) => setV((x) => ({ ...x, visitDate: e.target.value }))} />}</Field>
        <Field label="Consultation">{(p) => <Select {...p} value={v.consultationMode} onChange={(e) => setV((x) => ({ ...x, consultationMode: e.target.value }))} placeholder="—" options={options(CONSULTATION_MODES)} />}</Field>
      </div>
      {allowAnonymous && <Checkbox label="Post anonymously" description="Your name is hidden from the doctor and other patients." checked={v.isAnonymous} onChange={(e) => setV((x) => ({ ...x, isAnonymous: e.target.checked }))} />}
      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
        <Button variant="secondary" onClick={onClose} disabled={busy}>Cancel</Button>
        <Button type="submit" loading={busy}>{editing ? "Save review" : "Post review"}</Button>
      </div>
    </form>
  );
}
