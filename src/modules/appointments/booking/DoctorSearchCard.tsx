"use client";

import Link from "next/link";
import { formatCalendarDate, formatMoney, formatTime, humanize } from "@/core/format";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { DoctorSearchResult } from "../api";

export function bookingHref(d: Pick<DoctorSearchResult, "id" | "displayName" | "primarySpecialization">, extra: Record<string, string | undefined> = {}) {
  const q = new URLSearchParams({ name: d.displayName, specialization: d.primarySpecialization });
  for (const [k, v] of Object.entries(extra)) if (v) q.set(k, v);
  return `/patient/book/${d.id}?${q}`;
}

/** One search result: who, where, price and the next free time. */
export function DoctorSearchCard({ doctor: d, mode, onQuickBook, href }: { doctor: DoctorSearchResult; mode?: string; onQuickBook?: () => void; href?: string }) {
  const next = d.nextAvailableSlot;
  const link = href ?? bookingHref(d, { mode });
  return (
    <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex min-w-0 gap-4">
        <Avatar name={d.displayName} src={d.profilePhotoUrl} size="lg" />
        <div className="min-w-0">
          <Link href={link} className="text-base font-semibold text-slate-900 hover:text-teal-700">{d.displayName}</Link>
          <p className="text-sm text-slate-600">{[d.primarySpecialization, ...d.additionalSpecializations.slice(0, 2)].join(", ")}</p>
          <p className="mt-1 text-xs text-slate-500">
            {[d.yearsOfExperience != null ? `${d.yearsOfExperience} yrs experience` : null, d.languagesSpoken.length ? d.languagesSpoken.join(", ") : null].filter(Boolean).join(" · ")}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {d.totalReviews > 0 && <Badge tone="amber">★ {d.averageRating.toFixed(1)} · {d.totalReviews} reviews</Badge>}
            {d.organizations.slice(0, 2).map((o) => <Badge key={o.id}>{o.name}{o.city ? `, ${o.city}` : ""}</Badge>)}
          </div>
        </div>
      </div>
      <div className="flex shrink-0 flex-col gap-2 sm:items-end sm:text-right">
        {d.consultationFee && <p className="text-sm text-slate-700"><span className="text-lg font-semibold text-slate-900">{formatMoney(d.consultationFee.amount, d.consultationFee.currency)}</span> · {humanize(d.consultationFee.mode)}</p>}
        {next ? (
          <p className="text-xs text-emerald-700">Next free: {formatCalendarDate(next.date, { weekday: "short", day: "numeric", month: "short" })}, {formatTime(next.start)}{d.freeSlotsInRange > 1 ? ` · ${d.freeSlotsInRange} slots this week` : ""}</p>
        ) : (
          <p className="text-xs text-slate-500">No free slots this week</p>
        )}
        <div className="flex gap-2">
          {next && onQuickBook && <Button size="sm" variant="secondary" onClick={onQuickBook}>Book {formatTime(next.start)}</Button>}
          <ButtonLink size="sm" href={link}>See all times</ButtonLink>
        </div>
      </div>
    </Card>
  );
}
