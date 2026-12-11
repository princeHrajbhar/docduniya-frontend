import type { Metadata } from "next";
import { AccountSecurity } from "@/modules/account/AccountSecurity";

export const metadata: Metadata = { title: "Account & security" };

export default function PatientAccountPage() {
  return <AccountSecurity portal="patient" />;
}
