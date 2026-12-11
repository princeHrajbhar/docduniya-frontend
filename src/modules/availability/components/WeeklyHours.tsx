import { DAYS_OF_WEEK, DAY_SHORT, type DayOfWeek } from "../constants";

/** Compact week view: "Mon 09:00-13:00, 17:00-20:00". Days off are greyed out. */
export function WeeklyHours({ hours, compact }: { hours: Partial<Record<DayOfWeek, string[]>>; compact?: boolean }) {
  const working = DAYS_OF_WEEK.filter((d) => hours[d]?.length);
  if (working.length === 0) return <p className="text-sm text-slate-500">No weekly hours (dates only).</p>;
  if (compact) {
    return <p className="text-xs text-slate-600">{working.map((d) => `${DAY_SHORT[d]} ${hours[d]!.join(", ")}`).join(" · ")}</p>;
  }
  return (
    <ul className="grid gap-1 text-sm sm:grid-cols-2">
      {DAYS_OF_WEEK.map((d) => (
        <li key={d} className="flex gap-3">
          <span className="w-10 shrink-0 font-medium text-slate-700">{DAY_SHORT[d]}</span>
          <span className={hours[d]?.length ? "text-slate-900" : "text-slate-400"}>{hours[d]?.join(", ") || "Off"}</span>
        </li>
      ))}
    </ul>
  );
}
