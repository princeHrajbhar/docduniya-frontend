"use client";

import { useListAppointmentsQuery } from "@/modules/appointments/api";
import { selectSession } from "@/modules/auth/session.slice";
import { useListDoctorsQuery } from "@/modules/doctors/api";
import { useListOrganizationsQuery } from "@/modules/organizations/api";
import { useListPatientsQuery } from "@/modules/patients/api";
import { useListUsersQuery } from "@/modules/users/api";
import { BuildingIcon, HeartPulseIcon, ShieldCheckIcon, StethoscopeIcon, UsersIcon } from "@/shared/components/ui/icons";
import { Metric, PageHeading, Panel, Signal, SmallLink, WorkspaceLink } from "@/shared/ui/ui";
import { useAppSelector } from "@/store/hooks";

const ONE = { limit: 1 };

export function AdminOverviewScreen() {
  const session = useAppSelector(selectSession);
  const platform = session?.accountRole === "admin" || session?.accountRole === "super-admin";
  const users = session?.accountRole === "super-admin" || Boolean(session?.permissions?.includes("users.manage"));
  const skip = { skip: !platform };

  const accounts = useListUsersQuery(ONE, { skip: !users }).data?.total;
  const doctors = useListDoctorsQuery(ONE, skip).data?.total;
  const doctorQueue = useListDoctorsQuery({ ...ONE, verificationStatus: "under_review" }, skip).data?.total;
  const organizations = useListOrganizationsQuery(ONE, skip).data?.total;
  const organizationQueue = useListOrganizationsQuery({ ...ONE, verificationStatus: "under_review" }, skip).data?.total;
  const patients = useListPatientsQuery(ONE, skip).data?.total;
  const attention = useListAppointmentsQuery({ side: "admin", params: { ...ONE, needsAttention: true } }, skip).data?.total;

  const show = (value?: number) => value ?? "—";
  const signal = (value?: number) => (value ? "Needs review" : "Clear");

  return (
    <div className="space-y-6">
      <PageHeading eyebrow="Admin workspace" title="Platform overview" description="Verification queues, accounts and the health of the DocDuniya network." />
      {platform && (
        <div className="grid gap-4 lg:grid-cols-3">
          <WorkspaceLink href="/admin/doctors" title="Doctor Verification" description="Review registrations, degrees and certificates, then verify, reject or suspend doctors." icon={<StethoscopeIcon />} />
          <WorkspaceLink href="/admin/organizations" title="Organization Verification" description="Check establishment registrations, manage members and doctor schedules." icon={<BuildingIcon />} />
          <WorkspaceLink href="/admin/patients" title="Patient Management" description="Patient profiles, appointments, medical records and doctor reviews." icon={<HeartPulseIcon />} />
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Total doctors" value={show(doctors)} detail={`${doctorQueue ?? 0} awaiting review`} />
        <Metric label="Organizations" value={show(organizations)} detail={`${organizationQueue ?? 0} awaiting review`} />
        <Metric label="Patients" value={show(patients)} detail="Patient profiles" />
        <Metric label="Users" value={show(accounts)} detail="Registered accounts" />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel eyebrow="Verification dashboard" title="Review queue signals">
          <div className="space-y-3">
            <Signal title="Doctors awaiting verification" detail={`Current value: ${show(doctorQueue)}`} status={signal(doctorQueue)} />
            <Signal title="Organizations awaiting verification" detail={`Current value: ${show(organizationQueue)}`} status={signal(organizationQueue)} />
            <Signal title="Appointments needing attention" detail={`Current value: ${show(attention)}`} status={signal(attention)} />
            {platform && (
              <div className="flex flex-wrap gap-3 pt-2">
                <SmallLink href="/admin/doctors?verificationStatus=under_review" primary>Open doctor queue</SmallLink>
                <SmallLink href="/admin/organizations?verificationStatus=under_review">Open organization queue</SmallLink>
                <SmallLink href="/admin/appointments?needsAttention=true">Appointments to fix</SmallLink>
              </div>
            )}
          </div>
        </Panel>
        <Panel eyebrow="Administration" title="How verification works">
          <div className="space-y-4">
            <div className="dd-surface-muted flex gap-3 rounded-2xl border p-4">
              <ShieldCheckIcon className="dd-accent h-5 w-5 shrink-0" />
              <div>
                <p className="dd-text font-black">Doctors join only after verification</p>
                <p className="dd-muted mt-1 text-xs leading-5">A membership needs a verified doctor and acceptance from both sides. Patients can book verified doctors at verified organizations.</p>
              </div>
            </div>
            <div className="dd-surface-muted flex gap-3 rounded-2xl border p-4">
              <UsersIcon className="dd-accent h-5 w-5 shrink-0" />
              <div>
                <p className="dd-text font-black">General administration stays focused</p>
                <p className="dd-muted mt-1 text-xs leading-5">Use this dashboard for accounts, access, media and security.</p>
                {users && <div className="mt-3"><SmallLink href="/admin/users">Manage users</SmallLink></div>}
              </div>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}
