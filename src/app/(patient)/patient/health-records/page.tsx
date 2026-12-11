import type { Metadata } from "next";
import { PatientHealthRecords } from "@/modules/diagnosis/components/PatientHealthRecords";

export const metadata: Metadata = { title: "Health records" };

export default function PatientHealthRecordsRoute() {
  return (
    <PatientHealthRecords />
  );
}
