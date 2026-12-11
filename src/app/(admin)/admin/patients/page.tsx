import type { Metadata } from "next";
import { AdminPatientsPage } from "@/modules/admin/patients/components/AdminPatientsPage";
import { RequireRole } from "@/modules/auth/guards/RequireRole";

export const metadata: Metadata = { title: "Patients" };

export default function AdminPatientsRoute() {
  return (
    <RequireRole>
      <AdminPatientsPage />
    </RequireRole>
  );
}
