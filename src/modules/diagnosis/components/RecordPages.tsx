"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatCalendarDate, formatTime, humanize } from "@/core/format";
import { Card, CardBody } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Spinner";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { useAdminPatientQuery } from "@/modules/admin/patients/api";
import { PatientPicker, type PickedPatient } from "@/modules/admin/patients/components/PatientPicker";
import { useAppointmentQuery } from "@/modules/appointments/api";
import { AppointmentStatusBadge } from "@/modules/appointments/components/AppointmentStatusBadge";
import { useDiagnosisRecordQuery } from "../api";
import type { DiagnosisPerspective } from "../constants";
import { RecordForm } from "./RecordForm";

const WRITABLE = ["checked_in", "in_progress", "completed"];

export function BackLink({ href, label }: { href: string; label: string }) {
  return <Link href={href} className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-slate-900">← {label}</Link>;
}

/** Doctor: write the record of one visit (?appointmentId=). */
export function DoctorNewRecord({ appointmentId }: { appointmentId?: string }) {
  const router = useRouter();
  const { data: a, isLoading, isError, error, refetch } = useAppointmentQuery({ perspective: "doctor", id: appointmentId ?? "" }, { skip: !appointmentId });

  const header = <><BackLink href="/doctor/appointments" label="Appointments" /><PageHeader title="Visit record" description="Findings, diagnosis and treatment for this consultation. The patient sees everything except your private notes." /></>;
  if (!appointmentId) return <>{header}<Card><EmptyState icon="📋" title="Open an appointment first" description="Visit records are written from an appointment: open it and choose “Write visit record”." /></Card></>;
  if (isLoading) return <>{header}<Skeleton className="h-96" /></>;
  if (isError || !a) return <>{header}<Card><ErrorState error={error} onRetry={refetch} /></Card></>;

  return (
    <>
      {header}
      <Card className="mb-6">
        <CardBody className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-medium text-slate-900">{a.patientSnapshot.fullName}{a.patientSnapshot.ageYears != null ? `, ${a.patientSnapshot.ageYears}` : ""}{a.patientSnapshot.gender ? ` · ${humanize(a.patientSnapshot.gender)}` : ""}</p>
            <p className="text-sm text-slate-500">{formatCalendarDate(a.localDate, { weekday: "short", day: "numeric", month: "short", year: "numeric" })} · {formatTime(a.scheduledStart)} · {humanize(a.consultationMode)} · #{a.appointmentNumber}</p>
            {a.reasonForVisit && <p className="mt-1 text-sm text-slate-600">Reason: {a.reasonForVisit}</p>}
          </div>
          <div className="flex items-center gap-3">
            <AppointmentStatusBadge status={a.status} />
            <Link href={`/doctor/patients/${a.patientId}`} className="text-sm font-medium text-teal-700 hover:underline">Patient history</Link>
          </div>
        </CardBody>
      </Card>
      {WRITABLE.includes(a.status) ? (
        <RecordForm
          perspective="doctor"
          appointmentId={a.id}
          onSaved={(r) => router.replace(`/doctor/records/${r.id}`)}
          onCancel={() => router.back()}
          onDuplicate={(id) => router.replace(`/doctor/records/${id}/edit`)}
        />
      ) : (
        <Card><EmptyState icon="⏳" title={`This appointment is ${humanize(a.status).toLowerCase()}`} description="You can write the record once the patient is checked in or the consultation has started." /></Card>
      )}
    </>
  );
}

/** Admin: add a record for a patient (?patientId= preselects them). Patient: add a past record. */
export function NewRecord({ perspective, basePath, backHref, backLabel, presetPatientId }: { perspective: Exclude<DiagnosisPerspective, "doctor">; basePath: string; backHref: string; backLabel: string; presetPatientId?: string }) {
  const router = useRouter();
  const preset = presetPatientId;
  const [patient, setPatient] = useState<PickedPatient | null>(preset ? { id: preset, name: "Selected patient" } : null);
  const patientId = perspective === "admin" ? patient?.id : undefined;
  const presetProfile = useAdminPatientQuery(preset ?? "", { skip: perspective !== "admin" || !preset });
  const shown = patient && patient.id === preset && presetProfile.data ? { ...patient, name: presetProfile.data.fullName, code: presetProfile.data.patientCode } : patient;

  return (
    <>
      <BackLink href={backHref} label={backLabel} />
      <PageHeader
        title={perspective === "admin" ? "New health record" : "Add a health record"}
        description={perspective === "admin" ? "Record a visit, test, surgery or document for a patient." : "Add a past visit, lab result, surgery or vaccination so your doctors see the full picture."}
      />
      {perspective === "admin" && (
        <Card className="mb-6"><CardBody><PatientPicker value={shown} onChange={setPatient} /></CardBody></Card>
      )}
      {perspective === "patient" || patientId ? (
        <RecordForm
          key={patientId}
          perspective={perspective}
          patientId={patientId}
          onSaved={(r) => router.replace(`${basePath}/${r.id}`)}
          onCancel={() => router.back()}
        />
      ) : null}
    </>
  );
}

/** Doctor / admin: edit an existing record (patients can't edit). */
export function EditRecord({ perspective, id, basePath }: { perspective: Exclude<DiagnosisPerspective, "patient">; id: string; basePath: string }) {
  const router = useRouter();
  const { data, isLoading, isError, error, refetch } = useDiagnosisRecordQuery({ perspective, id });
  return (
    <>
      <BackLink href={`${basePath}/${id}`} label="Record" />
      <PageHeader title="Edit record" description="Changes are kept in the record's revision history." />
      {isLoading ? <Skeleton className="h-96" /> : isError || !data ? <Card><ErrorState error={error} onRetry={refetch} /></Card> : (
        <RecordForm perspective={perspective} record={data} onSaved={() => router.replace(`${basePath}/${id}`)} onCancel={() => router.back()} />
      )}
    </>
  );
}
