import { humanize } from "@/core/format";
import { Badge } from "@/components/ui/Badge";
import { STATUS_TONE, VERIFICATION_TONE } from "../constants";

export function OrganizationBadges({ verificationStatus, status, isListed }: { verificationStatus: string; status: string; isListed?: boolean }) {
  return (
    <span className="inline-flex flex-wrap gap-1">
      <Badge tone={VERIFICATION_TONE[verificationStatus] ?? "neutral"}>{humanize(verificationStatus)}</Badge>
      {status !== "active" && <Badge tone={STATUS_TONE[status] ?? "neutral"}>{humanize(status)}</Badge>}
      {isListed !== undefined && <Badge tone={isListed ? "teal" : "neutral"}>{isListed ? "Listed" : "Unlisted"}</Badge>}
    </span>
  );
}
