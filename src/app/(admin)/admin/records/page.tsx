import type { Metadata } from "next";
import { AdminRecordsPage } from "@/modules/diagnosis/components/PatientHealthRecords";
import { RequireRole } from "@/modules/auth/guards/RequireRole";

export const metadata: Metadata = { title: "Health records" };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;
const validId = (v: string | undefined) => (v && /^[0-9a-f]{24}$/i.test(v) ? v : undefined);

export default async function AdminRecordsRoute({ searchParams }: PageProps<"/admin/records">) {
  const query = await searchParams;
  return (
    <RequireRole>
      <AdminRecordsPage patientId={validId(first(query.patientId))} />
    </RequireRole>
  );
}
