"use client";

import { useState } from "react";
import { addDays, formatCalendarDate, formatTime, localToday } from "@/core/format";
import { Button } from "@/components/ui/Button";
import { cn } from "@/components/ui/cn";
import { Skeleton } from "@/components/ui/Spinner";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { useDoctorSlotsQuery, type Slot } from "../api";

const RANGE_DAYS = 7;

type Props = {
  doctorId: string;
  mode?: string;
  organizationId?: string;
  selected?: string | null;
  onSelect: (slot: Slot, organizationName?: string) => void;
  /** Slot to leave out (the appointment's current time when rescheduling). */
  exclude?: string;
};

/** Week-by-week free slots for one doctor, from GET /availability/doctors/:id/slots. */
export function SlotPicker({ doctorId, mode, organizationId, selected, onSelect, exclude }: Props) {
  const today = localToday();
  const [from, setFrom] = useState(today);
  const to = addDays(from, RANGE_DAYS - 1);
  const { data, isLoading, isFetching, isError, error, refetch } = useDoctorSlotsQuery({ doctorId, from, to, mode, organizationId });
  const [activeDay, setActiveDay] = useState<string | null>(null);

  const days = data?.days ?? [];
  const day = days.find((d) => d.date === activeDay) ?? days[0];
  const placeName = (id: string) => data?.organizations.find((o) => o.id === id)?.name;
  const slots = (day?.slots ?? []).filter((s) => s.start !== exclude);

  const move = (delta: number) => {
    setFrom((f) => addDays(f, delta));
    setActiveDay(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <Button size="sm" variant="secondary" onClick={() => move(-RANGE_DAYS)} disabled={from <= today || isFetching}>← Earlier</Button>
        <p className="text-sm font-medium text-slate-700">{formatCalendarDate(from, { day: "numeric", month: "short" })} – {formatCalendarDate(to, { day: "numeric", month: "short" })}</p>
        <Button size="sm" variant="secondary" onClick={() => move(RANGE_DAYS)} disabled={isFetching}>Later →</Button>
      </div>

      {isLoading ? (
        <div className="space-y-2"><Skeleton className="h-10" /><Skeleton className="h-24" /></div>
      ) : isError || !data ? (
        <ErrorState error={error} onRetry={refetch} title="Couldn't load free times" />
      ) : days.length === 0 ? (
        <EmptyState icon="🗓️" title="No free times this week" description="Try the next week." className="py-8" />
      ) : (
        <div className={cn("space-y-4", isFetching && "opacity-60")}>
          <div role="tablist" aria-label="Day" className="flex gap-2 overflow-x-auto pb-1">
            {days.map((d) => (
              <button
                key={d.date}
                type="button"
                role="tab"
                aria-selected={d.date === day?.date}
                onClick={() => setActiveDay(d.date)}
                className={cn(
                  "shrink-0 rounded-xl border px-3 py-2 text-center text-sm transition",
                  d.date === day?.date ? "border-teal-600 bg-teal-50 text-teal-800" : "border-slate-200 bg-white text-slate-700 hover:border-slate-300",
                )}
              >
                <span className="block font-semibold">{formatCalendarDate(d.date, { weekday: "short" })}</span>
                <span className="block text-xs">{formatCalendarDate(d.date, { day: "numeric", month: "short" })}</span>
                <span className="block text-[11px] text-slate-500">{d.slots.length} free</span>
              </button>
            ))}
          </div>
          {slots.length === 0 ? (
            <p className="text-sm text-slate-500">No other free times on this day.</p>
          ) : (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
              {slots.map((slot) => (
                <button
                  key={`${slot.start}-${slot.organizationId}`}
                  type="button"
                  onClick={() => onSelect(slot, placeName(slot.organizationId))}
                  aria-pressed={selected === slot.start}
                  title={[placeName(slot.organizationId), slot.remaining > 1 ? `${slot.remaining} places left` : null].filter(Boolean).join(" · ")}
                  className={cn(
                    "rounded-lg border px-2 py-2 text-sm font-medium transition",
                    selected === slot.start ? "border-teal-600 bg-teal-600 text-white" : "border-slate-200 bg-white text-slate-800 hover:border-teal-400",
                  )}
                >
                  {formatTime(slot.start)}
                </button>
              ))}
            </div>
          )}
          {data.organizations.length > 1 && <p className="text-xs text-slate-500">Hover a time to see where it is.</p>}
        </div>
      )}
    </div>
  );
}
