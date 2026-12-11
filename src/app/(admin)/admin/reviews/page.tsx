import type { Metadata } from "next";
import { AdminReviews } from "@/modules/reviews/components/AdminReviews";
import { RequireRole } from "@/modules/auth/guards/RequireRole";

export const metadata: Metadata = { title: "Reviews" };

export default function AdminReviewsRoute() {
  return (
    <RequireRole>
      <AdminReviews />
    </RequireRole>
  );
}
