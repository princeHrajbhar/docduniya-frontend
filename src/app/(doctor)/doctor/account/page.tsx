import type { Metadata } from "next";
import { AccountSecurity } from "@/modules/account/AccountSecurity";

export const metadata: Metadata = { title: "Account & security" };

export default function DoctorAccountPage() {
  return <AccountSecurity portal="doctor" />;
}
