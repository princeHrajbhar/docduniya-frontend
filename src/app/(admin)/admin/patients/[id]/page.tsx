import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminPatientDetail } from "@/modules/admin/patients/components/AdminPatientDetail";
import { RequireRole } from "@/modules/auth/guards/RequireRole";

export const metadata: Metadata = { title: "Patient" };

export default async function AdminPatientRoute({ params }: PageProps<"/admin/patients/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f]{24}$/i.test(id)) notFound();
  return (
    <RequireRole>
      <AdminPatientDetail id={id} />
    </RequireRole>
  );
}
