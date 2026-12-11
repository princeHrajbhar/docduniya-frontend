"use client";

import { formatCalendarDate, localToday } from "@/core/format";
import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Spinner";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { humanize } from "@/core/format";
import { useMySchedulesQuery } from "../api";
import { ScheduleSummaryView } from "./ScheduleDetailModal";

/** A doctor's own schedules (read-only: the organization sets them). */
export function MySchedules() {
  const { data, isLoading, isError, error, refetch } = useMySchedulesQuery();
  const today = localToday();

  return (
    <>
      <PageHeader title="My schedule" description="Your hours at each organization. The organization that created a schedule manages it, so ask them to change it." />
      {isLoading ? (
        <div className="space-y-4"><Skeleton className="h-56" /><Skeleton className="h-56" /></div>
      ) : isError || !data ? (
        <Card><ErrorState error={error} onRetry={refetch} /></Card>
      ) : data.length === 0 ? (
        <Card><EmptyState icon="🗓️" title="No schedules yet" description="Once an organization you belong to sets your hours, they appear here and patients can book you." /></Card>
      ) : (
        <div className="space-y-6">
          {data.map((s) => {
            const timeOff = s.timeOff.filter((t) => t.endDate >= today).sort((a, b) => a.startDate.localeCompare(b.startDate));
            return (
              <Card key={s.id}>
                <CardHeader title={`${s.organization?.name ?? "Organization"} · ${s.name}`} actions={<Badge tone={s.status === "active" ? "green" : "amber"}>{humanize(s.status)}</Badge>} />
                <CardBody className="space-y-5">
                  <ScheduleSummaryView schedule={s} />
                  <div>
                    <h3 className="mb-2 text-sm font-semibold text-slate-900">Upcoming time off</h3>
                    {timeOff.length === 0 ? <p className="text-sm text-slate-500">None.</p> : (
                      <ul className="space-y-1 text-sm">
                        {timeOff.map((t) => <li key={t._id}>{formatCalendarDate(t.startDate)}{t.endDate !== t.startDate ? ` – ${formatCalendarDate(t.endDate)}` : ""}{t.reason ? ` · ${t.reason}` : ""}</li>)}
                      </ul>
                    )}
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
