import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OrganizationDetail } from "@/modules/organizations/components/OrganizationDetail";
import { RequireRole } from "@/modules/auth/guards/RequireRole";

export const metadata: Metadata = { title: "Organization" };

export default async function AdminOrganizationRoute({ params }: PageProps<"/admin/organizations/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f]{24}$/i.test(id)) notFound();
  return (
    <RequireRole>
      <OrganizationDetail id={id} scope="admin" backHref="/admin/organizations" />
    </RequireRole>
  );
}
