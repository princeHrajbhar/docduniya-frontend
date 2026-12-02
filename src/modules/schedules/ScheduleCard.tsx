import type { ReactNode } from "react";
import { formatDate, label, StatusBadge } from "@/shared/ui/ui";
import type { Schedule } from "./api";

export function ScheduleCard({ schedule: s, title, children }: { schedule: Schedule; title: string; children?: ReactNode }) {
  return (
    <li className="dd-surface-muted space-y-3 rounded-2xl border p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="dd-text text-sm font-bold">{title}</p>
          <p className="dd-muted mt-1 text-xs">
            {s.consultationModes.map(label).join(", ")} · {s.slotDurationMinutes} min · {s.maxPatientsPerSlot} per slot · from {formatDate(s.effectiveFrom)}
            {s.effectiveUntil && ` until ${formatDate(s.effectiveUntil)}`}
          </p>
        </div>
        <StatusBadge value={s.status} />
      </div>
      <ul className="dd-text-secondary grid gap-1 text-xs sm:grid-cols-2">
        {Object.entries(s.weeklyHours).map(([day, hours]) => <li key={day}><strong>{label(day)}</strong> {hours.join(", ")}</li>)}
      </ul>
      {children}
    </li>
  );
}
