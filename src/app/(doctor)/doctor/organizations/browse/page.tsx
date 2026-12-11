import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { BrowseOrganizations } from "@/modules/organizations/components/BrowseOrganizations";

export const metadata: Metadata = { title: "Join an organization" };

export default function DoctorBrowseOrganizationsRoute() {
  return (
    <>
      <PageHeader title="Join an organization" description="Find verified hospitals and clinics and ask to practise there." />
      <BrowseOrganizations hrefBase="/doctor/organizations/browse" />
    </>
  );
}
