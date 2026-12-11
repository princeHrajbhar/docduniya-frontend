import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DoctorPatientRecords } from "@/modules/diagnosis/components/PatientHealthRecords";

export const metadata: Metadata = { title: "Patient history" };

export default async function DoctorPatientRoute({ params }: PageProps<"/doctor/patients/[patientId]">) {
  const { patientId } = await params;
  if (!/^[0-9a-f]{24}$/i.test(patientId)) notFound();
  return (
    <DoctorPatientRecords patientId={patientId} />
  );
}
