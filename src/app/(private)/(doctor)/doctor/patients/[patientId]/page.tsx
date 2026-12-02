import { HistoryScreen } from "@/modules/records/screens/HistoryScreen";

export const metadata = { title: "Patient history – DocDuniya" };

export default function HistoryPage() {
  return <HistoryScreen side="doctor" />;
}
