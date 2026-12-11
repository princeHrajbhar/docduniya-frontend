"use client";

import Link from "next/link";
import { useState } from "react";
import { isNotFound } from "@/core/api/errors";
import { humanize, localToday } from "@/core/format";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Spinner";
import { StatCard } from "@/components/ui/StatCard";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { VERIFICATION_TONE } from "../constants";
import { useAppointmentsQuery } from "@/modules/appointments/api";
import { AppointmentDetailModal } from "@/modules/appointments/components/AppointmentDetailModal";
import { AppointmentList } from "@/modules/appointments/components/AppointmentList";
import { useMyDoctorProfileQuery } from "../profile/api";
import { useReceivedReviewsQuery } from "../reviews/api";
import { Stars } from "../reviews/components/Stars";

export function DoctorOverview() {
  const profile = useMyDoctorProfileQuery();
  const [selected, setSelected] = useState<string | null>(null);
  const hasProfile = Boolean(profile.data);
  const today = useAppointmentsQuery({ perspective: "doctor", params: { date: localToday(), limit: 50 } }, { skip: !hasProfile, pollingInterval: 60_000, skipPollingIfUnfocused: true });
  const upcoming = useAppointmentsQuery({ perspective: "doctor", params: { when: "upcoming", status: "confirmed", limit: 5 } }, { skip: !hasProfile });
  const reviews = useReceivedReviewsQuery({ limit: 3 }, { skip: !hasProfile });

  if (profile.isLoading) return <Skeleton className="h-64" />;
  if (profile.isError && isNotFound(profile.error)) {
    return (
      <Card className="mx-auto max-w-xl">
        <EmptyState icon="🩺" title="Welcome to DocDuniya" description="Set up your doctor profile to start receiving appointments." action={<ButtonLink href="/doctor/profile">Create my profile</ButtonLink>} />
      </Card>
    );
  }
  if (profile.isError || !profile.data) return <Card><ErrorState error={profile.error} onRetry={profile.refetch} /></Card>;

  const p = profile.data;
  const todays = today.data?.items ?? [];
  const remaining = todays.filter((a) => ["confirmed", "checked_in", "in_progress"].includes(a.status)).length;
  const done = todays.filter((a) => a.status === "completed").length;

  return (
    <>
      <PageHeader eyebrow="Dashboard" title={`Hello, ${p.displayName}`} description={new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })} />

      {p.verificationStatus !== "verified" && (
        <Card className="mb-6 flex flex-col gap-3 border-amber-200 bg-amber-50/60 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-medium text-slate-900">Your profile is <Badge tone={VERIFICATION_TONE[p.verificationStatus]}>{humanize(p.verificationStatus)}</Badge></p>
            <p className="mt-1 text-sm text-slate-600">
              {p.verificationStatus === "under_review" ? "We're reviewing your documents." : `It's ${p.profileCompletion.percentage}% complete. Finish it and submit it for verification to appear in search.`}
            </p>
          </div>
          {p.verificationStatus !== "under_review" && <ButtonLink href="/doctor/profile" size="sm">Complete profile</ButtonLink>}
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Today's appointments" icon="📅" loading={today.isLoading} value={today.data?.pagination.total ?? "—"} href="/doctor/appointments" />
        <StatCard label="Still to see today" icon="⏳" loading={today.isLoading} value={remaining} hint={`${done} completed`} />
        <StatCard label="Average rating" icon="⭐" loading={reviews.isLoading} value={reviews.data ? reviews.data.summary.averageRating.toFixed(1) : "—"} hint={reviews.data ? `${reviews.data.summary.totalReviews} reviews` : undefined} href="/doctor/reviews" />
        <StatCard label="Profile completion" icon="🩺" value={`${p.profileCompletion.percentage}%`} href="/doctor/profile" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader title="Today's schedule" actions={<ButtonLink href="/doctor/appointments" variant="ghost" size="sm">All appointments</ButtonLink>} />
          {today.isLoading ? (
            <div className="space-y-2 p-5">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-14" />)}</div>
          ) : today.isError ? (
            <ErrorState error={today.error} onRetry={today.refetch} />
          ) : todays.length === 0 ? (
            <EmptyState icon="☕" title="No appointments today" />
          ) : (
            <AppointmentList items={todays} onSelect={setSelected} perspective="doctor" showDate={false} />
          )}
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Coming up" />
            {upcoming.isLoading ? (
              <div className="space-y-2 p-5">{[0, 1].map((i) => <Skeleton key={i} className="h-12" />)}</div>
            ) : (upcoming.data?.items.length ?? 0) === 0 ? (
              <EmptyState title="Nothing scheduled" className="py-8" />
            ) : (
              <AppointmentList items={upcoming.data!.items} onSelect={setSelected} perspective="doctor" />
            )}
          </Card>
          <Card>
            <CardHeader title="Latest reviews" actions={<ButtonLink href="/doctor/reviews" variant="ghost" size="sm">View all</ButtonLink>} />
            {reviews.isLoading ? (
              <div className="space-y-2 p-5"><Skeleton className="h-16" /><Skeleton className="h-16" /></div>
            ) : (reviews.data?.items.length ?? 0) === 0 ? (
              <EmptyState title="No reviews yet" className="py-8" />
            ) : (
              <ul className="divide-y divide-slate-100">
                {reviews.data!.items.map((r) => (
                  <li key={r.id}>
                    <Link href="/doctor/reviews" className="block px-5 py-3 hover:bg-slate-50 sm:px-6">
                      <span className="flex items-center justify-between gap-2"><Stars rating={r.rating} /><span className="text-xs text-slate-500">{r.reviewer.displayName}</span></span>
                      {r.comment && <span className="mt-1 line-clamp-2 block text-sm text-slate-600">{r.comment}</span>}
                      {!r.doctorReply && <span className="mt-1 block text-xs font-medium text-teal-700">Reply →</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
      <AppointmentDetailModal id={selected} perspective="doctor" onClose={() => setSelected(null)} />
    </>
  );
}
