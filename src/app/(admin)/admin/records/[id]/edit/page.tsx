import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EditRecord } from "@/modules/diagnosis/components/RecordPages";
import { RequireRole } from "@/modules/auth/guards/RequireRole";

export const metadata: Metadata = { title: "Edit health record" };

export default async function AdminEditRecordRoute({ params }: PageProps<"/admin/records/[id]/edit">) {
  const { id } = await params;
  if (!/^[0-9a-f]{24}$/i.test(id)) notFound();
  return (
    <RequireRole>
      <EditRecord perspective="admin" id={id} basePath="/admin/records" />
    </RequireRole>
  );
}
