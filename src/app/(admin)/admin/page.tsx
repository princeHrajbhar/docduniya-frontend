import type { Metadata } from "next";
import { AdminOverview } from "@/modules/admin/overview/AdminOverview";

export const metadata: Metadata = { title: "Overview" };

export default function AdminHomePage() {
  return <AdminOverview />;
}
