"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { formatDate, humanize } from "@/core/format";
import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Spinner";
import { StatCard } from "@/components/ui/StatCard";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { CONDITION_TONE, FLAG_TONE, type DiagnosisPerspective } from "../constants";
import { usePatientHistoryQuery } from "../api";

function Panel({ title, empty, children, count }: { title: string; empty: string; children: ReactNode; count: number }) {
  return (
    <Card>
      <CardHeader title={title} description={count ? undefined : empty} />
      {count > 0 && <CardBody className="pt-0">{children}</CardBody>}
    </Card>
  );
}

/** The patient's whole medical picture, built by the backend from every record. */
export function HealthHistory({ perspective, patientId, basePath }: { perspective: DiagnosisPerspective; patientId?: string; basePath: string }) {
  const { data: h, isLoading, isError, error, refetch } = usePatientHistoryQuery({ perspective, patientId });
  const link = (id: string) => `${basePath}/${id}`;

  if (isLoading) return <div className="grid gap-4 md:grid-cols-2"><Skeleton className="h-40" /><Skeleton className="h-40" /><Skeleton className="h-40" /><Skeleton className="h-40" /></div>;
  if (isError || !h) return <Card><ErrorState error={error} onRetry={refetch} /></Card>;
  if (h.totals.records === 0) return <Card><EmptyState icon="📋" title="No medical history yet" description={perspective === "patient" ? "Add past illnesses, surgeries or reports, and your doctors' visit records will appear here." : "Nothing has been recorded for this patient yet."} /></Card>;

  const v = h.latestVitals;
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Records" icon="📋" value={h.totals.records} hint={`${h.totals.visits} doctor visits`} />
        <StatCard label="Active conditions" icon="🩺" value={h.activeConditions.length} />
        <StatCard label="Current medicines" icon="💊" value={h.currentMedications.length} />
        <StatCard label="Last visit" icon="📅" value={h.lastVisitAt ? formatDate(h.lastVisitAt, { day: "numeric", month: "short" }) : "—"} hint={`${h.totals.documents} documents`} />
      </div>

      {h.allergies.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-3 text-sm">
          <span className="font-semibold text-rose-800">Allergies:</span>
          {h.allergies.map((a) => <Badge key={a.allergen} tone="red">{a.allergen}{a.severity ? ` (${humanize(a.severity)})` : ""}{a.reaction ? ` – ${a.reaction}` : ""}</Badge>)}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Active conditions" empty="None recorded." count={h.activeConditions.length}>
          <ul className="divide-y divide-slate-100 text-sm">
            {h.activeConditions.map((c) => (
              <li key={`${c.name}-${c.icdCode}`} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <span className="flex flex-wrap items-center gap-2"><span className="font-medium text-slate-900">{c.name}</span>{c.icdCode && <span className="font-mono text-xs text-slate-500">{c.icdCode}</span>}<Badge tone={CONDITION_TONE[c.status]}>{humanize(c.status)}</Badge></span>
                <Link href={link(c.latest.recordId)} className="text-xs text-slate-500 hover:text-teal-700">since {formatDate(c.firstRecordedAt)} · {c.timesRecorded}×</Link>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Current medicines" empty="No medicines running." count={h.currentMedications.length}>
          <ul className="divide-y divide-slate-100 text-sm">
            {h.currentMedications.map((m) => (
              <li key={m.name} className="py-2.5">
                <p className="flex flex-wrap items-center gap-2"><span className="font-medium text-slate-900">{m.name}</span>{m.strength && <span className="text-slate-600">{m.strength}</span>}{m.isLongTerm && <Badge tone="violet">Long-term</Badge>}</p>
                <p className="text-slate-600">{[m.dose, m.frequency, m.timing && humanize(m.timing), m.endDate ? `until ${formatDate(m.endDate)}` : null].filter(Boolean).join(" · ")}</p>
                <Link href={link(m.prescribed.recordId)} className="text-xs text-slate-500 hover:text-teal-700">{m.prescribed.doctor ?? m.prescribed.facility ?? "Self-reported"} · {formatDate(m.prescribed.visitDate)}</Link>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Latest vitals" empty="No vitals recorded." count={v ? 1 : 0}>
          {v && (
            <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
              {[
                ["BP", v.systolicBp && v.diastolicBp ? `${v.systolicBp}/${v.diastolicBp}` : null],
                ["Pulse", v.pulseBpm ? `${v.pulseBpm} bpm` : null],
                ["Temp", v.temperatureC ? `${v.temperatureC} °C` : null],
                ["SpO₂", v.spo2 ? `${v.spo2}%` : null],
                ["Weight", v.weightKg ? `${v.weightKg} kg` : null],
                ["Sugar", v.bloodSugarMgDl ? `${v.bloodSugarMgDl} mg/dL` : null],
              ].filter(([, x]) => x).map(([label, x]) => <div key={String(label)}><dt className="text-slate-500">{String(label)}</dt><dd className="font-medium text-slate-900">{String(x)}</dd></div>)}
              <div className="col-span-full text-xs text-slate-500">{formatDate(String(v.recordedAt ?? v.recorded.visitDate))}</div>
            </dl>
          )}
        </Panel>
        <Panel title="Lab tests" empty="No tests yet." count={h.labTests.length}>
          <ul className="divide-y divide-slate-100 text-sm">
            {h.labTests.slice(0, 8).map((t) => (
              <li key={t.testId} className="py-2.5">
                <Link href={link(t.recorded.recordId)} className="flex flex-wrap items-center gap-2 hover:text-teal-700"><span className="font-medium text-slate-900">{t.testName}</span><Badge>{humanize(t.status)}</Badge><span className="text-xs text-slate-500">{formatDate(t.resultAt ?? t.orderedAt ?? t.recorded.visitDate)}</span>{t.hasReport && <span className="text-xs text-teal-700">report</span>}</Link>
                {t.abnormalResults.length > 0 && <p className="mt-1 flex flex-wrap gap-1">{t.abnormalResults.map((x) => <Badge key={x.parameter} tone={FLAG_TONE[x.flag] ?? "amber"}>{x.parameter}: {x.value}{x.unit ? ` ${x.unit}` : ""}</Badge>)}</p>}
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Surgeries & procedures" empty="None recorded." count={h.surgeries.length + h.plannedProcedures.length}>
          <ul className="divide-y divide-slate-100 text-sm">
            {h.surgeries.map((p, i) => <li key={`s${i}`} className="py-2.5"><Link href={link(p.recorded.recordId)} className="hover:text-teal-700"><span className="font-medium text-slate-900">{p.name}</span> <span className="text-slate-500">· {formatDate(p.performedAt)}{p.hospital ? ` · ${p.hospital}` : ""}</span></Link></li>)}
            {h.plannedProcedures.map((p, i) => <li key={`p${i}`} className="py-2.5"><span className="font-medium text-slate-900">{p.name}</span> <Badge tone="amber">{humanize(p.status)}</Badge>{p.scheduledFor ? <span className="text-slate-500"> · {formatDate(p.scheduledFor)}</span> : null}</li>)}
          </ul>
        </Panel>
        <Panel title="Past conditions & medicines" empty="Nothing in the past." count={h.pastConditions.length + h.pastMedications.length + h.hospitalizations.length}>
          <ul className="divide-y divide-slate-100 text-sm">
            {h.pastConditions.map((c) => <li key={`c-${c.name}`} className="py-2"><span className="text-slate-900">{c.name}</span> <Badge tone={CONDITION_TONE[c.status]}>{humanize(c.status)}</Badge></li>)}
            {h.pastMedications.map((m) => <li key={`m-${m.name}`} className="py-2"><span className="text-slate-900">💊 {m.name}</span> <span className="text-slate-500">· {humanize(m.status)}{m.endDate ? ` ${formatDate(m.endDate)}` : ""}</span></li>)}
            {h.hospitalizations.map((x, i) => <li key={`h${i}`} className="py-2"><span className="text-slate-900">🏥 Admitted {formatDate(String(x.admittedAt))}</span>{x.hospital ? <span className="text-slate-500"> · {String(x.hospital)}</span> : null}</li>)}
          </ul>
        </Panel>
      </div>

      <Card>
        <CardHeader title="Timeline" />
        <ol className="divide-y divide-slate-100">
          {h.visits.map((x) => (
            <li key={x.recordId}>
              <Link href={link(x.recordId)} className="flex flex-col gap-0.5 px-5 py-3 hover:bg-slate-50 sm:px-6">
                <span className="flex flex-wrap items-center gap-2 text-sm"><span className="font-semibold text-slate-900">{formatDate(x.visitDate)}</span><Badge tone="blue">{humanize(x.recordType)}</Badge><span className="text-slate-600">{x.doctor ?? x.facility ?? ""}</span></span>
                <span className="text-sm text-slate-600">{x.chiefComplaint ?? x.diagnoses.join(", ") ?? ""}</span>
              </Link>
            </li>
          ))}
        </ol>
      </Card>
    </div>
  );
}
