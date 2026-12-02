"use client";

import { useParams, useRouter } from "next/navigation";
import { ActionForm, Grid, Input, Select, TextArea } from "@/shared/ui/forms";
import { PageHeading, Panel, SmallLink } from "@/shared/ui/ui";
import { useCreateMyRecordMutation, useWriteVisitRecordMutation } from "../api";
import { ownRecordBody, visitRecordBody } from "../mappers";

function ClinicalFields() {
  return (
    <>
      <TextArea name="chiefComplaint" title="Chief complaint" maxLength={1000} />
      <TextArea name="diagnosisLines" title="Diagnoses (one per line)" />
      <TextArea name="medicationLines" title="Medicines (one per line: name, dose, frequency, days)" />
      <TextArea name="advice" title="Advice" maxLength={3000} />
    </>
  );
}

/** Patient: add a record about care received elsewhere. */
export function RecordAddScreen() {
  const router = useRouter();
  const [create] = useCreateMyRecordMutation();
  return (
    <>
      <PageHeading eyebrow="Medical records" title="Add a record" description="Keep treatment from other places in your history. Add reports after saving." />
      <Panel>
        <ActionForm submit="Save record" className="max-w-3xl" onSubmit={async (form) => router.push(`/patient/history/${(await create(ownRecordBody(form)).unwrap()).id}`)}>
          <Grid>
            <Select name="recordType" title="Record type" required options={["self_reported", "external_record"]} defaultValue="self_reported" />
            <Input name="visitDate" title="When it happened" type="date" required />
            <Input name="doctorName" title="Doctor" maxLength={200} />
            <Input name="facilityName" title="Hospital or clinic" maxLength={200} />
          </Grid>
          <ClinicalFields />
        </ActionForm>
      </Panel>
    </>
  );
}

/** Doctor: write the record for an appointment. */
export function VisitRecordScreen() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [write] = useWriteVisitRecordMutation();
  return (
    <>
      <PageHeading eyebrow="Consultation" title="Visit record" description="Available once the patient has checked in." action={<SmallLink href={`/doctor/appointments/${id}`}>Back to appointment</SmallLink>} />
      <Panel>
        <ActionForm submit="Save visit record" className="max-w-3xl" onSubmit={async (form) => router.push(`/doctor/records/${(await write(visitRecordBody(id, form)).unwrap()).id}`)}>
          <ClinicalFields />
          <div className="grid gap-4 sm:grid-cols-3">
            <Input name="temperatureC" title="Temperature °C" type="number" step="0.1" min={25} max={45} />
            <Input name="pulseBpm" title="Pulse" type="number" min={20} max={250} />
            <Input name="spo2" title="SpO2 %" type="number" min={30} max={100} />
            <Input name="systolicBp" title="Systolic BP" type="number" min={50} max={300} />
            <Input name="diastolicBp" title="Diastolic BP" type="number" min={20} max={200} />
            <Input name="weightKg" title="Weight kg" type="number" step="0.1" min={0.5} max={400} />
          </div>
          <TextArea name="testLines" title="Tests ordered (one per line)" />
          <TextArea name="privateNotes" title="Private notes (not shown to the patient)" maxLength={5000} />
        </ActionForm>
      </Panel>
    </>
  );
}
