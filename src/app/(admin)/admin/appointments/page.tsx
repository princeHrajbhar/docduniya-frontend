import type { Metadata } from "next";
import { AdminAppointmentsPage } from "@/modules/appointments/components/AdminAppointmentsPage";
import { RequireRole } from "@/modules/auth/guards/RequireRole";

export const metadata: Metadata = { title: "Appointments" };

export default function AdminAppointmentsRoute() {
  return (
    <RequireRole>
      <AdminAppointmentsPage />
    </RequireRole>
  );
}
