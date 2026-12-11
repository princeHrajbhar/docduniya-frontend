"use client";

import { useState } from "react";
import { formatCalendarDate, humanize, localToday } from "@/core/format";
import { useApiAction } from "@/core/notifications/useApiAction";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Field, Input } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Info, InfoGrid } from "@/components/ui/InfoGrid";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Spinner";
import { ErrorState } from "@/components/ui/States";
import { useAddTimeOffMutation, useDeleteScheduleMutation, useRemoveTimeOffMutation, useScheduleQuery, useUpdateScheduleMutation, type Schedule } from "../api";
import { ScheduleEditorModal } from "./ScheduleEditorModal";
import { WeeklyHours } from "./WeeklyHours";

type Props = { id: string | null; onClose: () => void; side: "organization" | "admin"; doctorName?: string };

/** One schedule: hours, special dates and time off, with edit / pause / delete. */
export function ScheduleDetailModal({ id, onClose, side, doctorName }: Props) {
  return (
    <Modal open={Boolean(id)} onClose={onClose} size="lg" title={doctorName ? `Schedule · ${doctorName}` : "Schedule"}>
      {id && <Body key={id} id={id} side={side} onClose={onClose} />}
    </Modal>
  );
}

function Body({ id, side, onClose }: { id: string; side: "organization" | "admin"; onClose: () => void }) {
  const { data, isLoading, isError, error, refetch } = useScheduleQuery(id);
  if (isLoading) return <div className="space-y-3"><Skeleton className="h-24" /><Skeleton className="h-32" /></div>;
  if (isError || !data) return <ErrorState error={error} onRetry={refetch} />;
  return <ScheduleView schedule={data} side={side} onClose={onClose} />;
}

export function ScheduleSummaryView({ schedule: s }: { schedule: Schedule }) {
  return (
    <div className="space-y-5">
      <InfoGrid>
        <Info label="Where">{s.organization?.name ?? "—"}</Info>
        <Info label="Runs">{formatCalendarDate(s.effectiveFrom)} → {s.effectiveUntil ? formatCalendarDate(s.effectiveUntil) : "until changed"}</Info>
        <Info label="Slots">{s.slotDurationMinutes} min · {s.maxPatientsPerSlot} per slot{s.bufferMinutes ? ` · ${s.bufferMinutes} min gap` : ""}</Info>
        <Info label="Modes">{s.consultationModes.map(humanize).join(", ")}</Info>
        <Info label="Time zone">{s.timezone}</Info>
        {s.bookingWindow && (s.bookingWindow.minNoticeMinutes != null || s.bookingWindow.maxAdvanceDays != null) && (
          <Info label="Booking window">{[s.bookingWindow.minNoticeMinutes != null ? `${s.bookingWindow.minNoticeMinutes} min notice` : null, s.bookingWindow.maxAdvanceDays != null ? `up to ${s.bookingWindow.maxAdvanceDays} days ahead` : null].filter(Boolean).join(", ")}</Info>
        )}
        {s.notes && <Info label="Notes" wide>{s.notes}</Info>}
      </InfoGrid>
      <div>
        <h3 className="mb-2 text-sm font-semibold text-slate-900">Weekly hours</h3>
        <WeeklyHours hours={s.weeklyHours} />
      </div>
      {s.dateOverrides.length > 0 && (
        <div>
          <h3 className="mb-2 text-sm font-semibold text-slate-900">Special dates</h3>
          <ul className="space-y-1 text-sm">
            {[...s.dateOverrides].sort((a, b) => a.date.localeCompare(b.date)).map((o) => (
              <li key={o._id ?? o.date} className="flex flex-wrap gap-2">
                <span className="font-medium text-slate-800">{formatCalendarDate(o.date, { weekday: "short", day: "numeric", month: "short" })}</span>
                <span className={o.isAvailable ? "text-slate-700" : "text-rose-700"}>{o.isAvailable ? o.shifts.map((x) => `${x.startTime}-${x.endTime}`).join(", ") : "Closed"}</span>
                {o.reason && <span className="text-slate-500">· {o.reason}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function ScheduleView({ schedule: s, side, onClose }: { schedule: Schedule; side: "organization" | "admin"; onClose: () => void }) {
  const run = useApiAction();
  const [update, updating] = useUpdateScheduleMutation();
  const [remove, removing] = useDeleteScheduleMutation();
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const paused = s.status === "paused";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <p className="text-lg font-semibold text-slate-900">{s.name}</p>
          <Badge tone={paused ? "amber" : "green"}>{humanize(s.status)}</Badge>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" icon={<Icon name="edit" className="h-4 w-4" />} onClick={() => setEditing(true)}>Edit</Button>
          <Button size="sm" variant="secondary" loading={updating.isLoading} onClick={() => run(() => update({ id: s.id, changes: { status: paused ? "active" : "paused" } }).unwrap(), { success: paused ? "Schedule resumed" : "Schedule paused" })}>
            {paused ? "Resume" : "Pause"}
          </Button>
          <Button size="sm" variant="danger-outline" onClick={() => setConfirmDelete(true)}>Delete</Button>
        </div>
      </div>
      <ScheduleSummaryView schedule={s} />
      <TimeOffPanel schedule={s} />
      <ScheduleEditorModal open={editing} onClose={() => setEditing(false)} schedule={s} side={side} />
      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Delete this schedule?"
        description="Patients will no longer be able to book these hours. Existing appointments stay as they are."
        confirmLabel="Delete schedule"
        loading={removing.isLoading}
        onConfirm={async () => {
          const ok = await run(() => remove(s.id).unwrap(), { success: "Schedule deleted" });
          if (ok !== undefined) onClose();
        }}
      />
    </div>
  );
}

function TimeOffPanel({ schedule: s }: { schedule: Schedule }) {
  const run = useApiAction();
  const [add, adding] = useAddTimeOffMutation();
  const [remove, removing] = useRemoveTimeOffMutation();
  const today = localToday();
  const [form, setForm] = useState({ startDate: today, endDate: today, reason: "" });
  const [error, setError] = useState("");
  const upcoming = [...s.timeOff].sort((a, b) => a.startDate.localeCompare(b.startDate));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.startDate || !form.endDate) return setError("Pick both dates");
    if (form.endDate < form.startDate) return setError("Time off can't end before it starts");
    setError("");
    const ok = await run(() => add({ id: s.id, timeOff: { startDate: form.startDate, endDate: form.endDate, ...(form.reason.trim() ? { reason: form.reason.trim() } : {}) } }).unwrap(), { success: "Time off added" });
    if (ok) setForm({ startDate: today, endDate: today, reason: "" });
  };

  return (
    <div className="space-y-3 border-t border-slate-100 pt-5">
      <h3 className="text-sm font-semibold text-slate-900">Time off</h3>
      {upcoming.length === 0 ? (
        <p className="text-sm text-slate-500">No time off planned.</p>
      ) : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
          {upcoming.map((t) => (
            <li key={t._id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
              <span>
                <span className="font-medium text-slate-900">{formatCalendarDate(t.startDate)}{t.endDate !== t.startDate ? ` – ${formatCalendarDate(t.endDate)}` : ""}</span>
                {t.reason && <span className="text-slate-500"> · {t.reason}</span>}
                {t.endDate < today && <span className="text-slate-400"> · past</span>}
              </span>
              {t._id && (
                <Button size="sm" variant="ghost" aria-label="Remove time off" loading={removing.isLoading && removing.originalArgs?.itemId === t._id} onClick={() => run(() => remove({ id: s.id, itemId: t._id! }).unwrap(), { success: "Time off removed" })}>
                  <Icon name="trash" className="h-4 w-4 text-rose-600" />
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={submit} className="grid gap-3 rounded-xl bg-slate-50 p-3 sm:grid-cols-[auto_auto_1fr_auto] sm:items-end">
        <Field label="From">{(p) => <Input {...p} type="date" min={today} value={form.startDate} onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))} />}</Field>
        <Field label="To">{(p) => <Input {...p} type="date" min={form.startDate} value={form.endDate} onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))} />}</Field>
        <Field label="Reason">{(p) => <Input {...p} maxLength={500} value={form.reason} onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))} placeholder="Optional" />}</Field>
        <Button type="submit" loading={adding.isLoading}>Add time off</Button>
        {error && <p className="text-xs text-rose-600 sm:col-span-4">{error}</p>}
      </form>
      <p className="text-xs text-slate-500">Existing bookings in this period are flagged for attention; patients aren&apos;t cancelled automatically.</p>
    </div>
  );
}
