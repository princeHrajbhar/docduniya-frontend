import type { Metadata } from "next";
import { NewRecord } from "@/modules/diagnosis/components/RecordPages";
import { RequireRole } from "@/modules/auth/guards/RequireRole";

export const metadata: Metadata = { title: "New health record" };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;
const validId = (v: string | undefined) => (v && /^[0-9a-f]{24}$/i.test(v) ? v : undefined);

export default async function AdminNewRecordRoute({ searchParams }: PageProps<"/admin/records/new">) {
  const query = await searchParams;
  return (
    <RequireRole>
      <NewRecord perspective="admin" basePath="/admin/records" backHref="/admin/records" backLabel="Health records" presetPatientId={validId(first(query.patientId))} />
    </RequireRole>
  );
}
