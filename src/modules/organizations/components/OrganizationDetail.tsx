"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { humanize } from "@/core/format";
import { useApiAction } from "@/core/notifications/useApiAction";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Icon } from "@/components/ui/Icon";
import { Skeleton } from "@/components/ui/Spinner";
import { ErrorState } from "@/components/ui/States";
import { Tabs } from "@/components/ui/Tabs";
import { AppointmentsBoard } from "@/modules/appointments/components/AppointmentsBoard";
import { ScheduleList } from "@/modules/availability/components/ScheduleList";
import { InviteDoctorModal } from "@/modules/memberships/components/InviteDoctorModal";
import { MembershipList } from "@/modules/memberships/components/MembershipList";
import type { OrganizationScope } from "../constants";
import { useDeleteOrganizationMutation, useOrganizationQuery, type Organization } from "../api";
import { OrganizationBadges } from "./OrganizationBadges";
import { OrganizationMedia } from "./OrganizationMedia";
import { OrganizationSections } from "./OrganizationSections";
import { OrganizationVerification } from "./OrganizationVerification";

type Tab = "details" | "media" | "verification" | "doctors" | "schedules" | "appointments";
const TABS = [
  { value: "details", label: "Details" },
  { value: "media", label: "Photos" },
  { value: "verification", label: "Verification" },
  { value: "doctors", label: "Doctors" },
  { value: "schedules", label: "Schedules" },
  { value: "appointments", label: "Appointments" },
] as const;

/** Full management of one organization: owner (scope "mine") or admin (scope "admin"). */
export function OrganizationDetail({ id, scope, backHref }: { id: string; scope: OrganizationScope; backHref: string }) {
  const { data, isLoading, isError, error, refetch } = useOrganizationQuery({ scope, id });
  if (isLoading) return <div className="space-y-4"><Skeleton className="h-28" /><Skeleton className="h-96" /></div>;
  if (isError || !data) return <Card><ErrorState error={error} onRetry={refetch} /></Card>;
  return <Loaded organization={data} scope={scope} backHref={backHref} />;
}

function Loaded({ organization: o, scope, backHref }: { organization: Organization; scope: OrganizationScope; backHref: string }) {
  const router = useRouter();
  const run = useApiAction();
  const [remove, removing] = useDeleteOrganizationMutation();
  const [tab, setTab] = useState<Tab>("details");
  const [inviting, setInviting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const side = scope === "admin" ? "admin" : "organization";
  const owner = typeof o.ownerUserId === "object" ? o.ownerUserId.email : undefined;

  return (
    <>
      <Link href={backHref} className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-slate-900">← Organizations</Link>
      <Card className="mb-6 p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar name={o.name} src={o.logo?.url} size="lg" />
            <div>
              <h1 className="text-xl font-semibold text-slate-900">{o.name}</h1>
              <p className="text-sm text-slate-500"><span className="font-mono">{o.organizationCode}</span> · {humanize(o.type)} · {o.address.city} · {o.stats?.activeDoctors ?? 0} doctors{owner ? ` · owner ${owner}` : ""}</p>
              <div className="mt-2"><OrganizationBadges verificationStatus={o.verificationStatus} status={o.status} isListed={o.isListed} /></div>
            </div>
          </div>
          <Button variant="danger-outline" size="sm" icon={<Icon name="trash" className="h-4 w-4" />} onClick={() => setConfirmDelete(true)}>Delete</Button>
        </div>
      </Card>

      <div className="mb-6"><Tabs label="Organization sections" items={TABS} value={tab} onChange={setTab} /></div>

      {tab === "details" && <OrganizationSections organization={o} scope={scope} />}
      {tab === "media" && <OrganizationMedia organization={o} scope={scope} />}
      {tab === "verification" && <OrganizationVerification organization={o} scope={scope} />}
      {tab === "doctors" && (
        <Card>
          <MembershipList side={side} organizationId={o.id} toolbar={scope === "mine" ? <Button size="sm" icon={<Icon name="userPlus" className="h-4 w-4" />} onClick={() => setInviting(true)}>Invite doctor</Button> : undefined} />
        </Card>
      )}
      {tab === "schedules" && <Card><ScheduleList side={side} organizationId={o.id} canCreate /></Card>}
      {tab === "appointments" && <AppointmentsBoard perspective={scope === "admin" ? "admin" : "organization"} scope={{ organizationId: o.id }} />}

      {scope === "mine" && <InviteDoctorModal organizationId={o.id} open={inviting} onClose={() => setInviting(false)} />}
      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title={`Delete ${o.name}?`}
        description="This removes the organization, its memberships, schedules and files. Appointments already booked keep their history. This can't be undone."
        confirmLabel="Delete organization"
        confirmText={o.name}
        loading={removing.isLoading}
        onConfirm={async () => {
          const ok = await run(() => remove({ scope, id: o.id }).unwrap(), { success: "Organization deleted" });
          if (ok !== undefined) router.replace(backHref);
        }}
      />
    </>
  );
}
