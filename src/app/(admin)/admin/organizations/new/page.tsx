import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { CreateOrganizationForm } from "@/modules/organizations/components/CreateOrganizationForm";
import { RequireRole } from "@/modules/auth/guards/RequireRole";

export const metadata: Metadata = { title: "New organization" };

export default function AdminNewOrganizationRoute() {
  return (
    <RequireRole>
      <>
        <PageHeader title="New organization" description="Create an organization on behalf of a doctor who will own it." />
        <CreateOrganizationForm scope="admin" hrefBase="/admin/organizations" />
      </>
    </RequireRole>
  );
}
