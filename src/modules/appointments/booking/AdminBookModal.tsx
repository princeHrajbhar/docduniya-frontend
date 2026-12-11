"use client";

import { useState } from "react";
import { formatCalendarDate, formatTime, humanize } from "@/core/format";
import { newIdempotencyKey, options } from "@/core/options";
import { useNotify } from "@/core/notifications/useNotify";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { cn } from "@/components/ui/cn";
import { Field, Input, Select } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { PatientPicker, type PickedPatient } from "@/modules/admin/patients/components/PatientPicker";
import { SlotPicker } from "@/modules/availability/components/SlotPicker";
import { ADMIN_BOOKING_SOURCES, BOOKING_MODES } from "../constants";
import { suggestedSlotsOf, useAdminBookAppointmentMutation, useSearchDoctorsQuery, type SuggestedSlot } from "../api";
import { EMPTY_INTAKE, IntakeForm, intakeError, toIntake } from "./IntakeForm";
import { SuggestedSlots } from "./SuggestedSlots";

type Doctor = { id: string; name: string; specialization: string };

/** Front desk / admin books a confirmed appointment for a patient (POST /admin/book). */
export function AdminBookModal({ open, onClose, patient }: { open: boolean; onClose: () => void; patient?: PickedPatient }) {
  return (
    <Modal open={open} onClose={onClose} title="Book for a patient" description="The appointment is confirmed straight away and the patient is notified." size="lg">
      {open && <AdminBook onClose={onClose} initialPatient={patient ?? null} />}
    </Modal>
  );
}

function AdminBook({ onClose, initialPatient }: { onClose: () => void; initialPatient: PickedPatient | null }) {
  const notify = useNotify();
  const [patient, setPatient] = useState<PickedPatient | null>(initialPatient);
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [mode, setMode] = useState<string>("in_person");
  const [slot, setSlot] = useState<{ start: string; organizationId?: string; label: string } | null>(null);
  const [source, setSource] = useState<string>("front_desk");
  const [intake, setIntake] = useState(EMPTY_INTAKE);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [suggested, setSuggested] = useState<SuggestedSlot[]>([]);
  const [key, setKey] = useState(newIdempotencyKey);
  const [book, { isLoading }] = useAdminBookAppointmentMutation();

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const e: Record<string, string> = {};
    if (!patient) e.patient = "Pick a patient";
    if (!doctor) e.doctor = "Pick a doctor";
    if (!slot) e.slot = "Pick a time";
    const consent = intakeError(intake, mode);
    if (consent) e.intake = consent;
    setErrors(e);
    if (Object.keys(e).length) return;
    try {
      const appt = await book({ patientId: patient!.id, doctorId: doctor!.id, start: slot!.start, organizationId: slot!.organizationId, consultationMode: mode, bookingSource: source, idempotencyKey: key, ...toIntake(intake) }).unwrap();
      notify.success(`Booked ${appt.patientSnapshot.fullName}`, `${appt.doctorSnapshot.displayName} · ${formatCalendarDate(appt.localDate)} ${formatTime(appt.scheduledStart)}`);
      onClose();
    } catch (err) {
      setSuggested(suggestedSlotsOf(err));
      setSlot(null);
      setKey(newIdempotencyKey());
      notify.error(err, "Couldn't book");
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <PatientPicker value={patient} onChange={setPatient} error={errors.patient} />
      <DoctorPicker value={doctor} onChange={(d) => { setDoctor(d); setSlot(null); }} error={errors.doctor} />
      {doctor && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Consultation">{(a) => <Select {...a} value={mode} onChange={(e) => { setMode(e.target.value); setSlot(null); }} options={options(BOOKING_MODES)} />}</Field>
            <Field label="Booked via">{(a) => <Select {...a} value={source} onChange={(e) => setSource(e.target.value)} options={options(ADMIN_BOOKING_SOURCES)} />}</Field>
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-slate-700">Time {slot && <span className="font-normal text-teal-700">· {slot.label}</span>}</p>
            <SuggestedSlots slots={suggested} onPick={(s) => { setSlot({ start: s.start, organizationId: s.organizationId, label: `${formatCalendarDate(s.date)} ${formatTime(s.start)}` }); setSuggested([]); }} />
            <SlotPicker doctorId={doctor.id} mode={mode} selected={slot?.start ?? null} onSelect={(s, org) => setSlot({ start: s.start, organizationId: s.organizationId, label: `${formatTime(s.start)}${org ? ` at ${org}` : ""}` })} />
            {errors.slot && <p className="mt-1 text-sm text-rose-600">{errors.slot}</p>}
          </div>
          <IntakeForm value={intake} onChange={setIntake} mode={mode} onBehalf error={errors.intake} />
        </>
      )}
      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
        <Button variant="secondary" onClick={onClose} disabled={isLoading}>Cancel</Button>
        <Button type="submit" loading={isLoading}>Book appointment</Button>
      </div>
    </form>
  );
}

function DoctorPicker({ value, onChange, error }: { value: Doctor | null; onChange: (d: Doctor | null) => void; error?: string }) {
  const [search, setSearch] = useState("");
  const q = useDebouncedValue(search.trim());
  const { data, isFetching } = useSearchDoctorsQuery({ page: 1, limit: 8, specialization: q || undefined, availableOnly: "false" }, { skip: Boolean(value) });
  return (
    <Field label="Doctor" error={error}>
      {(a) =>
        value ? (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm">
            <span className="truncate"><span className="font-medium text-slate-900">{value.name}</span> <span className="text-slate-500">· {value.specialization}</span></span>
            <button type="button" onClick={() => onChange(null)} className="text-xs font-medium text-teal-700 hover:underline">Change</button>
          </div>
        ) : (
          <div>
            <Input {...a} type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Filter by specialisation" autoComplete="off" />
            <ul className={cn("mt-2 max-h-56 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200", isFetching && "opacity-60")}>
              {data?.items.length ? data.items.map((d) => (
                <li key={d.id}>
                  <button type="button" onClick={() => onChange({ id: d.id, name: d.displayName, specialization: d.primarySpecialization })} className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-slate-50">
                    <Avatar name={d.displayName} src={d.profilePhotoUrl} size="sm" />
                    <span className="min-w-0 flex-1"><span className="block font-medium text-slate-900">{d.displayName}</span><span className="block truncate text-xs text-slate-500">{d.primarySpecialization}{d.organizations[0] ? ` · ${d.organizations[0].name}` : ""}</span></span>
                    <span className="text-xs text-slate-500">{d.nextAvailableSlot ? `next ${formatTime(d.nextAvailableSlot.start)}` : humanize("no_slots")}</span>
                  </button>
                </li>
              )) : <li className="px-3 py-2 text-sm text-slate-500">{isFetching ? "Loading…" : "No bookable doctors"}</li>}
            </ul>
          </div>
        )
      }
    </Field>
  );
}
