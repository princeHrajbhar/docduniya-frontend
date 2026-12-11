"use client";

import { useState } from "react";
import { formatCalendarDate, humanize } from "@/core/format";
import { options } from "@/core/options";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Spinner";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { SCHEDULE_STATUSES } from "../constants";
import { useSchedulesQuery, type ScheduleSummary } from "../api";
import { ScheduleDetailModal } from "./ScheduleDetailModal";
import { ScheduleEditorModal } from "./ScheduleEditorModal";
import { WeeklyHours } from "./WeeklyHours";

type Props = {
  side: "organization" | "admin";
  /** Fixes the list (and new schedules) to one organization. */
  organizationId?: string;
  doctorId?: string;
  /** Show the "New schedule" button (needs organizationId). */
  canCreate?: boolean;
};

/** Paged schedules with status filter; opens a schedule to manage it. */
export function ScheduleList({ side, organizationId, doctorId, canCreate }: Props) {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<ScheduleSummary | null>(null);
  const [creating, setCreating] = useState(false);
  const { data, isLoading, isFetching, isError, error, refetch } = useSchedulesQuery({ page, limit: 20, status, organizationId, doctorId });

  return (
    <>
      <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Filter by status" placeholder="Any status" options={options(SCHEDULE_STATUSES)} className="sm:w-44" />
        {canCreate && organizationId && <Button icon={<Icon name="plus" className="h-4 w-4" />} onClick={() => setCreating(true)}>New schedule</Button>}
      </div>
      {isLoading ? (
        <div className="space-y-2 p-5">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-16" />)}</div>
      ) : isError || !data ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : data.items.length === 0 ? (
        <EmptyState icon="🗓️" title="No schedules yet" description={canCreate ? "Create one so patients can book this doctor." : undefined} />
      ) : (
        <ul className={isFetching ? "divide-y divide-slate-100 opacity-60" : "divide-y divide-slate-100"}>
          {data.items.map((s) => (
            <li key={s.id}>
              <button type="button" onClick={() => setSelected(s)} className="flex w-full flex-col gap-1 px-5 py-3.5 text-left hover:bg-slate-50 sm:px-6">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-slate-900">{s.doctor.name ?? "Doctor"}</span>
                  <span className="text-sm text-slate-500">· {s.name}</span>
                  {!organizationId && s.organization.name && <span className="text-sm text-slate-500">· {s.organization.name}</span>}
                  <Badge tone={s.status === "active" ? "green" : "amber"}>{humanize(s.status)}</Badge>
                  {s.upcomingTimeOff > 0 && <Badge tone="violet">{s.upcomingTimeOff} time off</Badge>}
                </span>
                <WeeklyHours hours={s.weeklyHours} compact />
                <span className="text-xs text-slate-500">
                  {s.slotDurationMinutes} min slots · from {formatCalendarDate(s.effectiveFrom)}{s.effectiveUntil ? ` to ${formatCalendarDate(s.effectiveUntil)}` : ""} · {s.consultationModes.map(humanize).join(", ")}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {data && <Pagination pagination={data.pagination} onPageChange={setPage} disabled={isFetching} />}
      <ScheduleDetailModal id={selected?.id ?? null} doctorName={selected?.doctor.name} side={side} onClose={() => setSelected(null)} />
      {organizationId && <ScheduleEditorModal open={creating} onClose={() => setCreating(false)} organizationId={organizationId} side={side} />}
    </>
  );
}
