import { AppointmentsScreen } from "@/modules/appointments/screens/AppointmentsScreen";

export const metadata = { title: "My appointments – DocDuniya" };

export default function AppointmentsPage() {
  return <AppointmentsScreen side="patient" />;
}
