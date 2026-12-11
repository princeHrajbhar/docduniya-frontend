import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { AppointmentsBoard } from "@/modules/appointments/components/AppointmentsBoard";

export const metadata: Metadata = { title: "Appointments" };

export default function DoctorAppointmentsPageRoute() {
  return (
    <>
      <PageHeader title="Appointments" description="Your consultations, in order. Open one to check in, start, complete, add notes or write the visit record." />
      <AppointmentsBoard perspective="doctor" />
    </>
  );
}
