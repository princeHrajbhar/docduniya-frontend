"use client";

import { useState } from "react";
import { changedFields } from "@/core/forms";
import { humanize, localToday } from "@/core/format";
import { useApiAction } from "@/core/notifications/useApiAction";
import { options, toggle } from "@/core/options";
import { Button } from "@/components/ui/Button";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { useMembershipsQuery } from "@/modules/memberships/api";
import { DAYS_OF_WEEK, LIMITS, SCHEDULE_MODES, SCHEDULE_STATUSES, type DayOfWeek, type ScheduleMode } from "../constants";
import { useCreateScheduleMutation, useUpdateScheduleMutation, type Schedule, type Shift } from "../api";

type BreakRow = { startTime: string; endTime: string; label: string };
type ShiftRow = { key: string; dayOfWeek: DayOfWeek; startTime: string; endTime: string; breaks: BreakRow[]; keep: Partial<Shift> };
type OverrideRow = { key: string; date: string; isAvailable: boolean; startTime: string; endTime: string; reason: string; keep: { _id?: string; shifts?: Shift[] } };

type FormState = {
  doctorId: string;
  name: string;
  notes: string;
  effectiveFrom: string;
  effectiveUntil: string;
  timezone: string;
  slotDurationMinutes: string;
  bufferMinutes: string;
  maxPatientsPerSlot: string;
  minNoticeMinutes: string;
  maxAdvanceDays: string;
  consultationModes: ScheduleMode[];
  status: string;
  shifts: ShiftRow[];
  overrides: OverrideRow[];
};

let rowSeq = 0;
const rowKey = () => `row-${++rowSeq}`;
const num = (v: string) => (v.trim() === "" ? undefined : Number(v));

function fromSchedule(s?: Schedule): FormState {
  return {
    doctorId: s?.doctorId ?? "",
    name: s?.name ?? "",
    notes: s?.notes ?? "",
    effectiveFrom: s?.effectiveFrom ?? localToday(),
    effectiveUntil: s?.effectiveUntil ?? "",
    timezone: s?.timezone ?? "Asia/Kolkata",
    slotDurationMinutes: String(s?.slotDurationMinutes ?? 15),
    bufferMinutes: String(s?.bufferMinutes ?? 0),
    maxPatientsPerSlot: String(s?.maxPatientsPerSlot ?? 1),
    minNoticeMinutes: s?.bookingWindow?.minNoticeMinutes != null ? String(s.bookingWindow.minNoticeMinutes) : "",
    maxAdvanceDays: s?.bookingWindow?.maxAdvanceDays != null ? String(s.bookingWindow.maxAdvanceDays) : "",
    consultationModes: s?.consultationModes ?? ["in_person"],
    status: s?.status ?? "active",
    shifts: (s?.weeklyShifts ?? []).map((w) => ({
      key: rowKey(),
      dayOfWeek: w.dayOfWeek,
      startTime: w.startTime,
      endTime: w.endTime,
      breaks: (w.breaks ?? []).map((b) => ({ startTime: b.startTime, endTime: b.endTime, label: b.label ?? "" })),
      keep: { _id: w._id, slotDurationMinutes: w.slotDurationMinutes, maxPatientsPerSlot: w.maxPatientsPerSlot, consultationModes: w.consultationModes },
    })),
    overrides: (s?.dateOverrides ?? []).map((o) => ({
      key: rowKey(),
      date: o.date,
      isAvailable: o.isAvailable,
      startTime: o.shifts[0]?.startTime ?? "09:00",
      endTime: o.shifts[0]?.endTime ?? "13:00",
      reason: o.reason ?? "",
      keep: { _id: o._id, shifts: o.shifts },
    })),
  };
}

/** Only the keys the backend's strict schema accepts. */
function shiftPayload(row: ShiftRow) {
  const out: Record<string, unknown> = { dayOfWeek: row.dayOfWeek, startTime: row.startTime, endTime: row.endTime, breaks: row.breaks.map((b) => ({ startTime: b.startTime, endTime: b.endTime, ...(b.label.trim() ? { label: b.label.trim() } : {}) })) };
  for (const key of ["_id", "slotDurationMinutes", "maxPatientsPerSlot", "consultationModes"] as const) if (row.keep[key] !== undefined && row.keep[key] !== null) out[key] = row.keep[key];
  return out;
}

function overridePayload(row: OverrideRow) {
  const sameTimes = row.keep.shifts?.length === 1 && row.keep.shifts[0].startTime === row.startTime && row.keep.shifts[0].endTime === row.endTime;
  const shifts = !row.isAvailable ? [] : row.keep.shifts && row.keep.shifts.length > 1 ? row.keep.shifts : [{ ...(sameTimes ? row.keep.shifts![0] : {}), startTime: row.startTime, endTime: row.endTime, breaks: sameTimes ? row.keep.shifts![0].breaks ?? [] : [] }];
  return {
    ...(row.keep._id ? { _id: row.keep._id } : {}),
    date: row.date,
    isAvailable: row.isAvailable,
    shifts: shifts.map((s) => ({ ...(s._id ? { _id: s._id } : {}), startTime: s.startTime, endTime: s.endTime, breaks: (s.breaks ?? []).map(({ startTime, endTime, label }) => ({ startTime, endTime, ...(label ? { label } : {}) })) })),
    ...(row.reason.trim() ? { reason: row.reason.trim() } : {}),
  };
}

function toPayload(f: FormState) {
  const bookingWindow = { ...(num(f.minNoticeMinutes) !== undefined ? { minNoticeMinutes: num(f.minNoticeMinutes) } : {}), ...(num(f.maxAdvanceDays) !== undefined ? { maxAdvanceDays: num(f.maxAdvanceDays) } : {}) };
  return {
    name: f.name.trim() || null,
    notes: f.notes.trim() || null,
    effectiveFrom: f.effectiveFrom,
    effectiveUntil: f.effectiveUntil || null,
    timezone: f.timezone.trim() || null,
    slotDurationMinutes: num(f.slotDurationMinutes) ?? null,
    bufferMinutes: num(f.bufferMinutes) ?? null,
    maxPatientsPerSlot: num(f.maxPatientsPerSlot) ?? null,
    bookingWindow: Object.keys(bookingWindow).length ? bookingWindow : null,
    consultationModes: f.consultationModes,
    weeklyShifts: f.shifts.map(shiftPayload),
    dateOverrides: f.overrides.map(overridePayload),
  };
}

function validateForm(f: FormState, creating: boolean): Record<string, string> {
  const e: Record<string, string> = {};
  if (creating && !f.doctorId) e.doctorId = "Choose a doctor";
  if (!f.effectiveFrom) e.effectiveFrom = "Required";
  if (f.effectiveUntil && f.effectiveUntil < f.effectiveFrom) e.effectiveUntil = "Can't end before it starts";
  if (f.consultationModes.length === 0) e.consultationModes = "Pick at least one";
  const slot = Number(f.slotDurationMinutes);
  if (!Number.isInteger(slot) || slot < 5 || slot > 480) e.slotDurationMinutes = "5–480 minutes";
  const perSlot = Number(f.maxPatientsPerSlot);
  if (!Number.isInteger(perSlot) || perSlot < 1 || perSlot > 100) e.maxPatientsPerSlot = "1–100";
  f.shifts.forEach((s, i) => {
    if (!s.startTime || !s.endTime || s.startTime >= s.endTime) e[`shift-${i}`] = "A shift must end after it starts (split overnight shifts).";
    s.breaks.forEach((b) => {
      if (!b.startTime || !b.endTime || b.startTime >= b.endTime) e[`shift-${i}`] = "Each break must end after it starts.";
    });
  });
  const dates = new Set<string>();
  f.overrides.forEach((o, i) => {
    if (!o.date) e[`override-${i}`] = "Pick a date";
    else if (dates.has(o.date)) e[`override-${i}`] = "Each date can only be listed once";
    dates.add(o.date);
    if (o.isAvailable && (!o.startTime || !o.endTime || o.startTime >= o.endTime)) e[`override-${i}`] = "Working hours must end after they start";
  });
  if (creating && f.shifts.length === 0 && !f.overrides.some((o) => o.isAvailable)) e.shifts = "Add at least one weekly shift or one working date";
  return e;
}

type Props = {
  open: boolean;
  onClose: () => void;
  /** Edit this schedule; omit to create one at `organizationId`. */
  schedule?: Schedule;
  organizationId?: string;
  /** Which memberships endpoint lists the organization's doctors. */
  side: "organization" | "admin";
  onSaved?: (schedule: Schedule) => void;
};

export function ScheduleEditorModal({ open, onClose, schedule, organizationId, side, onSaved }: Props) {
  return (
    <Modal open={open} onClose={onClose} size="xl" title={schedule ? `Edit ${schedule.name}` : "New schedule"} description="Patients can only book inside these hours. Changes apply to new bookings.">
      {open && <ScheduleForm key={schedule?.id ?? "new"} schedule={schedule} organizationId={organizationId ?? schedule?.organizationId ?? ""} side={side} onClose={onClose} onSaved={onSaved} />}
    </Modal>
  );
}

function ScheduleForm({ schedule, organizationId, side, onClose, onSaved }: { schedule?: Schedule; organizationId: string; side: "organization" | "admin"; onClose: () => void; onSaved?: (s: Schedule) => void }) {
  const creating = !schedule;
  const run = useApiAction();
  const [create, creatingState] = useCreateScheduleMutation();
  const [update, updatingState] = useUpdateScheduleMutation();
  const [form, setForm] = useState<FormState>(() => fromSchedule(schedule));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const members = useMembershipsQuery({ side, params: { organizationId, status: "active", limit: 100 } }, { skip: !creating || !organizationId });
  const busy = creatingState.isLoading || updatingState.isLoading;

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }));
  const setShift = (i: number, patch: Partial<ShiftRow>) => set("shifts", form.shifts.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  const setOverride = (i: number, patch: Partial<OverrideRow>) => set("overrides", form.overrides.map((o, j) => (j === i ? { ...o, ...patch } : o)));

  const addShift = (day: DayOfWeek = "monday") => set("shifts", [...form.shifts, { key: rowKey(), dayOfWeek: day, startTime: "09:00", endTime: "13:00", breaks: [], keep: {} }]);
  /** Copies Monday's shifts to Tuesday–Friday (replacing what those days had). */
  const copyMondayToWeekdays = () => {
    const monday = form.shifts.filter((s) => s.dayOfWeek === "monday");
    const others = form.shifts.filter((s) => !["tuesday", "wednesday", "thursday", "friday"].includes(s.dayOfWeek));
    const copies = (["tuesday", "wednesday", "thursday", "friday"] as const).flatMap((day) => monday.map((s) => ({ ...s, key: rowKey(), dayOfWeek: day, keep: {} })));
    set("shifts", [...others, ...copies].slice(0, LIMITS.weeklyShifts));
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const found = validateForm(form, creating);
    setErrors(found);
    if (Object.keys(found).length) return;
    const payload = toPayload(form);
    let saved: Schedule | undefined;
    if (creating) {
      const body = Object.fromEntries(Object.entries(payload).filter(([, v]) => v !== null && !(Array.isArray(v) && v.length === 0)));
      saved = await run(() => create({ organizationId, doctorId: form.doctorId, ...body }).unwrap(), { success: "Schedule created", errorTitle: "Couldn't create the schedule" });
    } else {
      const changes = changedFields(toPayload(fromSchedule(schedule)), payload);
      if (form.status !== schedule.status) Object.assign(changes, { status: form.status });
      if (Object.keys(changes).length === 0) return onClose();
      saved = await run(() => update({ id: schedule.id, changes }).unwrap(), { success: "Schedule saved", errorTitle: "Couldn't save the schedule" });
    }
    if (saved) {
      onSaved?.(saved);
      onClose();
    }
  };

  const doctorOptions = (members.data?.items ?? []).map((m) => ({ value: m.doctor.id, label: [m.doctor.name, m.doctor.primarySpecialization].filter(Boolean).join(" · ") }));

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2">
        {creating && (
          <Field label="Doctor" required error={errors.doctorId} hint={members.data && doctorOptions.length === 0 ? "No active doctors here yet. Invite doctors first." : "Active members of this organization."} className="sm:col-span-2">
            {(p) => <Select {...p} value={form.doctorId} onChange={(e) => set("doctorId", e.target.value)} placeholder={members.isLoading ? "Loading doctors…" : "Choose a doctor"} options={doctorOptions} />}
          </Field>
        )}
        <Field label="Schedule name" hint="e.g. Morning OPD">{(p) => <Input {...p} maxLength={100} value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Regular schedule" />}</Field>
        {!creating && <Field label="Status" hint="Paused schedules stay saved but can't be booked.">{(p) => <Select {...p} value={form.status} onChange={(e) => set("status", e.target.value)} options={options(SCHEDULE_STATUSES)} />}</Field>}
        <Field label="Starts on" required error={errors.effectiveFrom}>{(p) => <Input {...p} type="date" value={form.effectiveFrom} onChange={(e) => set("effectiveFrom", e.target.value)} />}</Field>
        <Field label="Ends on" error={errors.effectiveUntil} hint="Leave empty to run until changed.">{(p) => <Input {...p} type="date" min={form.effectiveFrom} value={form.effectiveUntil} onChange={(e) => set("effectiveUntil", e.target.value)} />}</Field>
        <Field label="Slot length (minutes)" required error={errors.slotDurationMinutes}>{(p) => <Input {...p} type="number" min={5} max={480} value={form.slotDurationMinutes} onChange={(e) => set("slotDurationMinutes", e.target.value)} />}</Field>
        <Field label="Patients per slot" required error={errors.maxPatientsPerSlot}>{(p) => <Input {...p} type="number" min={1} max={100} value={form.maxPatientsPerSlot} onChange={(e) => set("maxPatientsPerSlot", e.target.value)} />}</Field>
        <Field label="Gap between slots (minutes)">{(p) => <Input {...p} type="number" min={0} max={120} value={form.bufferMinutes} onChange={(e) => set("bufferMinutes", e.target.value)} />}</Field>
        <Field label="Time zone" hint="IANA name, e.g. Asia/Kolkata">{(p) => <Input {...p} value={form.timezone} onChange={(e) => set("timezone", e.target.value)} />}</Field>
        <Field label="Minimum notice (minutes)" hint="How soon before a slot it can still be booked.">{(p) => <Input {...p} type="number" min={0} max={10080} value={form.minNoticeMinutes} onChange={(e) => set("minNoticeMinutes", e.target.value)} />}</Field>
        <Field label="Book up to (days ahead)">{(p) => <Input {...p} type="number" min={1} max={365} value={form.maxAdvanceDays} onChange={(e) => set("maxAdvanceDays", e.target.value)} />}</Field>
        <fieldset className="sm:col-span-2">
          <legend className="text-sm font-medium text-slate-700">Consultation modes</legend>
          <div className="mt-2 flex flex-wrap gap-4">
            {SCHEDULE_MODES.map((mode) => <Checkbox key={mode} label={humanize(mode)} checked={form.consultationModes.includes(mode)} onChange={() => set("consultationModes", toggle(form.consultationModes, mode))} />)}
          </div>
          {errors.consultationModes && <p className="mt-1 text-xs text-rose-600">{errors.consultationModes}</p>}
        </fieldset>
        <Field label="Notes" className="sm:col-span-2">{(p) => <Textarea {...p} rows={2} maxLength={1000} value={form.notes} onChange={(e) => set("notes", e.target.value)} />}</Field>
      </section>

      <section className="space-y-3 border-t border-slate-100 pt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-900">Weekly hours</h3>
          <div className="flex gap-2">
            <Button size="sm" variant="ghost" onClick={copyMondayToWeekdays} disabled={!form.shifts.some((s) => s.dayOfWeek === "monday")}>Copy Monday to Tue–Fri</Button>
            <Button size="sm" variant="secondary" icon={<Icon name="plus" className="h-4 w-4" />} onClick={() => addShift()} disabled={form.shifts.length >= LIMITS.weeklyShifts}>Add shift</Button>
          </div>
        </div>
        {errors.shifts && <p className="text-xs text-rose-600">{errors.shifts}</p>}
        {form.shifts.length === 0 && <p className="text-sm text-slate-500">No weekly shifts yet.</p>}
        <ul className="space-y-3">
          {form.shifts.map((s, i) => (
            <li key={s.key} className="rounded-xl border border-slate-200 p-3">
              <div className="flex flex-wrap items-end gap-3">
                <label className="text-xs text-slate-600">Day<Select className="mt-1 w-36" value={s.dayOfWeek} onChange={(e) => setShift(i, { dayOfWeek: e.target.value as DayOfWeek })} options={options(DAYS_OF_WEEK)} /></label>
                <label className="text-xs text-slate-600">From<Input className="mt-1 w-32" type="time" value={s.startTime} onChange={(e) => setShift(i, { startTime: e.target.value })} /></label>
                <label className="text-xs text-slate-600">To<Input className="mt-1 w-32" type="time" value={s.endTime} onChange={(e) => setShift(i, { endTime: e.target.value })} /></label>
                <Button size="sm" variant="ghost" onClick={() => setShift(i, { breaks: [...s.breaks, { startTime: "11:00", endTime: "11:15", label: "" }] })} disabled={s.breaks.length >= LIMITS.breaksPerShift}>+ Break</Button>
                <Button size="sm" variant="ghost" aria-label="Remove shift" onClick={() => set("shifts", form.shifts.filter((_, j) => j !== i))}><Icon name="trash" className="h-4 w-4 text-rose-600" /></Button>
              </div>
              {s.breaks.map((b, k) => (
                <div key={k} className="mt-2 flex flex-wrap items-end gap-3 pl-4">
                  <span className="text-xs text-slate-500">Break</span>
                  <Input className="w-32" type="time" aria-label="Break start" value={b.startTime} onChange={(e) => setShift(i, { breaks: s.breaks.map((x, m) => (m === k ? { ...x, startTime: e.target.value } : x)) })} />
                  <Input className="w-32" type="time" aria-label="Break end" value={b.endTime} onChange={(e) => setShift(i, { breaks: s.breaks.map((x, m) => (m === k ? { ...x, endTime: e.target.value } : x)) })} />
                  <Input className="w-40" placeholder="Label (optional)" maxLength={100} value={b.label} onChange={(e) => setShift(i, { breaks: s.breaks.map((x, m) => (m === k ? { ...x, label: e.target.value } : x)) })} />
                  <Button size="sm" variant="ghost" aria-label="Remove break" onClick={() => setShift(i, { breaks: s.breaks.filter((_, m) => m !== k) })}>✕</Button>
                </div>
              ))}
              {errors[`shift-${i}`] && <p className="mt-2 text-xs text-rose-600">{errors[`shift-${i}`]}</p>}
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3 border-t border-slate-100 pt-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Special dates</h3>
            <p className="text-xs text-slate-500">Close on a holiday, or open with different hours on one date.</p>
          </div>
          <Button size="sm" variant="secondary" icon={<Icon name="plus" className="h-4 w-4" />} disabled={form.overrides.length >= LIMITS.dateOverrides} onClick={() => set("overrides", [...form.overrides, { key: rowKey(), date: localToday(), isAvailable: false, startTime: "09:00", endTime: "13:00", reason: "", keep: {} }])}>Add date</Button>
        </div>
        <ul className="space-y-3">
          {form.overrides.map((o, i) => (
            <li key={o.key} className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 p-3">
              <label className="text-xs text-slate-600">Date<Input className="mt-1 w-40" type="date" min={localToday()} value={o.date} onChange={(e) => setOverride(i, { date: e.target.value })} /></label>
              <label className="text-xs text-slate-600">That day<Select className="mt-1 w-40" value={o.isAvailable ? "open" : "closed"} onChange={(e) => setOverride(i, { isAvailable: e.target.value === "open" })} options={[{ value: "closed", label: "Closed" }, { value: "open", label: "Open, other hours" }]} /></label>
              {o.isAvailable && (
                <>
                  <label className="text-xs text-slate-600">From<Input className="mt-1 w-32" type="time" value={o.startTime} onChange={(e) => setOverride(i, { startTime: e.target.value })} /></label>
                  <label className="text-xs text-slate-600">To<Input className="mt-1 w-32" type="time" value={o.endTime} onChange={(e) => setOverride(i, { endTime: e.target.value })} /></label>
                </>
              )}
              <label className="min-w-40 flex-1 text-xs text-slate-600">Reason<Input className="mt-1" maxLength={500} value={o.reason} onChange={(e) => setOverride(i, { reason: e.target.value })} placeholder="e.g. Diwali" /></label>
              <Button size="sm" variant="ghost" aria-label="Remove date" onClick={() => set("overrides", form.overrides.filter((_, j) => j !== i))}><Icon name="trash" className="h-4 w-4 text-rose-600" /></Button>
              {errors[`override-${i}`] && <p className="w-full text-xs text-rose-600">{errors[`override-${i}`]}</p>}
            </li>
          ))}
        </ul>
      </section>

      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
        <Button variant="secondary" onClick={onClose} disabled={busy}>Cancel</Button>
        <Button type="submit" loading={busy}>{creating ? "Create schedule" : "Save changes"}</Button>
      </div>
    </form>
  );
}
