"use client";

import { useParams, useRouter } from "next/navigation";
import { pick } from "@/shared/lib/forms";
import { QueryState } from "@/shared/ui/data";
import { ActionButton, ActionForm, Grid, Input, Select, TextArea } from "@/shared/ui/forms";
import { Details, ExternalFile, formatDate, label, PageHeading, Panel, SmallLink, StatusBadge } from "@/shared/ui/ui";
import { useAddRecordDocumentMutation, useDeleteRecordMutation, useGetRecordQuery, useRestoreRecordMutation, useUpdateRecordMutation } from "../api";
import type { MedicalRecord, RecordSide } from "../types";

const DOCUMENT_TYPES = ["lab_report", "imaging_report", "prescription", "discharge_summary", "operation_note", "referral_letter", "medical_certificate", "vaccination_record", "other"];
const BACK: Record<RecordSide, string> = { patient: "/patient/history", doctor: "/doctor/appointments", admin: "/admin/records" };

export function RecordScreen({ side }: { side: RecordSide }) {
  const { id } = useParams<{ id: string }>();
  return <QueryState query={useGetRecordQuery({ side, id })}>{(record) => <Detail record={record} side={side} />}</QueryState>;
}

function Detail({ record: r, side }: { record: MedicalRecord; side: RecordSide }) {
  const router = useRouter();
  const [update] = useUpdateRecordMutation();
  const [remove] = useDeleteRecordMutation();
  const [restore] = useRestoreRecordMutation();
  const [addDocument] = useAddRecordDocumentMutation();
  const list = (items: string[]) => items.join("; ") || undefined;

  return (
    <div className="space-y-6">
      <PageHeading eyebrow={r.recordNumber} title={formatDate(r.visit.visitDate)} description={`${label(r.recordType)} · ${label(r.visit.visitType)}`} action={<SmallLink href={BACK[side]}>Back</SmallLink>} />
      <Panel title="Record" action={r.isDeleted ? <StatusBadge value="removed">Deleted</StatusBadge> : undefined}>
        <Details items={[
          ["Doctor", r.doctorSnapshot?.displayName],
          ["Facility", r.facilitySnapshot?.name],
          ["Complaint", r.chiefComplaint],
          ["Diagnoses", list(r.diagnoses.map((d) => `${d.name} (${label(d.status)})`))],
          ["Medicines", list(r.medications.map((m) => [m.name, m.dose, m.frequency, m.durationDays && `${m.durationDays} days`].filter(Boolean).join(" ")))],
          ["Tests", list(r.labTests.map((t) => `${t.testName} (${label(t.status)})`))],
          ["Procedures", list(r.procedures.map((p) => p.name))],
          ["Vitals", list(Object.entries(r.vitals ?? {}).filter(([key]) => key !== "recordedAt" && key !== "_id").map(([key, value]) => `${key}: ${value}`))],
          ["Advice", r.advice],
          ...(side !== "patient" ? [["Private notes", r.privateNotes] as [string, string | undefined]] : []),
        ]} />
      </Panel>

      <Panel title="Documents">
        <ul className="mb-5 space-y-2">
          {r.documents.map((d) => (
            <li key={d._id} className="dd-surface-muted flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3">
              <span className="dd-text text-sm font-bold">{d.title} <span className="dd-muted font-normal">· {label(d.type)}</span></span>
              <ExternalFile url={d.file?.url}>Open</ExternalFile>
            </li>
          ))}
          {!r.documents.length && <li className="dd-muted text-sm">No documents attached.</li>}
        </ul>
        {r.actions.canAddDocuments && (
          <ActionForm submit="Upload document" success="Document uploaded." tone="secondary" resetOnSuccess className="max-w-2xl" onSubmit={(form) => addDocument({ side, id: r.id, form }).unwrap()}>
            <Grid>
              <Input name="title" title="Title" required maxLength={200} />
              <Select name="type" title="Type" required options={DOCUMENT_TYPES} />
              <Input name="file" title="Image or PDF (max 10 MB)" type="file" accept="image/*,application/pdf" required wide />
            </Grid>
          </ActionForm>
        )}
      </Panel>

      {r.actions.canEdit && (
        <Panel title="Update record">
          <ActionForm submit="Save changes" success="Record updated." className="max-w-3xl" onSubmit={(form) => update({ side, id: r.id, body: { ...pick(form, ["chiefComplaint", "advice", "privateNotes"], true), ...pick(form, ["revisionReason"]) } }).unwrap()}>
            <TextArea name="chiefComplaint" title="Chief complaint" defaultValue={r.chiefComplaint} maxLength={1000} />
            <TextArea name="advice" title="Advice" defaultValue={r.advice} maxLength={3000} />
            <TextArea name="privateNotes" title="Private notes" defaultValue={r.privateNotes} maxLength={5000} />
            <Input name="revisionReason" title="Why are you changing it?" maxLength={500} />
          </ActionForm>
        </Panel>
      )}

      <div className="flex flex-wrap gap-3">
        {r.actions.canDelete && !r.isDeleted && (
          <ActionButton tone="danger" confirm={side === "admin" ? "Confirm: delete permanently" : "Confirm delete"} action={async () => { await remove({ side, id: r.id }).unwrap(); router.push(BACK[side]); }}>Delete record</ActionButton>
        )}
        {side === "admin" && r.isDeleted && <ActionButton action={() => restore(r.id).unwrap()}>Restore record</ActionButton>}
      </div>
    </div>
  );
}
