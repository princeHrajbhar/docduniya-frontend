import type { Metadata } from "next";
import { AdminDoctorsPage } from "@/modules/admin/doctors/components/AdminDoctorsPage";
import { RequireRole } from "@/modules/auth/guards/RequireRole";

export const metadata: Metadata = { title: "Doctors" };

export default function AdminDoctorsRoute() {
  return (
    <RequireRole>
      <AdminDoctorsPage />
    </RequireRole>
  );
}
