import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { MembershipList } from "@/modules/memberships/components/MembershipList";
import { RequireRole } from "@/modules/auth/guards/RequireRole";

export const metadata: Metadata = { title: "Memberships" };

export default function AdminMembershipsRoute() {
  return (
    <RequireRole>
      <>
        <PageHeader title="Memberships" description="Which doctors practise where: active links, pending requests and invitations across all organizations." />
        <Card><MembershipList side="admin" /></Card>
      </>
    </RequireRole>
  );
}
