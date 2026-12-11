"use client";

import { useState, type ReactNode } from "react";
import { humanize, localToday } from "@/core/format";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { Card } from "@/components/ui/Card";
import { Checkbox, Input, Select } from "@/components/ui/Field";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Spinner";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { Tabs } from "@/components/ui/Tabs";
import { APPOINTMENT_STATUSES, type Perspective } from "../constants";
import { useAppointmentsQuery, type AppointmentListParams } from "../api";
import { AppointmentDetailModal } from "./AppointmentDetailModal";
import { AppointmentList } from "./AppointmentList";

type View = "today" | "upcoming" | "past" | "all";
const VIEWS = [
  { value: "today", label: "Today" },
  { value: "upcoming", label: "Upcoming" },
  { value: "past", label: "Past" },
  { value: "all", label: "All" },
] as const;
const PAGE_SIZE = 20;

type Props = {
  perspective: Perspective;
  /** Fixed filters (e.g. one organization's front desk, one patient's bookings). */
  scope?: Pick<AppointmentListParams, "organizationId" | "doctorId" | "patientId">;
  defaultView?: View;
  toolbar?: ReactNode;
  emptyAction?: ReactNode;
};

/** Filterable, paged appointment list for any side, with the detail modal. */
export function AppointmentsBoard({ perspective, scope, defaultView = "today", toolbar, emptyAction }: Props) {
  const [view, setView] = useState<View>(defaultView);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [needsAttention, setNeedsAttention] = useState(false);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string | null>(null);
  const debouncedSearch = useDebouncedValue(search.trim());
  const canSearch = perspective !== "patient";

  const params: AppointmentListParams = {
    page,
    limit: PAGE_SIZE,
    status,
    search: canSearch ? debouncedSearch : undefined,
    ...(needsAttention ? { needsAttention: "true" as const } : {}),
    ...scope,
    ...(view === "today" ? { date: localToday() } : { when: view }),
  };
  const { data, isLoading, isFetching, isError, error, refetch } = useAppointmentsQuery({ perspective, params }, { pollingInterval: view === "today" ? 60_000 : 0, skipPollingIfUnfocused: true });
  const reset = () => setPage(1);
  const filtered = Boolean(status || (canSearch && debouncedSearch) || needsAttention);

  return (
    <>
      <Card>
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:px-6 xl:flex-row xl:items-center xl:justify-between">
          <Tabs label="Appointment range" items={VIEWS} value={view} onChange={(v) => { setView(v); reset(); }} />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {canSearch && <Input value={search} onChange={(e) => { setSearch(e.target.value); reset(); }} placeholder="Patient name, phone or ref." aria-label="Search appointments" className="sm:w-60" />}
            <Select value={status} onChange={(e) => { setStatus(e.target.value); reset(); }} aria-label="Filter by status" placeholder="Any status" options={APPOINTMENT_STATUSES.map((s) => ({ value: s, label: humanize(s) }))} className="sm:w-40" />
            {perspective !== "patient" && <Checkbox label="Needs attention" checked={needsAttention} onChange={(e) => { setNeedsAttention(e.target.checked); reset(); }} />}
            {toolbar}
          </div>
        </div>
        {isLoading ? (
          <div className="space-y-2 p-5">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-14" />)}</div>
        ) : isError || !data ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : data.items.length === 0 ? (
          <EmptyState icon="📅" title={view === "today" ? "Nothing booked today" : "No appointments found"} description={filtered ? "Try clearing the filters." : undefined} action={filtered ? undefined : emptyAction} />
        ) : (
          <div className={isFetching ? "opacity-60 transition-opacity" : undefined}>
            <AppointmentList items={data.items} onSelect={setSelected} perspective={perspective} showDate={view !== "today"} />
          </div>
        )}
        {data && <Pagination pagination={data.pagination} onPageChange={setPage} disabled={isFetching} />}
      </Card>
      <AppointmentDetailModal id={selected} perspective={perspective} onClose={() => setSelected(null)} />
    </>
  );
}
