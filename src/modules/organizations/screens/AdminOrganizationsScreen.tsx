"use client";

import { ACCOUNT_STATUSES, VERIFICATION_STATUSES } from "@/shared/lib/options";
import { ListScreen } from "@/shared/ui/data";
import { label, SmallLink, StatusBadge } from "@/shared/ui/ui";
import { useListOrganizationsQuery } from "../api";
import { ORGANIZATION_TYPES } from "../options";
import type { OrganizationSummary } from "../types";

export function AdminOrganizationsScreen() {
  return (
    <ListScreen<OrganizationSummary>
      eyebrow="Verification"
      title="Organizations"
      description="Verify hospitals and clinics. Verified organizations become visible to doctors and can invite them."
      panelTitle="Hospitals and clinics"
      useList={useListOrganizationsQuery}
      search="Search name, code, city or registration"
      filters={[
        { name: "verificationStatus", all: "Any verification", options: VERIFICATION_STATUSES },
        { name: "status", all: "Any status", options: ACCOUNT_STATUSES },
        { name: "type", all: "All types", options: ORGANIZATION_TYPES },
      ]}
      head={["Organization", "City", "Doctors", "Verification", "Status", ""]}
      empty="No organizations found"
      row={(o) => ({
        key: o.id,
        cells: [
          <span key="n"><span className="dd-text block font-bold">{o.name}</span><span className="dd-muted text-xs">{label(o.type)} · {o.owner.email}</span></span>,
          o.city ?? "—",
          o.activeDoctors,
          <StatusBadge key="v" value={o.verificationStatus} />,
          <StatusBadge key="s" value={o.status} />,
          <SmallLink key="m" href={`/admin/organizations/${o.id}`}>Review</SmallLink>,
        ],
      })}
    />
  );
}
