import { Badge, type BadgeTone } from "@/components/ui/Badge";

const tones: Record<string, BadgeTone> = { "super-admin": "violet", admin: "teal", doctor: "blue", patient: "neutral" };

export function RoleBadge({ role }: { role: string }) {
  return <Badge tone={tones[role] ?? "amber"} className="capitalize">{role.replace(/-/g, " ")}</Badge>;
}
