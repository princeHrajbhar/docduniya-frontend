import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BackLink } from "@/modules/diagnosis/components/RecordPages";
import { RecordView } from "@/modules/diagnosis/components/RecordView";

export const metadata: Metadata = { title: "Health record" };

export default async function PatientRecordRoute({ params }: PageProps<"/patient/health-records/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f]{24}$/i.test(id)) notFound();
  return (
    <>
      <BackLink href="/patient/health-records" label="Health records" />
      <RecordView perspective="patient" id={id} basePath="/patient/health-records" />
    </>
  );
}
