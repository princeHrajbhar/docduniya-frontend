import type { Metadata } from "next";
import { AdminSchedulesPage } from "@/modules/availability/components/AdminSchedulesPage";
import { RequireRole } from "@/modules/auth/guards/RequireRole";

export const metadata: Metadata = { title: "Schedules" };

export default function AdminSchedulesRoute() {
  return (
    <RequireRole>
      <AdminSchedulesPage />
    </RequireRole>
  );
}
