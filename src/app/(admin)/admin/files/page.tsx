import type { Metadata } from "next";
import { PERMISSIONS } from "@/core/auth/types";
import { FilesPage } from "@/modules/admin/files/components/FilesPage";
import { RequirePermission } from "@/modules/auth/guards/RequirePermission";

export const metadata: Metadata = { title: "File manager" };

export default function AdminFilesPageRoute() {
  return (
    <RequirePermission permission={PERMISSIONS.FILES_MANAGE}>
      <FilesPage />
    </RequirePermission>
  );
}
