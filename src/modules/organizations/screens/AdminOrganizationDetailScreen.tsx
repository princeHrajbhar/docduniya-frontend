"use client";

import { useParams } from "next/navigation";
import { DecisionPanels } from "@/modules/admin/DecisionPanels";
import { useListAllMembershipsQuery } from "@/modules/memberships/api";
import { MembershipList } from "@/modules/memberships/MembershipList";
import { OrganizationSchedules } from "@/modules/schedules/OrganizationSchedules";
import { QueryState } from "@/shared/ui/data";
import { Details, ExternalFile, label, Notice, PageHeading, Panel, SmallLink } from "@/shared/ui/ui";
import { useChangeOrganizationStatusMutation, useDecideOrganizationMutation, useGetOrganizationQuery } from "../api";
import type { Organization } from "../types";

export function AdminOrganizationDetailScreen() {
  const { id } = useParams<{ id: string }>();
  return <QueryState query={useGetOrganizationQuery(id)}>{(organization) => <Review organization={organization} />}</QueryState>;
}

function Review({ organization: o }: { organization: Organization }) {
  const memberships = useListAllMembershipsQuery({ organizationId: o.id, limit: 100 });
  const [decide] = useDecideOrganizationMutation();
  const [changeStatus] = useChangeOrganizationStatusMutation();
  return (
    <div className="space-y-6">
      <PageHeading eyebrow={o.organizationCode} title={o.name} description={label(o.type)} action={<SmallLink href="/admin/organizations">All organizations</SmallLink>} />
      {o.statusReason && <Notice tone="danger">{o.statusReason}</Notice>}
      <Panel title="Organization details">
        <Details items={[
          ["Phone", o.phone],
          ["Email", o.email],
          ["Address", [o.address.line1, o.address.city, o.address.state, o.address.postalCode].filter(Boolean).join(", ")],
          ["Registration number", o.registration?.establishmentRegistrationNumber],
          ["Authority", o.registration?.registrationAuthority],
          ["Certificate", <ExternalFile key="c" url={o.registration?.certificate?.url}>View certificate</ExternalFile>],
          ["Specialties", o.specialties.join(", ")],
          ["Listed", o.isListed ? "Yes" : "No"],
        ]} />
      </Panel>
      <DecisionPanels verification={o.verificationStatus} status={o.status} decide={(body) => decide({ id: o.id, body }).unwrap()} changeStatus={(body) => changeStatus({ id: o.id, body }).unwrap()} />
      <Panel eyebrow="Membership" title="Doctors, requests and invitations">
        <QueryState query={memberships}>{({ items }) => <MembershipList memberships={items} side="admin" empty="No doctors linked yet" />}</QueryState>
      </Panel>
      <OrganizationSchedules organizationId={o.id} />
    </div>
  );
}
