import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BackLink } from "@/modules/diagnosis/components/RecordPages";
import { RecordView } from "@/modules/diagnosis/components/RecordView";

export const metadata: Metadata = { title: "Visit record" };

export default async function DoctorRecordRoute({ params }: PageProps<"/doctor/records/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f]{24}$/i.test(id)) notFound();
  return (
    <>
      <BackLink href="/doctor/appointments" label="Appointments" />
      <RecordView perspective="doctor" id={id} basePath="/doctor/records" />
    </>
  );
}
