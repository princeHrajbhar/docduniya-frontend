"use client";

import { useState } from "react";
import { formatDate, formatDateTime, formatTime, humanize, localToday } from "@/core/format";
import { useApiAction } from "@/core/notifications/useApiAction";
import { options } from "@/core/options";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Spinner";
import { ErrorState } from "@/components/ui/States";
import { SlotPicker } from "@/modules/availability/components/SlotPicker";
import type { Slot } from "@/modules/availability/api";
import { ACTION_LABEL, BOOKING_RULES, CANCEL_CATEGORIES, MODE_ICON, NOTE_FIELDS, NOTE_META, type NoteField, type Perspective, type StatusAction } from "../constants";
import {
  useAppointmentQuery,
  useAppointmentTransitionMutation,
  useCancelAppointmentMutation,
  useConfirmHoldMutation,
  useReleaseHoldMutation,
  useRescheduleAppointmentMutation,
  useUpdateAppointmentNotesMutation,
  type AppointmentDetail,
} from "../api";
import { AppointmentStatusBadge } from "./AppointmentStatusBadge";
import { HoldCountdown } from "./HoldCountdown";

type Panel = "none" | "complete" | "cancel" | "reschedule";

export function AppointmentDetailModal({ id, perspective, onClose }: { id: string | null; perspective: Perspective; onClose: () => void }) {
  return (
    <Modal open={Boolean(id)} onClose={onClose} size="lg" title="Appointment">
      {id && <AppointmentDetailBody key={id} id={id} perspective={perspective} onClose={onClose} />}
    </Modal>
  );
}

function AppointmentDetailBody({ id, perspective, onClose }: { id: string; perspective: Perspective; onClose: () => void }) {
  const { data, isLoading, isError, error, refetch } = useAppointmentQuery({ perspective, id });
  if (isLoading) return <div className="space-y-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-12" />)}</div>;
  if (isError || !data) return <ErrorState error={error} onRetry={refetch} />;
  return <Detail appointment={data} perspective={perspective} onClose={onClose} />;
}

/** Links to the next step for each side (records, history, reviews, follow-ups). */
function RelatedLinks({ a, perspective }: { a: AppointmentDetail; perspective: Perspective }) {
  const seen = ["checked_in", "in_progress", "completed"].includes(a.status);
  const links: { href: string; label: string }[] = [];
  if (perspective === "doctor") {
    if (seen) links.push({ href: `/doctor/records/new?appointmentId=${encodeURIComponent(a.id)}`, label: "Write visit record" });
    links.push({ href: `/doctor/patients/${encodeURIComponent(a.patientId)}`, label: "Patient history" });
  }
  if (perspective === "admin") {
    links.push({ href: `/admin/patients/${encodeURIComponent(a.patientId)}`, label: "Patient profile" });
    links.push({ href: `/admin/records?patientId=${encodeURIComponent(a.patientId)}`, label: "Medical records" });
    links.push({ href: `/admin/doctors/${encodeURIComponent(a.doctorId)}`, label: "Doctor profile" });
  }
  if (perspective === "patient" && a.status === "completed") {
    links.push({ href: `/patient/book/${encodeURIComponent(a.doctorId)}?parent=${encodeURIComponent(a.id)}`, label: "Book a follow-up" });
    links.push({ href: `/patient/reviews?${new URLSearchParams({ doctorId: a.doctorId, doctorName: a.doctorSnapshot.displayName, mode: a.consultationMode, date: a.localDate })}`, label: "Review this doctor" });
  }
  if (links.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {links.map((l) => <ButtonLink key={l.href} href={l.href} size="sm" variant="secondary">{l.label}</ButtonLink>)}
    </div>
  );
}

function Detail({ appointment: a, perspective, onClose }: { appointment: AppointmentDetail; perspective: Perspective; onClose: () => void }) {
  const run = useApiAction();
  const [act, acting] = useAppointmentTransitionMutation();
  const [confirmHold, confirming] = useConfirmHoldMutation();
  const [releaseHold, releasing] = useReleaseHoldMutation();
  const [panel, setPanel] = useState<Panel>("none");
  const [pendingAction, setPendingAction] = useState<StatusAction | null>(null);

  const doAction = async (action: StatusAction) => {
    if (action === "complete") return setPanel("complete");
    setPendingAction(action);
    await run(() => act({ perspective, id: a.id, action }).unwrap(), { success: `${ACTION_LABEL[action]}: done` });
    setPendingAction(null);
  };

  const p = a.patientSnapshot;
  const d = a.doctorSnapshot;
  const isPatient = perspective === "patient";
  const held = a.status === "held";
  const canReschedule = a.actions.canReschedule && perspective !== "doctor";
  const showActions = panel === "none" && (a.actions.statusActions.length > 0 || a.actions.canCancel || canReschedule || (held && isPatient));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-lg font-semibold text-slate-900">{isPatient ? d.displayName : p.fullName}</p>
          <p className="text-sm text-slate-500">
            {isPatient
              ? [d.primarySpecialization, d.qualifications].filter(Boolean).join(" · ")
              : [p.ageYears != null ? `${p.ageYears} yrs` : null, p.gender ? humanize(p.gender) : null, p.phone].filter(Boolean).join(" · ")}
          </p>
          {perspective === "admin" || perspective === "organization" ? <p className="text-sm text-slate-500">with {d.displayName} · {d.primarySpecialization}</p> : null}
        </div>
        <AppointmentStatusBadge status={a.status} />
      </div>

      {held && a.expiresAt && <HoldCountdown expiresAt={a.expiresAt} />}
      {a.availabilityIssue && (
        <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">⚠ The doctor is no longer available at this time{a.availabilityIssue.reason ? ` (${a.availabilityIssue.reason})` : ""}. {isPatient ? "Please reschedule or cancel." : "Reschedule or cancel and let the patient know."}</p>
      )}

      <dl className="grid gap-4 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
        <div><dt className="text-slate-500">When</dt><dd className="font-medium text-slate-900">{formatDate(a.scheduledStart, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}, {formatTime(a.scheduledStart)}–{formatTime(a.scheduledEnd)}</dd></div>
        <div><dt className="text-slate-500">Mode</dt><dd className="font-medium text-slate-900">{MODE_ICON[a.consultationMode]} {humanize(a.consultationMode)}</dd></div>
        <div><dt className="text-slate-500">Reference</dt><dd className="font-mono text-slate-900">{a.appointmentNumber}{a.tokenNumber ? ` · Token ${a.tokenNumber}` : ""}</dd></div>
        <div><dt className="text-slate-500">Type</dt><dd className="text-slate-900">{humanize(a.appointmentType)}{a.priority && a.priority !== "routine" ? ` · ${humanize(a.priority)}` : ""}</dd></div>
        {a.locationSnapshot?.name && (
          <div className="sm:col-span-2"><dt className="text-slate-500">Location</dt><dd className="text-slate-900">{[a.locationSnapshot.name, a.locationSnapshot.address?.line1, a.locationSnapshot.address?.city].filter(Boolean).join(", ")}{a.locationSnapshot.phone ? ` · ${a.locationSnapshot.phone}` : ""}</dd></div>
        )}
        {a.teleconsultation?.joinUrl && (
          <div className="sm:col-span-2"><dt className="text-slate-500">Online visit</dt><dd><a href={perspective === "doctor" && a.teleconsultation.hostUrl ? a.teleconsultation.hostUrl : a.teleconsultation.joinUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-teal-700 hover:underline">Join the consultation</a>{a.teleconsultation.passcode ? ` · passcode ${a.teleconsultation.passcode}` : ""}</dd></div>
        )}
        {a.reasonForVisit && <div className="sm:col-span-2"><dt className="text-slate-500">Reason for visit</dt><dd className="text-slate-900">{a.reasonForVisit}</dd></div>}
        {a.symptoms?.length > 0 && <div className="sm:col-span-2"><dt className="text-slate-500">Symptoms</dt><dd className="text-slate-900">{a.symptoms.join(", ")}{a.symptomsSince ? ` (since ${a.symptomsSince})` : ""}</dd></div>}
        {a.patientNotes && <div className="sm:col-span-2"><dt className="text-slate-500">Patient notes</dt><dd className="whitespace-pre-line text-slate-900">{a.patientNotes}</dd></div>}
        {isPatient && a.patientInstructions && <div className="sm:col-span-2"><dt className="text-slate-500">Instructions from your doctor</dt><dd className="whitespace-pre-line text-slate-900">{a.patientInstructions}</dd></div>}
        {a.cancellation && <div className="sm:col-span-2"><dt className="text-slate-500">Cancelled</dt><dd className="text-slate-900">{humanize(a.cancellation.category)}{a.cancellation.reason ? `: ${a.cancellation.reason}` : ""}{a.cancellation.cancelledByRole ? ` · by ${a.cancellation.cancelledByRole}` : ""}</dd></div>}
        {a.followUp?.isRecommended && <div className="sm:col-span-2"><dt className="text-slate-500">Follow-up</dt><dd className="text-slate-900">{a.followUp.recommendedDate ? formatDate(a.followUp.recommendedDate) : "Recommended"}{a.followUp.notes ? `: ${a.followUp.notes}` : ""}</dd></div>}
        {perspective === "admin" && a.bookingSource && <div><dt className="text-slate-500">Booked via</dt><dd className="text-slate-900">{humanize(a.bookingSource)}</dd></div>}
        {(a.rescheduleCount ?? 0) > 0 && <div><dt className="text-slate-500">Rescheduled</dt><dd className="text-slate-900">{a.rescheduleCount} time{a.rescheduleCount === 1 ? "" : "s"}</dd></div>}
      </dl>

      {showActions && (
        <div className="flex flex-wrap gap-2">
          {held && isPatient && a.actions.canConfirm && (
            <Button size="sm" loading={confirming.isLoading} onClick={() => run(() => confirmHold({ id: a.id }).unwrap(), { success: "Appointment confirmed", errorTitle: "Couldn't confirm" })}>Confirm booking</Button>
          )}
          {held && isPatient && (
            <Button size="sm" variant="secondary" loading={releasing.isLoading} onClick={async () => { const ok = await run(() => releaseHold(a.id).unwrap(), { success: "Slot released" }); if (ok !== undefined) onClose(); }}>Release slot</Button>
          )}
          {a.actions.statusActions.map((action) => (
            <Button key={action} size="sm" variant={action === "no-show" ? "secondary" : "primary"} loading={acting.isLoading && pendingAction === action} disabled={acting.isLoading} onClick={() => doAction(action)}>
              {ACTION_LABEL[action]}
            </Button>
          ))}
          {canReschedule && <Button size="sm" variant="secondary" onClick={() => setPanel("reschedule")}>Reschedule</Button>}
          {a.actions.canCancel && !held && <Button size="sm" variant="danger-outline" onClick={() => setPanel("cancel")}>Cancel appointment</Button>}
        </div>
      )}
      {panel === "complete" && <CompleteForm id={a.id} perspective={perspective} onDone={() => setPanel("none")} />}
      {panel === "cancel" && <CancelForm id={a.id} perspective={perspective} onDone={(ok) => (ok ? onClose() : setPanel("none"))} />}
      {panel === "reschedule" && perspective !== "doctor" && <RescheduleForm appointment={a} perspective={perspective} onDone={() => setPanel("none")} />}

      <RelatedLinks a={a} perspective={perspective} />

      {perspective !== "patient" && <NotesForm appointment={a} perspective={perspective} />}

      {a.statusHistory?.length > 0 && (
        <details className="text-sm">
          <summary className="cursor-pointer font-medium text-slate-700">History</summary>
          <ol className="mt-3 space-y-2 border-l border-slate-200 pl-4">
            {a.statusHistory.map((h, i) => (
              <li key={i}>
                <span className="font-medium text-slate-900">{humanize(h.to)}</span>
                <span className="text-slate-500"> · {formatDateTime(h.changedAt)}{h.changedByRole ? ` · by ${h.changedByRole}` : ""}</span>
                {h.reason && <p className="text-slate-500">{h.reason}</p>}
              </li>
            ))}
          </ol>
        </details>
      )}
    </div>
  );
}

function CompleteForm({ id, perspective, onDone }: { id: string; perspective: Perspective; onDone: () => void }) {
  const run = useApiAction();
  const [act, { isLoading }] = useAppointmentTransitionMutation();
  const [followUp, setFollowUp] = useState(false);
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");
  const today = localToday();

  const submit = async () => {
    const body = followUp ? { isRecommended: true, ...(date ? { recommendedDate: date } : {}), ...(notes.trim() ? { notes: notes.trim() } : {}) } : undefined;
    const ok = await run(() => act({ perspective, id, action: "complete", followUp: body }).unwrap(), { success: "Consultation completed" });
    if (ok !== undefined) onDone();
  };

  return (
    <div className="space-y-4 rounded-xl border border-teal-200 bg-teal-50/40 p-4">
      <p className="text-sm font-semibold text-slate-900">Complete consultation</p>
      <Checkbox label="Recommend a follow-up visit" checked={followUp} onChange={(e) => setFollowUp(e.target.checked)} />
      {followUp && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Suggested date">{(p) => <Input {...p} type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} />}</Field>
          <Field label="Follow-up notes" className="sm:col-span-2">{(p) => <Textarea {...p} rows={2} maxLength={1000} value={notes} onChange={(e) => setNotes(e.target.value)} />}</Field>
        </div>
      )}
      <div className="flex justify-end gap-2">
        <Button size="sm" variant="secondary" onClick={onDone} disabled={isLoading}>Back</Button>
        <Button size="sm" loading={isLoading} onClick={submit}>Mark completed</Button>
      </div>
    </div>
  );
}

function CancelForm({ id, perspective, onDone }: { id: string; perspective: Perspective; onDone: (ok: boolean) => void }) {
  const run = useApiAction();
  const [cancel, { isLoading }] = useCancelAppointmentMutation();
  const categories = CANCEL_CATEGORIES[perspective];
  const [category, setCategory] = useState<string>(categories[0]);
  const [reason, setReason] = useState("");
  const needsReason = category === "other" && reason.trim().length === 0;

  const submit = async () => {
    const ok = await run(() => cancel({ perspective, id, category, ...(reason.trim() ? { reason: reason.trim() } : {}) }).unwrap(), {
      success: "Appointment cancelled",
      errorTitle: "Couldn't cancel",
    });
    if (ok !== undefined) onDone(true);
  };

  return (
    <div className="space-y-4 rounded-xl border border-rose-200 bg-rose-50/40 p-4">
      <p className="text-sm font-semibold text-slate-900">Cancel this appointment</p>
      <p className="text-xs text-slate-600">{perspective === "patient" ? "The slot is released for someone else. Cancelling close to the time is recorded as a late cancellation." : "The patient is notified and the slot is released."}</p>
      <Field label="Reason">{(p) => <Select {...p} value={category} onChange={(e) => setCategory(e.target.value)} options={options(categories)} />}</Field>
      <Field label={perspective === "patient" ? "Anything to add?" : "Message to the patient"} hint={category === "other" ? "Required when the reason is Other." : "Optional"}>
        {(p) => <Textarea {...p} rows={2} maxLength={1000} value={reason} onChange={(e) => setReason(e.target.value)} />}
      </Field>
      <div className="flex justify-end gap-2">
        <Button size="sm" variant="secondary" onClick={() => onDone(false)} disabled={isLoading}>Keep appointment</Button>
        <Button size="sm" variant="danger" loading={isLoading} disabled={needsReason} onClick={submit}>Cancel appointment</Button>
      </div>
    </div>
  );
}

function RescheduleForm({ appointment: a, perspective, onDone }: { appointment: AppointmentDetail; perspective: Exclude<Perspective, "doctor">; onDone: () => void }) {
  const run = useApiAction();
  const [reschedule, { isLoading }] = useRescheduleAppointmentMutation();
  const [slot, setSlot] = useState<Slot | null>(null);
  const [reason, setReason] = useState("");
  const left = perspective === "admin" ? null : BOOKING_RULES.MAX_RESCHEDULES - (a.rescheduleCount ?? 0);

  const submit = async () => {
    if (!slot) return;
    const ok = await run(() => reschedule({ perspective, id: a.id, start: slot.start, ...(reason.trim() ? { reason: reason.trim() } : {}) }).unwrap(), {
      success: `Moved to ${formatDate(slot.start, { weekday: "short", day: "numeric", month: "short" })}, ${formatTime(slot.start)}`,
      errorTitle: "Couldn't reschedule",
    });
    if (ok !== undefined) onDone();
  };

  return (
    <div className="space-y-4 rounded-xl border border-sky-200 bg-sky-50/40 p-4">
      <div>
        <p className="text-sm font-semibold text-slate-900">Pick a new time</p>
        <p className="text-xs text-slate-600">Same doctor and visit type.{left !== null ? ` ${left} reschedule${left === 1 ? "" : "s"} left.` : ""}</p>
      </div>
      <SlotPicker doctorId={a.doctorId} mode={a.consultationMode} selected={slot?.start} onSelect={setSlot} exclude={new Date(a.scheduledStart).toISOString()} />
      <Field label="Reason" hint="Optional">{(p) => <Input {...p} maxLength={1000} value={reason} onChange={(e) => setReason(e.target.value)} />}</Field>
      <div className="flex justify-end gap-2">
        <Button size="sm" variant="secondary" onClick={onDone} disabled={isLoading}>Back</Button>
        <Button size="sm" loading={isLoading} disabled={!slot} onClick={submit}>{slot ? `Move to ${formatTime(slot.start)}` : "Choose a time"}</Button>
      </div>
    </div>
  );
}

function NotesForm({ appointment, perspective }: { appointment: AppointmentDetail; perspective: Exclude<Perspective, "patient"> }) {
  const run = useApiAction();
  const [save, { isLoading }] = useUpdateAppointmentNotesMutation();
  const fields = NOTE_FIELDS[perspective];
  const initial = Object.fromEntries(fields.map((f) => [f, appointment[f] ?? ""])) as Record<NoteField, string>;
  const [notes, setNotes] = useState(initial);
  const dirty = fields.some((f) => notes[f] !== initial[f]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const body: Partial<Record<NoteField, string | null>> = {};
    for (const key of fields) if (notes[key] !== initial[key]) body[key] = notes[key].trim() || null;
    await run(() => save({ perspective, id: appointment.id, notes: body }).unwrap(), { success: "Notes saved" });
  };

  return (
    <form onSubmit={submit} className="space-y-4 border-t border-slate-100 pt-5">
      {fields.map((f) => (
        <Field key={f} label={NOTE_META[f].label} hint={NOTE_META[f].hint}>
          {(p) => <Textarea {...p} rows={f === "doctorNotes" ? 3 : 2} maxLength={NOTE_META[f].max} value={notes[f]} onChange={(e) => setNotes((n) => ({ ...n, [f]: e.target.value }))} />}
        </Field>
      ))}
      <div className="flex justify-end">
        <Button type="submit" size="sm" loading={isLoading} disabled={!dirty}>Save notes</Button>
      </div>
    </form>
  );
}
