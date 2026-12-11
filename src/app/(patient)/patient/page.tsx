import type { Metadata } from "next";
import { PatientProfilePage } from "@/modules/patient/components/PatientProfilePage";

export const metadata: Metadata = { title: "My health profile" };

export default function PatientHomePage() {
  return <PatientProfilePage />;
}
