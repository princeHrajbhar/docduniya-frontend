"use client";

import { formatCalendarDate, formatTime } from "@/core/format";
import type { SuggestedSlot } from "../api";

/** Alternative times the backend offered after a slot was taken. */
export function SuggestedSlots({ slots, onPick, busy }: { slots: SuggestedSlot[]; onPick: (s: SuggestedSlot) => void; busy?: boolean }) {
  if (!slots.length) return null;
  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
      <p className="text-sm font-medium text-amber-900">That time was just taken. These are close by:</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {slots.map((s) => (
          <button key={s.start} type="button" disabled={busy} onClick={() => onPick(s)} className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-sm font-medium text-amber-900 hover:bg-amber-100 disabled:opacity-60">
            {formatCalendarDate(s.date, { weekday: "short", day: "numeric", month: "short" })} · {formatTime(s.start)}
          </button>
        ))}
      </div>
    </div>
  );
}
