import { humanize } from "@/core/format";
import { Badge } from "@/components/ui/Badge";
import { APPOINTMENT_TONE, type AppointmentStatus } from "../constants";

export function AppointmentStatusBadge({ status }: { status: AppointmentStatus }) {
  return <Badge tone={APPOINTMENT_TONE[status] ?? "neutral"}>{humanize(status)}</Badge>;
}
