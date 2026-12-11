import type { Metadata } from "next";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { AuthGate } from "@/modules/auth/guards/AuthGate";
import { doctorNav } from "@/modules/doctor/nav";

export const metadata: Metadata = {
  title: { template: "%s – DocDuniya Doctor", default: "DocDuniya Doctor" },
  robots: { index: false, follow: false },
};

/** Every /doctor page: signed-in doctor accounts only. */
export default function DoctorLayout({ children }: LayoutProps<"/doctor">) {
  return (
    <AuthGate portal="doctor">
      <DashboardShell portal="doctor" sections={doctorNav} accountHref="/doctor/account">
        {children}
      </DashboardShell>
    </AuthGate>
  );
}
