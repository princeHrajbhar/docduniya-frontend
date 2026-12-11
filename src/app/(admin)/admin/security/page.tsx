import type { Metadata } from "next";
import { PERMISSIONS } from "@/core/auth/types";
import { SecurityPage } from "@/modules/admin/security/components/SecurityPage";
import { RequirePermission } from "@/modules/auth/guards/RequirePermission";

export const metadata: Metadata = { title: "Security" };

export default function AdminSecurityPageRoute() {
  return (
    <RequirePermission permission={PERMISSIONS.SECURITY_MANAGE}>
      <SecurityPage />
    </RequirePermission>
  );
}
