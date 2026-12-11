import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OrganizationPublicView } from "@/modules/organizations/components/OrganizationPublicView";

export const metadata: Metadata = { title: "Organization" };

export default async function DoctorBrowseOrganizationRoute({ params }: PageProps<"/doctor/organizations/browse/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f]{24}$/i.test(id)) notFound();
  return (
    <OrganizationPublicView id={id} backHref="/doctor/organizations/browse" manageHref="/doctor/organizations" />
  );
}
