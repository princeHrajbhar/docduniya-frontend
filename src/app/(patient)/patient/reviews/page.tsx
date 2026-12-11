import type { Metadata } from "next";
import { MyReviews } from "@/modules/reviews/components/MyReviews";

export const metadata: Metadata = { title: "My reviews" };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

export default async function PatientReviewsRoute({ searchParams }: PageProps<"/patient/reviews">) {
  const query = await searchParams;
  return (
    <MyReviews prefill={{ doctorId: first(query.doctorId), doctorName: first(query.doctorName), mode: first(query.mode), date: first(query.date) }} />
  );
}
