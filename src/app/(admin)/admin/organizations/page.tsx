import type { Metadata } from "next";
import { AdminOrganizationsPage } from "@/modules/organizations/components/OrganizationListPages";
import { RequireRole } from "@/modules/auth/guards/RequireRole";

export const metadata: Metadata = { title: "Organizations" };

export default function AdminOrganizationsRoute() {
  return (
    <RequireRole>
      <AdminOrganizationsPage />
    </RequireRole>
  );
}
