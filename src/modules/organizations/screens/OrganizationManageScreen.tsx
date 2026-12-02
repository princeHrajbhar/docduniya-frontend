"use client";

import { useParams, useRouter } from "next/navigation";
import { MembershipList } from "@/modules/memberships/MembershipList";
import { useListOrganizationMembershipsQuery } from "@/modules/memberships/api";
import { InviteDoctors } from "@/modules/memberships/InviteDoctors";
import { OrganizationSchedules } from "@/modules/schedules/OrganizationSchedules";
import { QueryState } from "@/shared/ui/data";
import { ActionButton, ActionForm, Checkbox, Input } from "@/shared/ui/forms";
import { ExternalFile, label, Metric, Notice, PageHeading, Panel, SmallLink, StatusBadge } from "@/shared/ui/ui";
import { useDeleteOrganizationMutation, useGetMyOrganizationQuery, useSubmitOrganizationMutation, useUpdateOrganizationMutation, useUploadOrganizationCertificateMutation } from "../api";
import { OrganizationFields } from "../fields";
import { organizationBody } from "../mappers";
import type { Organization } from "../types";

export function OrganizationManageScreen() {
  const { id } = useParams<{ id: string }>();
  return <QueryState query={useGetMyOrganizationQuery(id)}>{(organization) => <Manage organization={organization} />}</QueryState>;
}

function Manage({ organization: o }: { organization: Organization }) {
  const router = useRouter();
  const memberships = useListOrganizationMembershipsQuery({ organizationId: o.id, status: "pending,active", limit: 100 }).data?.items ?? [];
  const [update] = useUpdateOrganizationMutation();
  const [upload] = useUploadOrganizationCertificateMutation();
  const [submit] = useSubmitOrganizationMutation();
  const [remove] = useDeleteOrganizationMutation();
  const verified = o.verificationStatus === "verified" && o.status === "active";
  const pending = memberships.filter((m) => m.status === "pending");
  const members = memberships.filter((m) => m.status === "active");

  return (
    <div className="space-y-6">
      <PageHeading eyebrow={o.organizationCode} title={o.name} description={`${label(o.type)} · ${o.address.city}`} action={<SmallLink href="/doctor/organizations">All organizations</SmallLink>} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Metric label="Verification" value={label(o.verificationStatus)} />
        <Metric label="Doctors" value={members.length} detail={`${pending.length} waiting for an answer`} />
        <Metric label="Listing" value={o.isListed ? "Listed" : "Hidden"} detail="Doctors can only find listed organizations" />
      </div>
      {o.status !== "active" && <Notice tone="danger">This organization is {o.status}. {o.statusReason}</Notice>}
      {o.verificationNotes && <Notice>Admin note: {o.verificationNotes}</Notice>}

      <Panel eyebrow="Verification" title="Registration certificate">
        <p className="mb-4"><ExternalFile url={o.registration?.certificate?.url}>View current certificate</ExternalFile></p>
        <ActionForm submit="Upload certificate" success="Certificate uploaded." tone="secondary" resetOnSuccess className="mb-4 max-w-md" onSubmit={(form) => upload({ id: o.id, form }).unwrap()}>
          <Input name="file" title="Image or PDF (max 10 MB)" type="file" accept="image/*,application/pdf" required />
        </ActionForm>
        {(o.verificationStatus === "pending" || o.verificationStatus === "rejected") && <ActionButton tone="primary" action={() => submit(o.id).unwrap()}>Submit for admin verification</ActionButton>}
      </Panel>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel eyebrow="Waiting" title="Join requests and invitations">
          <MembershipList memberships={pending} side="organization" empty="Nothing waiting" />
        </Panel>
        <Panel eyebrow="Team" title="Member doctors">
          <MembershipList memberships={members} side="organization" empty="No doctors yet" />
        </Panel>
      </div>

      <Panel eyebrow="Add doctors" title="Invite a verified doctor" id="invite">
        {verified ? <InviteDoctors organizationId={o.id} /> : <Notice>You can invite doctors once this organization is verified by an admin.</Notice>}
      </Panel>

      <OrganizationSchedules organizationId={o.id} members={members} />

      <Panel eyebrow="Settings" title="Organization details" action={<StatusBadge value={o.status} />}>
        <ActionForm submit="Save changes" success="Organization saved." onSubmit={(form) => update({ id: o.id, body: { ...organizationBody(form, true), isAcceptingJoinRequests: form.get("isAcceptingJoinRequests") === "on" } }).unwrap()}>
          <p className="dd-muted text-sm">Changing the name, type, address or registration details sends the organization back for verification.</p>
          <OrganizationFields organization={o} />
          <Checkbox name="isAcceptingJoinRequests" title="Accept join requests from doctors" defaultChecked={o.isAcceptingJoinRequests} />
        </ActionForm>
        <div className="mt-6">
          <ActionButton tone="danger" confirm="Confirm: delete this organization" action={async () => { await remove(o.id).unwrap(); router.push("/doctor/organizations"); }}>Delete organization</ActionButton>
        </div>
      </Panel>
    </div>
  );
}
