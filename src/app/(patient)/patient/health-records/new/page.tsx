import type { Metadata } from "next";
import { NewRecord } from "@/modules/diagnosis/components/RecordPages";

export const metadata: Metadata = { title: "Add health record" };

export default function PatientNewRecordRoute() {
  return (
    <NewRecord perspective="patient" basePath="/patient/health-records" backHref="/patient/health-records" backLabel="Health records" />
  );
}
