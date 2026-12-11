import type { Metadata } from "next";
import { ReviewsPage } from "@/modules/doctor/reviews/components/ReviewsPage";

export const metadata: Metadata = { title: "Reviews" };

export default function DoctorReviewsPageRoute() {
  return <ReviewsPage />;
}
