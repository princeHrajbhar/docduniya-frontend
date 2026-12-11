import type { Metadata } from "next";
import { PERMISSIONS } from "@/core/auth/types";
import { UsersPage } from "@/modules/admin/users/components/UsersPage";
import { RequirePermission } from "@/modules/auth/guards/RequirePermission";

export const metadata: Metadata = { title: "Users" };

export default function AdminUsersPage() {
  return (
    <RequirePermission permission={PERMISSIONS.USERS_MANAGE}>
      <UsersPage />
    </RequirePermission>
  );
}
