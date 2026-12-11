import type { Metadata } from "next";
import { BookingSearch } from "@/modules/appointments/booking/BookingSearch";

export const metadata: Metadata = { title: "Book an appointment" };

export default function PatientBookRoute() {
  return (
    <BookingSearch />
  );
}
