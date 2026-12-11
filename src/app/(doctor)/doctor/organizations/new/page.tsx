import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { CreateOrganizationForm } from "@/modules/organizations/components/CreateOrganizationForm";

export const metadata: Metadata = { title: "New organization" };

export default function DoctorNewOrganizationRoute() {
  return (
    <>
      <PageHeader title="New organization" description="Add your clinic or hospital. You can add photos, departments and accreditations after it's created." />
      <CreateOrganizationForm scope="mine" hrefBase="/doctor/organizations" />
    </>
  );
}
