import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookDoctor } from "@/modules/appointments/booking/BookDoctor";

export const metadata: Metadata = { title: "Book a doctor" };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

export default async function PatientBookDoctorRoute({ params, searchParams }: PageProps<"/patient/book/[doctorId]">) {
  const { doctorId } = await params;
  if (!/^[0-9a-f]{24}$/i.test(doctorId)) notFound();
  const query = await searchParams;
  return (
    <BookDoctor doctorId={doctorId} query={{ parent: first(query.parent), name: first(query.name), specialization: first(query.specialization), mode: first(query.mode) }} />
  );
}
