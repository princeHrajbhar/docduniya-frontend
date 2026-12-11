"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatCalendarDate, formatTime, humanize } from "@/core/format";
import { newIdempotencyKey, options } from "@/core/options";
import { useNotify } from "@/core/notifications/useNotify";
import { Button } from "@/components/ui/Button";
import { Field, Select } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { suggestedSlotsOf, useBookAppointmentMutation, type DoctorSearchResult, type SuggestedSlot } from "../api";
import { EMPTY_INTAKE, IntakeForm, intakeError, toIntake } from "./IntakeForm";
import { SuggestedSlots } from "./SuggestedSlots";

/** One-step booking of a doctor's next free slot (POST /doctor/appointments, confirmed at once). */
export function QuickBookModal({ doctor, onClose }: { doctor: DoctorSearchResult | null; onClose: () => void }) {
  return (
    <Modal open={Boolean(doctor)} onClose={onClose} title={doctor ? `Book ${doctor.displayName}` : ""}>
      {doctor?.nextAvailableSlot && <QuickBook key={doctor.id} doctor={doctor} onClose={onClose} />}
    </Modal>
  );
}

function QuickBook({ doctor, onClose }: { doctor: DoctorSearchResult; onClose: () => void }) {
  const router = useRouter();
  const notify = useNotify();
  const next = doctor.nextAvailableSlot!;
  const [slot, setSlot] = useState<{ start: string; date: string; organizationId?: string }>(next);
  const [mode, setMode] = useState(next.consultationModes[0] ?? "in_person");
  const [intake, setIntake] = useState(EMPTY_INTAKE);
  const [error, setError] = useState<string | null>(null);
  const [suggested, setSuggested] = useState<SuggestedSlot[]>([]);
  const [key, setKey] = useState(newIdempotencyKey);
  const [book, { isLoading }] = useBookAppointmentMutation();

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const problem = intakeError(intake, mode);
    setError(problem);
    if (problem) return;
    try {
      const appt = await book({ doctorId: doctor.id, start: slot.start, organizationId: slot.organizationId, consultationMode: mode, idempotencyKey: key, ...toIntake(intake) }).unwrap();
      notify.success(`Booked for ${formatCalendarDate(appt.localDate, { weekday: "short", day: "numeric", month: "short" })}, ${formatTime(appt.scheduledStart)}`);
      onClose();
      router.push("/patient/appointments");
    } catch (err) {
      setSuggested(suggestedSlotsOf(err));
      setKey(newIdempotencyKey());
      notify.error(err, "Couldn't book this time");
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="rounded-xl bg-teal-50 px-4 py-3 text-sm text-teal-900">
        <p className="font-semibold">{formatCalendarDate(slot.date, { weekday: "long", day: "numeric", month: "long" })} at {formatTime(slot.start)}</p>
        <p className="text-teal-800">{doctor.organizations.find((o) => o.id === slot.organizationId)?.name ?? doctor.primarySpecialization}</p>
      </div>
      <SuggestedSlots slots={suggested} busy={isLoading} onPick={(s) => { setSlot(s); setSuggested([]); }} />
      <Field label="Consultation">{(a) => <Select {...a} value={mode} onChange={(e) => setMode(e.target.value)} options={options(next.consultationModes.length ? next.consultationModes : ["in_person"], humanize)} />}</Field>
      <IntakeForm value={intake} onChange={setIntake} mode={mode} error={error} />
      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
        <Button variant="secondary" onClick={onClose} disabled={isLoading}>Cancel</Button>
        <Button type="submit" loading={isLoading}>Confirm booking</Button>
      </div>
    </form>
  );
}
