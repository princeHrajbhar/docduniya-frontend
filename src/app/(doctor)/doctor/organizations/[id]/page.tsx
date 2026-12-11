import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OrganizationDetail } from "@/modules/organizations/components/OrganizationDetail";

export const metadata: Metadata = { title: "Organization" };

export default async function DoctorOrganizationRoute({ params }: PageProps<"/doctor/organizations/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f]{24}$/i.test(id)) notFound();
  return (
    <OrganizationDetail id={id} scope="mine" backHref="/doctor/organizations" />
  );
}
