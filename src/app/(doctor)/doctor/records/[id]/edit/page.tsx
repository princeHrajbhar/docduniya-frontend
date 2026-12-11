import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EditRecord } from "@/modules/diagnosis/components/RecordPages";

export const metadata: Metadata = { title: "Edit visit record" };

export default async function DoctorEditRecordRoute({ params }: PageProps<"/doctor/records/[id]/edit">) {
  const { id } = await params;
  if (!/^[0-9a-f]{24}$/i.test(id)) notFound();
  return (
    <EditRecord perspective="doctor" id={id} basePath="/doctor/records" />
  );
}
