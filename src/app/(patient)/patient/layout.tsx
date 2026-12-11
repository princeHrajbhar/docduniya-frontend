import type { Metadata } from "next";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { AuthGate } from "@/modules/auth/guards/AuthGate";
import { patientNav } from "@/modules/patient/nav";

export const metadata: Metadata = {
  title: { template: "%s – DocDuniya Patient", default: "DocDuniya Patient" },
  robots: { index: false, follow: false },
};

/** Every /patient page: signed-in patient accounts only. */
export default function PatientLayout({ children }: LayoutProps<"/patient">) {
  return (
    <AuthGate portal="patient">
      <DashboardShell portal="patient" sections={patientNav} accountHref="/patient/account">
        {children}
      </DashboardShell>
    </AuthGate>
  );
}
