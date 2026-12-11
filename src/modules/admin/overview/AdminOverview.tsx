"use client";

import Link from "next/link";
import { CLINICAL_ADMIN_ROLES, PERMISSIONS, type Permission } from "@/core/auth/types";
import { formatDate, localToday, timeAgo } from "@/core/format";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { Icon, type IconName } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Spinner";
import { StatCard } from "@/components/ui/StatCard";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { useAppointmentsQuery } from "@/modules/appointments/api";
import { useCurrentUser, useHasRole, usePermission } from "@/modules/auth/hooks/useCurrentUser";
import { useAdminOrganizationsQuery } from "@/modules/organizations/api";
import { useAdminDoctorsQuery } from "../doctors/api";
import { useAdminPatientsQuery } from "../patients/api";
import { useFilesQuery } from "../files/api";
import { useRolesQuery } from "../roles/api";
import { isBlockActive, useIpBlocksQuery } from "../security/api";
import { useUsersQuery } from "../users/api";
import { RoleBadge } from "../users/components/RoleBadge";

/* Each widget runs its own query only when the signed-in admin holds the permission, so a
   restricted admin never triggers 403s and the backend isn't asked for data nobody sees. */

function UserStats() {
  const all = useUsersQuery({ page: 1, limit: 1 });
  const unverified = useUsersQuery({ page: 1, limit: 1, isVerified: "false" });
  return (
    <>
      <StatCard label="Total users" icon="👥" href="/admin/users" loading={all.isLoading} value={all.data?.pagination.total.toLocaleString() ?? "—"} />
      <StatCard label="Unverified accounts" icon="✉️" href="/admin/users" loading={unverified.isLoading} value={unverified.data?.pagination.total.toLocaleString() ?? "—"} hint="Haven't confirmed their email" />
    </>
  );
}

function RoleStats() {
  const { data, isLoading } = useRolesQuery();
  return <StatCard label="Roles" icon="🔑" href="/admin/roles" loading={isLoading} value={data?.roles.length ?? "—"} hint={data ? `${data.roles.filter((r) => !r.isSystem).length} custom` : undefined} />;
}

function SecurityStats() {
  const { data, isLoading } = useIpBlocksQuery();
  return <StatCard label="Active IP blocks" icon="🛡️" href="/admin/security" loading={isLoading} value={data ? data.filter(isBlockActive).length : "—"} hint={data ? `${data.length} total` : undefined} />;
}

function FileStats() {
  const { data, isLoading } = useFilesQuery({ page: 1, limit: 1 });
  return <StatCard label="Stored files" icon="🗂️" href="/admin/files" loading={isLoading} value={data?.pagination.total.toLocaleString() ?? "—"} />;
}

/** Admin & super-admin only: the backend restricts these endpoints by exact role. */
function ClinicalStats() {
  const today = useAppointmentsQuery({ perspective: "admin", params: { page: 1, limit: 1, date: localToday() } });
  const attention = useAppointmentsQuery({ perspective: "admin", params: { page: 1, limit: 1, when: "upcoming", needsAttention: "true" } });
  const doctors = useAdminDoctorsQuery({ page: 1, limit: 1, verificationStatus: "under_review" });
  const orgs = useAdminOrganizationsQuery({ page: 1, limit: 1, verificationStatus: "under_review" });
  const patients = useAdminPatientsQuery({ page: 1, limit: 1 });
  const total = (q: { data?: { pagination: { total: number } } }) => q.data?.pagination.total.toLocaleString() ?? "—";
  return (
    <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
      <StatCard label="Appointments today" icon="📅" href="/admin/appointments" loading={today.isLoading} value={total(today)} />
      <StatCard label="Need attention" icon="⚠️" href="/admin/appointments" loading={attention.isLoading} value={total(attention)} hint="Upcoming bookings hit by schedule changes" />
      <StatCard label="Doctors to verify" icon="🩺" href="/admin/doctors" loading={doctors.isLoading} value={total(doctors)} hint="Submitted for review" />
      <StatCard label="Organizations to verify" icon="🏥" href="/admin/organizations" loading={orgs.isLoading} value={total(orgs)} hint="Submitted for review" />
      <StatCard label="Patients" icon="🧑" href="/admin/patients" loading={patients.isLoading} value={total(patients)} />
    </div>
  );
}

function RecentUsers() {
  const { data, isLoading, isError, error, refetch } = useUsersQuery({ page: 1, limit: 6 });
  return (
    <Card>
      <CardHeader title="Newest accounts" actions={<ButtonLink href="/admin/users" variant="ghost" size="sm">View all</ButtonLink>} />
      {isLoading ? (
        <div className="space-y-3 p-5">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-10" />)}</div>
      ) : isError || !data ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : data.items.length === 0 ? (
        <EmptyState title="No users yet" />
      ) : (
        <ul className="divide-y divide-slate-100">
          {data.items.map((u) => (
            <li key={u.id}>
              <Link href={`/admin/users/${u.id}`} className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-slate-50 sm:px-6">
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-slate-900">{u.email}</span>
                  <span className="text-xs text-slate-500" title={formatDate(u.createdAt)}>Joined {timeAgo(u.createdAt)}</span>
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  {!u.isVerified && <Badge tone="amber">Unverified</Badge>}
                  <RoleBadge role={u.role} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

const QUICK_LINKS: { href: string; label: string; description: string; icon: IconName; permission: Permission }[] = [
  { href: "/admin/users", label: "Manage users", description: "Create accounts, reset access, end sessions", icon: "users", permission: PERMISSIONS.USERS_MANAGE },
  { href: "/admin/files", label: "File manager", description: "Upload and describe platform files", icon: "folder", permission: PERMISSIONS.FILES_MANAGE },
  { href: "/admin/roles", label: "Roles & permissions", description: "Decide who can do what", icon: "key", permission: PERMISSIONS.ROLES_MANAGE },
  { href: "/admin/security", label: "Security", description: "Block IPs, check lockouts", icon: "shield", permission: PERMISSIONS.SECURITY_MANAGE },
];

export function AdminOverview() {
  const user = useCurrentUser();
  const allowed: Record<string, boolean> = {
    [PERMISSIONS.USERS_MANAGE]: usePermission(PERMISSIONS.USERS_MANAGE),
    [PERMISSIONS.ROLES_MANAGE]: usePermission(PERMISSIONS.ROLES_MANAGE),
    [PERMISSIONS.SECURITY_MANAGE]: usePermission(PERMISSIONS.SECURITY_MANAGE),
    [PERMISSIONS.FILES_MANAGE]: usePermission(PERMISSIONS.FILES_MANAGE),
  };
  const canUsers = allowed[PERMISSIONS.USERS_MANAGE];
  const canRoles = allowed[PERMISSIONS.ROLES_MANAGE];
  const canSecurity = allowed[PERMISSIONS.SECURITY_MANAGE];
  const canFiles = allowed[PERMISSIONS.FILES_MANAGE];
  const links = QUICK_LINKS.filter((l) => allowed[l.permission]);
  const clinical = useHasRole(CLINICAL_ADMIN_ROLES);
  const anyStats = canUsers || canRoles || canSecurity || canFiles;

  return (
    <>
      <PageHeader eyebrow="Overview" title={`Welcome back${user ? `, ${user.email.split("@")[0]}` : ""}`} description="Here's what's happening on DocDuniya." />

      {clinical && <ClinicalStats />}

      {anyStats ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {canUsers && <UserStats />}
          {canRoles && <RoleStats />}
          {canSecurity && <SecurityStats />}
          {canFiles && <FileStats />}
        </div>
      ) : clinical ? null : (
        <Card className="p-2">
          <EmptyState icon="👋" title="Your account has no admin sections yet" description="Ask a super-admin to give your role the permissions you need." />
        </Card>
      )}

      {(canUsers || links.length > 0) && (
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          {canUsers ? <RecentUsers /> : <div className="hidden lg:block" />}
          {links.length > 0 && (
            <Card>
              <CardHeader title="Quick actions" />
              <ul className="divide-y divide-slate-100">
                {links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="flex items-center gap-4 px-5 py-4 hover:bg-slate-50 sm:px-6">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700"><Icon name={l.icon} className="h-5 w-5" /></span>
                      <span className="min-w-0">
                        <span className="block text-sm font-medium text-slate-900">{l.label}</span>
                        <span className="block text-xs text-slate-500">{l.description}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      )}
    </>
  );
}
