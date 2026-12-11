import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminDoctorDetail } from "@/modules/admin/doctors/components/AdminDoctorDetail";
import { RequireRole } from "@/modules/auth/guards/RequireRole";

export const metadata: Metadata = { title: "Doctor" };

export default async function AdminDoctorRoute({ params }: PageProps<"/admin/doctors/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f]{24}$/i.test(id)) notFound();
  return (
    <RequireRole>
      <AdminDoctorDetail id={id} />
    </RequireRole>
  );
}
