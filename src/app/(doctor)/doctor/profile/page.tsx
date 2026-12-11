import type { Metadata } from "next";
import { DoctorProfilePage } from "@/modules/doctor/profile/components/DoctorProfilePage";

export const metadata: Metadata = { title: "My profile" };

export default function DoctorDoctorProfilePageRoute() {
  return <DoctorProfilePage />;
}
