"use client";

import { options } from "@/core/options";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/Field";
import { APPOINTMENT_TYPES, ONLINE_MODES } from "../constants";
import type { IntakeInput } from "../api";

export type IntakeValues = {
  appointmentType: string;
  reasonForVisit: string;
  symptoms: string;
  symptomsSince: string;
  patientNotes: string;
  teleconsultationConsent: boolean;
  recordsSharingConsent: boolean;
};

export const EMPTY_INTAKE: IntakeValues = { appointmentType: "", reasonForVisit: "", symptoms: "", symptomsSince: "", patientNotes: "", teleconsultationConsent: false, recordsSharingConsent: false };
const MAX_SYMPTOMS = 20;

/** Empty fields are left out; the backend picks the appointment type when none is given. */
export function toIntake(v: IntakeValues): IntakeInput {
  const symptoms = v.symptoms.split(",").map((s) => s.trim()).filter(Boolean).slice(0, MAX_SYMPTOMS);
  return {
    ...(v.appointmentType ? { appointmentType: v.appointmentType } : {}),
    ...(v.reasonForVisit.trim() ? { reasonForVisit: v.reasonForVisit.trim() } : {}),
    ...(symptoms.length ? { symptoms } : {}),
    ...(v.symptomsSince.trim() ? { symptomsSince: v.symptomsSince.trim() } : {}),
    ...(v.patientNotes.trim() ? { patientNotes: v.patientNotes.trim() } : {}),
    ...(v.teleconsultationConsent ? { teleconsultationConsent: true as const } : {}),
    ...(v.recordsSharingConsent ? { recordsSharingConsent: true as const } : {}),
  };
}

/** Error to show before submitting, mirroring the backend's consent rule. */
export function intakeError(v: IntakeValues, mode: string): string | null {
  return ONLINE_MODES.includes(mode) && !v.teleconsultationConsent ? "Accept the teleconsultation consent for an online visit" : null;
}

type Props = { value: IntakeValues; onChange: (v: IntakeValues) => void; mode: string; onBehalf?: boolean; error?: string | null };

/** What the patient tells the doctor before the visit. */
export function IntakeForm({ value: v, onChange, mode, onBehalf, error }: Props) {
  const set = <K extends keyof IntakeValues>(k: K, val: IntakeValues[K]) => onChange({ ...v, [k]: val });
  const online = ONLINE_MODES.includes(mode);
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Visit type" hint="Leave blank and we'll pick one.">{(a) => <Select {...a} value={v.appointmentType} onChange={(e) => set("appointmentType", e.target.value)} placeholder="Automatic" options={options(APPOINTMENT_TYPES)} />}</Field>
      <Field label="Symptoms since">{(a) => <Input {...a} maxLength={100} value={v.symptomsSince} onChange={(e) => set("symptomsSince", e.target.value)} placeholder="e.g. 3 days" />}</Field>
      <Field label="Reason for visit" className="sm:col-span-2">{(a) => <Textarea {...a} rows={2} maxLength={1000} value={v.reasonForVisit} onChange={(e) => set("reasonForVisit", e.target.value)} />}</Field>
      <Field label="Symptoms" hint="Separate with commas." className="sm:col-span-2">{(a) => <Input {...a} value={v.symptoms} onChange={(e) => set("symptoms", e.target.value)} placeholder="fever, headache" />}</Field>
      <Field label={onBehalf ? "Notes from the patient" : "Anything else the doctor should know"} className="sm:col-span-2">{(a) => <Textarea {...a} rows={2} maxLength={2000} value={v.patientNotes} onChange={(e) => set("patientNotes", e.target.value)} />}</Field>
      {online && (
        <Checkbox
          className="sm:col-span-2"
          label={onBehalf ? "The patient consents to an online consultation" : "I consent to an online consultation"}
          description="Required for video, audio and chat visits under the Telemedicine Practice Guidelines."
          checked={v.teleconsultationConsent}
          onChange={(e) => set("teleconsultationConsent", e.target.checked)}
        />
      )}
      <Checkbox
        className="sm:col-span-2"
        label={onBehalf ? "The patient agrees to share past records with this doctor" : "Share my past health records with this doctor"}
        checked={v.recordsSharingConsent}
        onChange={(e) => set("recordsSharingConsent", e.target.checked)}
      />
      {error && <p className="text-sm text-rose-600 sm:col-span-2">{error}</p>}
    </div>
  );
}
