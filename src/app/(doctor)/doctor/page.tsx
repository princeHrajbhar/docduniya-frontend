import type { Metadata } from "next";
import { DoctorOverview } from "@/modules/doctor/overview/DoctorOverview";

export const metadata: Metadata = { title: "Dashboard" };

export default function DoctorDoctorOverviewRoute() {
  return <DoctorOverview />;
}
