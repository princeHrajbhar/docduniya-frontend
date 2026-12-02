import { DashboardShell } from "@/modules/workspace/DashboardShell";

export default function DoctorLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell role="doctor">{children}</DashboardShell>;
}
