import type { Metadata } from "next";
import { MySchedules } from "@/modules/availability/components/MySchedules";

export const metadata: Metadata = { title: "Availability" };

export default function DoctorAvailabilityRoute() {
  return (
    <MySchedules />
  );
}
