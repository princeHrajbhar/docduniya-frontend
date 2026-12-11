import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { AppointmentsBoard } from "@/modules/appointments/components/AppointmentsBoard";

export const metadata: Metadata = { title: "My appointments" };

export default function PatientAppointmentsRoute() {
  return (
    <>
      <PageHeader title="My appointments" description="Upcoming visits, past consultations and anything waiting for you to confirm." actions={<ButtonLink href="/patient/book">Book an appointment</ButtonLink>} />
      <AppointmentsBoard perspective="patient" defaultView="upcoming" emptyAction={<ButtonLink href="/patient/book">Find a doctor</ButtonLink>} />
    </>
  );
}
