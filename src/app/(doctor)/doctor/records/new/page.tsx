import type { Metadata } from "next";
import { DoctorNewRecord } from "@/modules/diagnosis/components/RecordPages";

export const metadata: Metadata = { title: "New visit record" };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

export default async function DoctorNewRecordRoute({ searchParams }: PageProps<"/doctor/records/new">) {
  const query = await searchParams;
  return (
    <DoctorNewRecord appointmentId={first(query.appointmentId)} />
  );
}
