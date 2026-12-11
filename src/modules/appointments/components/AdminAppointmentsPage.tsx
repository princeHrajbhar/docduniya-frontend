"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { AdminBookModal } from "../booking/AdminBookModal";
import { AppointmentsBoard } from "./AppointmentsBoard";

/** Admin: every appointment on the platform, plus booking on a patient's behalf. */
export function AdminAppointmentsPage() {
  const [booking, setBooking] = useState(false);
  return (
    <>
      <PageHeader
        title="Appointments"
        description="Every booking across doctors and organizations. Open one to check in, reschedule, cancel or add notes."
        actions={<Button icon={<Icon name="plus" className="h-4 w-4" />} onClick={() => setBooking(true)}>Book for a patient</Button>}
      />
      <AppointmentsBoard perspective="admin" />
      <AdminBookModal open={booking} onClose={() => setBooking(false)} />
    </>
  );
}
