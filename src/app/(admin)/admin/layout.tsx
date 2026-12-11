import type { Metadata } from "next";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { AuthGate } from "@/modules/auth/guards/AuthGate";
import { adminNav } from "@/modules/admin/nav";

export const metadata: Metadata = {
  title: { template: "%s – DocDuniya Admin", default: "DocDuniya Admin" },
  robots: { index: false, follow: false },
};

/** Every /admin page: signed-in admin accounts only. */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <AuthGate portal="admin">
      <DashboardShell portal="admin" sections={adminNav} accountHref="/admin/account">
        {children}
      </DashboardShell>
    </AuthGate>
  );
}
