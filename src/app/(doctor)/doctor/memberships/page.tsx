import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { MembershipList } from "@/modules/memberships/components/MembershipList";

export const metadata: Metadata = { title: "Memberships" };

export default function DoctorMembershipsRoute() {
  return (
    <>
      <PageHeader title="Where I practise" description="Organizations you work with, invitations waiting for you and requests you've sent." />
      <Card><MembershipList side="doctor" /></Card>
    </>
  );
}
