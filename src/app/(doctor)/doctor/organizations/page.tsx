import type { Metadata } from "next";
import { MyOrganizationsPage } from "@/modules/organizations/components/OrganizationListPages";

export const metadata: Metadata = { title: "My organizations" };

export default function DoctorOrganizationsRoute() {
  return (
    <MyOrganizationsPage />
  );
}
