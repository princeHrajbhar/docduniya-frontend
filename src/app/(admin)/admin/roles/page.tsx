import type { Metadata } from "next";
import { PERMISSIONS } from "@/core/auth/types";
import { RolesPage } from "@/modules/admin/roles/components/RolesPage";
import { RequirePermission } from "@/modules/auth/guards/RequirePermission";

export const metadata: Metadata = { title: "Roles & permissions" };

export default function AdminRolesPageRoute() {
  return (
    <RequirePermission permission={PERMISSIONS.ROLES_MANAGE}>
      <RolesPage />
    </RequirePermission>
  );
}
