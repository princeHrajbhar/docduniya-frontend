"use client";

import { useListAppointmentsQuery } from "@/modules/appointments/api";
import { useListDoctorMembershipsQuery } from "@/modules/memberships/api";
import { MembershipList } from "@/modules/memberships/MembershipList";
import { BuildingIcon, CalendarIcon, ShieldCheckIcon } from "@/shared/components/ui/icons";
import { QueryState } from "@/shared/ui/data";
import { Empty, label, Metric, Notice, PageHeading, Panel, Signal, SmallLink, WorkspaceLink } from "@/shared/ui/ui";
import { selectSession } from "@/modules/auth/session.slice";
import { useAppSelector } from "@/store/hooks";
import { useGetMyDoctorQuery } from "../api";
import type { DoctorProfile } from "../types";

export function DoctorDashboardScreen() {
  return <QueryState query={useGetMyDoctorQuery()}>{(profile) => <Overview profile={profile} />}</QueryState>;
}

function Overview({ profile }: { profile: DoctorProfile }) {
  const session = useAppSelector(selectSession);
  const memberships = useListDoctorMembershipsQuery({ status: "pending,active", limit: 100 }).data?.items ?? [];
  const upcoming = useListAppointmentsQuery({ side: "doctor", params: { when: "upcoming", status: "confirmed,checked_in,in_progress", limit: 1 } }).data?.total;
  const active = memberships.filter((m) => m.status === "active");
  const invitations = memberships.filter((m) => m.status === "pending" && m.initiatedBy === "organization");
  const certificate = profile.registrations.some((r) => r.certificate?.url);

  return (
    <div className="space-y-6">
      <PageHeading eyebrow="Doctor workspace" title={`Welcome, ${session?.name ?? profile.displayName}`} description={`${profile.primarySpecialization} · ${profile.doctorCode}`} />

      {profile.status !== "active" && <Notice tone="danger">Your profile is {profile.status}. {profile.statusReason}</Notice>}
      {profile.verificationStatus === "rejected" && <Notice tone="danger">Verification was rejected: {profile.verificationNotes}</Notice>}

      <div className="grid gap-4 lg:grid-cols-3">
        <WorkspaceLink href="/doctor/appointments" title="Appointments" description="Today's patients, check-ins, consultations, visit records and notes." icon={<CalendarIcon />} />
        <WorkspaceLink href="/doctor/organizations" title="Organizations" description="Join verified hospitals and clinics, answer invitations, or run your own." icon={<BuildingIcon />} />
        <WorkspaceLink href="/doctor/profile" title="Profile & Verification" description="Personal and professional details, council registration, degrees and admin verification." icon={<ShieldCheckIcon />} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Upcoming appointments" value={upcoming ?? "—"} detail="Confirmed visits" href="/doctor/appointments" />
        <Metric label="Verification" value={label(profile.verificationStatus)} detail="Decided by a platform admin" href="/doctor/profile" />
        <Metric label="Organizations" value={active.length} detail={`${invitations.length} invitations waiting`} href="/doctor/organizations" />
        <Metric label="Rating" value={profile.ratingSummary?.totalReviews ? profile.ratingSummary.averageRating.toFixed(1) : "—"} detail={`${profile.ratingSummary?.totalReviews ?? 0} reviews`} href="/doctor/reviews" />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel eyebrow="Getting verified" title="Credential checklist">
          <div className="space-y-3">
            <Signal title="Council registration with certificate" detail="Upload the certificate on your profile" status={certificate ? "Done" : "Missing"} />
            <Signal title="Qualification" detail={`${profile.qualifications.length} recorded`} status={profile.qualifications.length ? "Done" : "Missing"} />
            <Signal title="Terms and privacy policy" detail="Required before submitting" status={profile.agreements?.termsAcceptedAt && profile.agreements.privacyPolicyAcceptedAt ? "Done" : "Missing"} />
            <Signal title="Admin verification" detail={profile.verificationStatus === "verified" ? "You can join organizations and be booked" : "Submit from your profile"} status={profile.verificationStatus} />
            <div className="pt-2"><SmallLink href="/doctor/profile" primary>Open profile & verification</SmallLink></div>
          </div>
        </Panel>
        <Panel eyebrow="Two-way joining" title="Invitations for you">
          {invitations.length ? <MembershipList memberships={invitations} side="doctor" /> : (
            <Empty title="No invitations waiting" description="Invitations from verified organizations appear here." action={<SmallLink href="/doctor/organizations">Find an organization</SmallLink>} />
          )}
        </Panel>
      </div>
    </div>
  );
}
