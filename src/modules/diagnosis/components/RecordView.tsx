"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { formatDate, formatDateTime, humanize } from "@/core/format";
import { useApiAction } from "@/core/notifications/useApiAction";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FilePickButton } from "@/components/ui/FilePickButton";
import { Icon } from "@/components/ui/Icon";
import { Info, InfoGrid } from "@/components/ui/InfoGrid";
import { Skeleton } from "@/components/ui/Spinner";
import { ErrorState } from "@/components/ui/States";
import { CONDITION_TONE, DOCUMENT_UPLOAD, FLAG_TONE, SOURCE_LABEL, type DiagnosisPerspective } from "../constants";
import {
  useDeleteDiagnosisRecordMutation,
  useDiagnosisRecordQuery,
  useRemoveDiagnosisDocumentMutation,
  useRestoreDiagnosisRecordMutation,
  useSetLabReportMutation,
  type DiagnosisRecord,
} from "../api";
import { DocumentUploadModal } from "./DocumentUploadModal";

type Item = Record<string, unknown>;
const str = (v: unknown) => (v === undefined || v === null || v === "" ? null : String(v));
const date = (v: unknown) => (v ? formatDate(String(v)) : null);

function Section({ title, show, children, actions }: { title: string; show: boolean; children: ReactNode; actions?: ReactNode }) {
  if (!show) return null;
  return (
    <Card>
      <CardHeader title={title} actions={actions} />
      <CardBody>{children}</CardBody>
    </Card>
  );
}

function ItemList({ items, render }: { items: Item[]; render: (item: Item) => ReactNode }) {
  return <ul className="divide-y divide-slate-100 text-sm">{items.map((item, i) => <li key={String(item._id ?? i)} className="py-2.5 first:pt-0 last:pb-0">{render(item)}</li>)}</ul>;
}

type Props = { perspective: DiagnosisPerspective; id: string; basePath: string };

/** Full record: findings, treatment, plan, documents and (for staff) revision history. */
export function RecordView({ perspective, id, basePath }: Props) {
  const { data, isLoading, isError, error, refetch } = useDiagnosisRecordQuery({ perspective, id });
  if (isLoading) return <div className="space-y-4"><Skeleton className="h-28" /><Skeleton className="h-64" /></div>;
  if (isError || !data) return <Card><ErrorState error={error} onRetry={refetch} /></Card>;
  return <Loaded record={data} perspective={perspective} basePath={basePath} />;
}

function Loaded({ record: r, perspective, basePath }: { record: DiagnosisRecord; perspective: DiagnosisPerspective; basePath: string }) {
  const router = useRouter();
  const run = useApiAction();
  const [remove, removing] = useDeleteDiagnosisRecordMutation();
  const [restore, restoring] = useRestoreDiagnosisRecordMutation();
  const [removeDoc, removingDoc] = useRemoveDiagnosisDocumentMutation();
  const [setReport, settingReport] = useSetLabReportMutation();
  const [uploading, setUploading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [removeDocId, setRemoveDocId] = useState<string | null>(null);
  const { canEdit, canDelete, canAddDocuments } = r.actions;
  const vitals = r.vitals ?? {};
  const vitalRows: [string, string | null][] = [
    ["Temperature", str(vitals.temperatureC) && `${vitals.temperatureC} °C`],
    ["Pulse", str(vitals.pulseBpm) && `${vitals.pulseBpm} bpm`],
    ["Blood pressure", vitals.systolicBp && vitals.diastolicBp ? `${vitals.systolicBp}/${vitals.diastolicBp} mmHg` : null],
    ["SpO₂", str(vitals.spo2) && `${vitals.spo2}%`],
    ["Respiratory rate", str(vitals.respiratoryRate) && `${vitals.respiratoryRate}/min`],
    ["Height", str(vitals.heightCm) && `${vitals.heightCm} cm`],
    ["Weight", str(vitals.weightKg) && `${vitals.weightKg} kg`],
    ["Blood sugar", str(vitals.bloodSugarMgDl) && `${vitals.bloodSugarMgDl} mg/dL${vitals.bloodSugarType ? ` (${humanize(String(vitals.bloodSugarType))})` : ""}`],
    ["Pain", str(vitals.painScore) && `${vitals.painScore}/10`],
  ];

  return (
    <div className="space-y-6">
      <Card className="p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="flex flex-wrap items-center gap-2 text-lg font-semibold text-slate-900">
              {formatDate(r.visit.visitDate, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
              <Badge tone="blue">{humanize(r.recordType)}</Badge>
              <Badge>{humanize(r.visit.visitType)}</Badge>
              {r.isDeleted && <Badge tone="red">Deleted</Badge>}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              <span className="font-mono">{r.recordNumber}</span>
              {r.doctorSnapshot?.displayName ? ` · ${r.doctorSnapshot.displayName}` : ""}
              {r.doctorSnapshot?.primarySpecialization ? ` (${r.doctorSnapshot.primarySpecialization})` : ""}
              {r.facilitySnapshot?.name ? ` · ${r.facilitySnapshot.name}${r.facilitySnapshot.city ? `, ${r.facilitySnapshot.city}` : ""}` : ""}
              {` · added by ${SOURCE_LABEL[r.source] ?? r.source}`}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {canAddDocuments && !r.isDeleted && <Button size="sm" variant="secondary" icon={<Icon name="upload" className="h-4 w-4" />} onClick={() => setUploading(true)}>Upload document</Button>}
            {canEdit && !r.isDeleted && <ButtonLink size="sm" variant="secondary" href={`${basePath}/${r.id}/edit`}>Edit</ButtonLink>}
            {perspective === "admin" && r.isDeleted && <Button size="sm" loading={restoring.isLoading} onClick={() => run(() => restore(r.id).unwrap(), { success: "Record restored" })}>Restore</Button>}
            {canDelete && <Button size="sm" variant="danger-outline" onClick={() => setConfirmDelete(true)}>{perspective === "admin" ? "Delete permanently" : "Delete"}</Button>}
          </div>
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="space-y-6">
          <Section title="Complaint" show={Boolean(r.chiefComplaint || r.historyOfPresentIllness || r.symptoms.length)}>
            <InfoGrid>
              <Info label="Main complaint" wide>{r.chiefComplaint}</Info>
              <Info label="History of present illness" wide>{r.historyOfPresentIllness}</Info>
            </InfoGrid>
            {r.symptoms.length > 0 && (
              <div className="mt-4">
                <p className="mb-2 text-sm text-slate-500">Symptoms</p>
                <ItemList items={r.symptoms} render={(s) => <span><span className="font-medium text-slate-900">{str(s.name)}</span>{[str(s.duration), str(s.severity) && humanize(String(s.severity)), str(s.notes)].filter(Boolean).map((x) => ` · ${x}`).join("")}</span>} />
              </div>
            )}
          </Section>
          <Section title="Vitals" show={vitalRows.some(([, v]) => v)}>
            <InfoGrid>{vitalRows.map(([label, value]) => <Info key={label} label={label}>{value}</Info>)}<Info label="Notes" wide>{str(vitals.notes)}</Info></InfoGrid>
            {Boolean(vitals.recordedAt) && <p className="mt-3 text-xs text-slate-500">Recorded {formatDateTime(String(vitals.recordedAt))}</p>}
          </Section>
          <Section title="Examination" show={Boolean(r.examination?.general || r.examination?.notes || r.examination?.systems?.length)}>
            <InfoGrid>
              <Info label="General" wide>{r.examination?.general}</Info>
              {(r.examination?.systems ?? []).map((s, i) => <Info key={i} label={String(s.system)} wide>{str(s.findings)}</Info>)}
              <Info label="Notes" wide>{r.examination?.notes}</Info>
            </InfoGrid>
          </Section>
          <Section title="Diagnoses" show={r.diagnoses.length > 0}>
            <ItemList items={r.diagnoses} render={(d) => (
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium text-slate-900">{str(d.name)}</span>
                {str(d.icdCode) && <span className="font-mono text-xs text-slate-500">{str(d.icdCode)}</span>}
                <Badge tone={CONDITION_TONE[String(d.status)] ?? "neutral"}>{humanize(String(d.status))}</Badge>
                <span className="text-xs text-slate-500">{[humanize(String(d.type ?? "")), str(d.severity) && humanize(String(d.severity)), date(d.onsetDate) && `since ${date(d.onsetDate)}`, date(d.resolvedDate) && `resolved ${date(d.resolvedDate)}`].filter((x) => x && x !== "—").join(" · ")}</span>
                {str(d.notes) && <p className="w-full text-slate-600">{str(d.notes)}</p>}
              </div>
            )} />
          </Section>
          <Section title="Allergies noted" show={r.allergiesNoted.length > 0}>
            <ItemList items={r.allergiesNoted} render={(a) => <span><span className="font-medium text-slate-900">{str(a.allergen)}</span>{str(a.reaction) ? ` · ${str(a.reaction)}` : ""}{str(a.severity) ? <Badge tone={a.severity === "severe" || a.severity === "life_threatening" ? "red" : "amber"} className="ml-2">{humanize(String(a.severity))}</Badge> : null}</span>} />
          </Section>
          <Section title="Hospital stay" show={Boolean(r.hospitalization)}>
            <InfoGrid>
              <Info label="Admitted">{date(r.hospitalization?.admittedAt)}</Info>
              <Info label="Discharged">{date(r.hospitalization?.dischargedAt)}</Info>
              <Info label="Hospital">{str(r.hospitalization?.hospital)}</Info>
              <Info label="Ward">{str(r.hospitalization?.ward)}</Info>
              <Info label="Reason" wide>{str(r.hospitalization?.reason)}</Info>
              <Info label="Discharge summary" wide>{str(r.hospitalization?.dischargeSummary)}</Info>
            </InfoGrid>
          </Section>
        </div>
        <div className="space-y-6">
          <Section title="Medicines" show={r.medications.length > 0}>
            <ItemList items={r.medications} render={(m) => (
              <div>
                <p className="flex flex-wrap items-center gap-2"><span className="font-medium text-slate-900">{str(m.name)}</span>{str(m.strength) && <span className="text-slate-600">{str(m.strength)}</span>}<Badge tone={m.status === "active" ? "green" : "neutral"}>{humanize(String(m.status ?? "active"))}</Badge>{Boolean(m.isLongTerm) && <Badge tone="violet">Long-term</Badge>}</p>
                <p className="text-slate-600">{[str(m.dose), str(m.frequency), str(m.timing) && humanize(String(m.timing)), str(m.route) && humanize(String(m.route)), str(m.durationDays) && `${m.durationDays} days`].filter(Boolean).join(" · ")}</p>
                {str(m.instructions) && <p className="text-slate-500">{str(m.instructions)}</p>}
              </div>
            )} />
          </Section>
          <Section title="Procedures & surgeries" show={r.procedures.length > 0}>
            <ItemList items={r.procedures} render={(p) => (
              <div>
                <p className="flex flex-wrap items-center gap-2"><span className="font-medium text-slate-900">{str(p.name)}</span><Badge>{humanize(String(p.status))}</Badge></p>
                <p className="text-slate-600">{[humanize(String(p.type ?? "")), date(p.performedAt) && `on ${date(p.performedAt)}`, date(p.scheduledFor) && `scheduled ${date(p.scheduledFor)}`, str(p.hospital), str(p.surgeon) && `by ${str(p.surgeon)}`].filter((x) => x && x !== "—").join(" · ")}</p>
                {str(p.outcome) && <p className="text-slate-500">Outcome: {str(p.outcome)}</p>}
              </div>
            )} />
          </Section>
          <Section title="Lab tests" show={r.labTests.length > 0}>
            <ItemList items={r.labTests} render={(t) => {
              const results = (t.results as Item[] | undefined) ?? [];
              const report = t.report as { url?: string } | undefined;
              const itemId = t._id ? String(t._id) : null;
              return (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="flex flex-wrap items-center gap-2"><span className="font-medium text-slate-900">{str(t.testName)}</span><Badge>{humanize(String(t.status))}</Badge><span className="text-xs text-slate-500">{[humanize(String(t.category ?? "")), str(t.labName), date(t.resultAt)].filter((x) => x && x !== "—").join(" · ")}</span></p>
                    <span className="flex items-center gap-2">
                      {report?.url && <a href={report.url} target="_blank" rel="noopener noreferrer" className="text-xs font-medium text-teal-700 hover:underline">Report</a>}
                      {canAddDocuments && itemId && !r.isDeleted && (
                        <FilePickButton label={report?.url ? "Replace report" : "Upload report"} accept={DOCUMENT_UPLOAD.accept} maxBytes={DOCUMENT_UPLOAD.maxBytes} loading={settingReport.isLoading && settingReport.originalArgs?.itemId === itemId}
                          onPick={(file) => run(() => setReport({ perspective, id: r.id, itemId, file }).unwrap(), { success: "Report uploaded", errorTitle: "Upload failed" })} />
                      )}
                    </span>
                  </div>
                  {results.length > 0 && (
                    <table className="w-full text-left text-xs">
                      <thead className="text-slate-500"><tr><th className="py-1 font-medium">Parameter</th><th className="py-1 font-medium">Value</th><th className="py-1 font-medium">Range</th><th className="py-1 font-medium" /></tr></thead>
                      <tbody className="divide-y divide-slate-100">
                        {results.map((x, i) => (
                          <tr key={String(x._id ?? i)}>
                            <td className="py-1 text-slate-800">{str(x.parameter)}</td>
                            <td className="py-1 font-medium text-slate-900">{str(x.value)} {str(x.unit)}</td>
                            <td className="py-1 text-slate-500">{str(x.referenceRange)}</td>
                            <td className="py-1">{str(x.flag) && <Badge tone={FLAG_TONE[String(x.flag)] ?? "neutral"}>{humanize(String(x.flag))}</Badge>}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                  {str(t.impression) && <p className="text-slate-600">{str(t.impression)}</p>}
                </div>
              );
            }} />
          </Section>
          <Section title="Plan" show={Boolean(r.advice || r.dietAdvice || r.followUp?.isRequired || r.referrals.length)}>
            <InfoGrid>
              <Info label="Advice" wide>{r.advice}</Info>
              <Info label="Diet" wide>{r.dietAdvice}</Info>
              {r.followUp?.isRequired && <Info label="Follow-up" wide>{[r.followUp.date ? formatDate(r.followUp.date) : "Recommended", r.followUp.notes].filter(Boolean).join(": ")}</Info>}
            </InfoGrid>
            {r.referrals.length > 0 && (
              <div className="mt-4">
                <p className="mb-2 text-sm text-slate-500">Referrals</p>
                <ItemList items={r.referrals} render={(x) => <span><span className="font-medium text-slate-900">{str(x.toSpecialization)}</span>{str(x.toDoctorName) ? ` · ${str(x.toDoctorName)}` : ""}{x.urgency && x.urgency !== "routine" ? <Badge tone="red" className="ml-2">{humanize(String(x.urgency))}</Badge> : null}{str(x.reason) ? <p className="text-slate-600">{str(x.reason)}</p> : null}</span>} />
              </div>
            )}
          </Section>
          {perspective !== "patient" && r.privateNotes && <Section title="Private notes" show><p className="text-sm whitespace-pre-line text-slate-700">{r.privateNotes}</p></Section>}
          <Section title="Documents" show={r.documents.length > 0 || canAddDocuments} actions={canAddDocuments && !r.isDeleted ? <Button size="sm" variant="ghost" icon={<Icon name="plus" className="h-4 w-4" />} onClick={() => setUploading(true)}>Add</Button> : undefined}>
            {r.documents.length === 0 ? (
              <p className="text-sm text-slate-500">No documents yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100 text-sm">
                {r.documents.map((d) => (
                  <li key={d._id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-900">{d.file?.url ? <a href={d.file.url} target="_blank" rel="noopener noreferrer" className="hover:text-teal-700 hover:underline">{d.title}</a> : d.title}</p>
                      <p className="text-xs text-slate-500">{[humanize(d.type), d.documentDate ? formatDate(d.documentDate) : null, d.uploadedByRole ? `by ${d.uploadedByRole}` : null].filter(Boolean).join(" · ")}</p>
                    </div>
                    {canAddDocuments && !r.isDeleted && <Button size="sm" variant="ghost" aria-label="Remove document" onClick={() => setRemoveDocId(d._id)}><Icon name="trash" className="h-4 w-4 text-rose-600" /></Button>}
                  </li>
                ))}
              </ul>
            )}
          </Section>
          {perspective !== "patient" && (r.revisions?.length ?? 0) > 0 && (
            <Section title="Revision history" show>
              <ol className="space-y-2 border-l border-slate-200 pl-4 text-sm">
                {[...(r.revisions ?? [])].reverse().slice(0, 20).map((v, i) => (
                  <li key={i}>
                    <span className="font-medium text-slate-900">{humanize(v.action)}</span>
                    <span className="text-slate-500"> · {formatDateTime(v.revisedAt)}{v.revisedByRole ? ` · ${v.revisedByRole}` : ""}</span>
                    {v.fields && v.fields.length > 0 && <p className="text-xs text-slate-500">{v.fields.join(", ")}</p>}
                    {v.reason && <p className="text-slate-600">{v.reason}</p>}
                  </li>
                ))}
              </ol>
            </Section>
          )}
        </div>
      </div>

      <DocumentUploadModal perspective={perspective} recordId={r.id} open={uploading} onClose={() => setUploading(false)} />
      <ConfirmDialog
        open={removeDocId !== null}
        onClose={() => setRemoveDocId(null)}
        title="Remove this document?"
        description="The file is deleted."
        confirmLabel="Remove"
        loading={removingDoc.isLoading}
        onConfirm={async () => {
          if (!removeDocId) return;
          const ok = await run(() => removeDoc({ perspective, id: r.id, documentId: removeDocId }).unwrap(), { success: "Document removed" });
          if (ok !== undefined) setRemoveDocId(null);
        }}
      />
      {perspective !== "doctor" && (
        <ConfirmDialog
          open={confirmDelete}
          onClose={() => setConfirmDelete(false)}
          title={perspective === "admin" ? "Delete this record permanently?" : "Delete this record?"}
          description={perspective === "admin" ? "The record and its files are erased. This can't be undone." : "It disappears from your history. Your doctors will no longer see it."}
          confirmLabel="Delete"
          loading={removing.isLoading}
          onConfirm={async () => {
            const ok = await run(() => remove({ perspective, id: r.id }).unwrap(), { success: "Record deleted" });
            if (ok !== undefined) router.replace(basePath);
          }}
        />
      )}
    </div>
  );
}
