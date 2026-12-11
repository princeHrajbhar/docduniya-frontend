import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BackLink } from "@/modules/diagnosis/components/RecordPages";
import { RecordView } from "@/modules/diagnosis/components/RecordView";
import { RequireRole } from "@/modules/auth/guards/RequireRole";

export const metadata: Metadata = { title: "Health record" };

export default async function AdminRecordRoute({ params }: PageProps<"/admin/records/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f]{24}$/i.test(id)) notFound();
  return (
    <RequireRole>
      <>
        <BackLink href="/admin/records" label="Health records" />
        <RecordView perspective="admin" id={id} basePath="/admin/records" />
      </>
    </RequireRole>
  );
}
