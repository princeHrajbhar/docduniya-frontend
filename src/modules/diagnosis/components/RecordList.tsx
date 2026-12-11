"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { formatDate, humanize } from "@/core/format";
import { options } from "@/core/options";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Input, Select } from "@/components/ui/Field";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Spinner";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { CONDITION_TONE, RECORD_TYPES, type DiagnosisPerspective } from "../constants";
import { useDiagnosisRecordsQuery, type RecordListParams } from "../api";

type Props = {
  perspective: DiagnosisPerspective;
  /** Required for doctors; optional filter for admins. */
  patientId?: string;
  basePath: string;
  toolbar?: ReactNode;
  emptyAction?: ReactNode;
};

/** Paged records with search, type, date range and (admins) deleted filters. */
export function RecordList({ perspective, patientId, basePath, toolbar, emptyAction }: Props) {
  const [search, setSearch] = useState("");
  const [recordType, setRecordType] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [deleted, setDeleted] = useState("");
  const [page, setPage] = useState(1);
  const q = useDebouncedValue(search.trim());
  const params: RecordListParams = {
    page,
    limit: 20,
    search: q,
    recordType,
    from,
    to,
    ...(perspective === "admin" ? { patientId, ...(deleted === "include" ? { includeDeleted: "true" as const } : deleted === "only" ? { onlyDeleted: "true" as const } : {}) } : {}),
  };
  const { data, isLoading, isFetching, isError, error, refetch } = useDiagnosisRecordsQuery({ perspective, patientId: perspective === "doctor" ? patientId : undefined, params });
  const reset = () => setPage(1);
  const filtered = Boolean(q || recordType || from || to || deleted);

  return (
    <Card>
      <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:px-6 lg:flex-row lg:flex-wrap lg:items-center">
        <Input type="search" value={search} onChange={(e) => { setSearch(e.target.value); reset(); }} placeholder="Diagnosis, medicine, test…" aria-label="Search records" className="lg:w-64" />
        <Select value={recordType} onChange={(e) => { setRecordType(e.target.value); reset(); }} aria-label="Record type" placeholder="Any type" options={options(RECORD_TYPES)} className="lg:w-44" />
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <Input type="date" value={from} onChange={(e) => { setFrom(e.target.value); reset(); }} aria-label="From date" className="w-40" />
          <span>to</span>
          <Input type="date" value={to} min={from || undefined} onChange={(e) => { setTo(e.target.value); reset(); }} aria-label="To date" className="w-40" />
        </div>
        {perspective === "admin" && <Select value={deleted} onChange={(e) => { setDeleted(e.target.value); reset(); }} aria-label="Deleted records" options={[{ value: "", label: "Hide deleted" }, { value: "include", label: "Include deleted" }, { value: "only", label: "Only deleted" }]} className="lg:w-40" />}
        {toolbar && <div className="lg:ml-auto">{toolbar}</div>}
      </div>
      {isLoading ? (
        <div className="space-y-2 p-5">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-16" />)}</div>
      ) : isError || !data ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : data.items.length === 0 ? (
        <EmptyState icon="🩺" title="No records" description={filtered ? "Try clearing the filters." : undefined} action={filtered ? undefined : emptyAction} />
      ) : (
        <ul className={isFetching ? "divide-y divide-slate-100 opacity-60" : "divide-y divide-slate-100"}>
          {data.items.map((r) => (
            <li key={r.id}>
              <Link href={`${basePath}/${r.id}`} className="flex flex-col gap-1 px-5 py-3.5 hover:bg-slate-50 sm:px-6">
                <span className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="font-semibold text-slate-900">{formatDate(r.visitDate)}</span>
                  <Badge tone="blue">{humanize(r.recordType)}</Badge>
                  <span className="text-slate-500">{humanize(r.visitType)}</span>
                  {r.doctor && <span className="text-slate-600">· {r.doctor}</span>}
                  {r.facility && <span className="text-slate-500">· {r.facility}</span>}
                  {r.isDeleted && <Badge tone="red">Deleted</Badge>}
                </span>
                {r.chiefComplaint && <span className="line-clamp-1 text-sm text-slate-700">{r.chiefComplaint}</span>}
                <span className="flex flex-wrap items-center gap-1 text-xs text-slate-500">
                  {r.diagnoses.slice(0, 4).map((d, i) => <Badge key={i} tone={CONDITION_TONE[d.status] ?? "neutral"}>{d.name}</Badge>)}
                  <span className="ml-1">{[r.counts.medications && `${r.counts.medications} medicines`, r.counts.labTests && `${r.counts.labTests} tests`, r.counts.procedures && `${r.counts.procedures} procedures`, r.counts.documents && `${r.counts.documents} files`].filter(Boolean).join(" · ")}</span>
                  <span className="ml-auto font-mono">{r.recordNumber}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {data && <Pagination pagination={data.pagination} onPageChange={setPage} disabled={isFetching} />}
    </Card>
  );
}
