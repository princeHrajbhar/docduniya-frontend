"use client";

import { useState, type ReactNode } from "react";
import { formatDate, humanize, timeAgo } from "@/core/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Spinner";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { Tabs } from "@/components/ui/Tabs";
import { MEMBERSHIP_TONE, type MembershipAction, type MembershipSide } from "../constants";
import { useMembershipsQuery, type MembershipSummary } from "../api";
import { MembershipActionModal } from "./MembershipActionModal";

type View = "active" | "requests" | "invitations" | "past";
const PAST = "rejected,withdrawn,expired,left,removed";

type Props = {
  side: MembershipSide;
  organizationId?: string;
  doctorId?: string;
  toolbar?: ReactNode;
  defaultView?: View;
};

const ACTION_BUTTONS: { key: keyof MembershipSummary["actions"]; action: MembershipAction | "edit"; label: string; variant: "primary" | "secondary" | "danger-outline" }[] = [
  { key: "canAccept", action: "accept", label: "Accept", variant: "primary" },
  { key: "canReject", action: "reject", label: "Decline", variant: "secondary" },
  { key: "canWithdraw", action: "withdraw", label: "Withdraw", variant: "secondary" },
  { key: "canEdit", action: "edit", label: "Edit role", variant: "secondary" },
  { key: "canLeave", action: "leave", label: "Leave", variant: "danger-outline" },
  { key: "canRemove", action: "remove", label: "Remove", variant: "danger-outline" },
];

/** Memberships for one side, split into members, incoming/outgoing requests and history. */
export function MembershipList({ side, organizationId, doctorId, toolbar, defaultView = "active" }: Props) {
  const [view, setView] = useState<View>(defaultView);
  const [page, setPage] = useState(1);
  const [active, setActive] = useState<{ membership: MembershipSummary; action: MembershipAction | "edit" } | null>(null);
  const params = {
    page,
    limit: 20,
    organizationId,
    doctorId,
    ...(view === "active" ? { status: "active" } : view === "past" ? { status: PAST } : { status: "pending", initiatedBy: view === "requests" ? "doctor" : "organization" }),
  };
  const { data, isLoading, isFetching, isError, error, refetch } = useMembershipsQuery({ side, params });

  const showDoctor = side !== "doctor";
  const showOrganization = side === "doctor" || !organizationId;
  const views = [
    { value: "active", label: side === "doctor" ? "My organizations" : "Members" },
    { value: "requests", label: side === "doctor" ? "My requests" : "Join requests" },
    { value: "invitations", label: side === "doctor" ? "Invitations" : "Invitations sent" },
    { value: "past", label: "History" },
  ] as const;

  return (
    <>
      <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <Tabs label="Membership view" items={views} value={view} onChange={(v) => { setView(v); setPage(1); }} />
        {toolbar}
      </div>
      {isLoading ? (
        <div className="space-y-2 p-5">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-16" />)}</div>
      ) : isError || !data ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : data.items.length === 0 ? (
        <EmptyState icon="🤝" title="Nothing here" description={view === "active" && side === "doctor" ? "Browse organizations and ask to join, or accept an invitation." : undefined} />
      ) : (
        <ul className={isFetching ? "divide-y divide-slate-100 opacity-60" : "divide-y divide-slate-100"}>
          {data.items.map((m) => (
            <li key={m.id} className="flex flex-col gap-3 px-5 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-slate-900">
                  {showDoctor && <span>{m.doctor.name ?? "Doctor"}{m.doctor.primarySpecialization ? <span className="font-normal text-slate-500"> · {m.doctor.primarySpecialization}</span> : null}</span>}
                  {showDoctor && showOrganization && <span className="text-slate-400">at</span>}
                  {showOrganization && <span>{m.organization.name ?? "Organization"}{m.organization.city ? <span className="font-normal text-slate-500"> · {m.organization.city}</span> : null}</span>}
                  <Badge tone={MEMBERSHIP_TONE[m.status]}>{humanize(m.status)}</Badge>
                  {m.isFeatured && <Badge tone="violet">Featured</Badge>}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {[m.designation, m.department, m.employmentType ? humanize(m.employmentType) : null].filter(Boolean).join(" · ") || (m.status === "pending" ? (m.initiatedBy === "doctor" ? "Join request" : "Invitation") : "")}
                  {m.joinedAt ? ` · joined ${formatDate(m.joinedAt)}` : ""}
                  {m.endedAt ? ` · ended ${formatDate(m.endedAt)}` : ""}
                  {m.expiresAt ? ` · expires ${timeAgo(m.expiresAt)}` : ""}
                </p>
                {m.message && <p className="mt-1 line-clamp-2 text-sm text-slate-600">“{m.message}”</p>}
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                {ACTION_BUTTONS.filter((b) => m.actions[b.key] && !(b.action === "edit" && side === "doctor")).map((b) => (
                  <Button key={b.action} size="sm" variant={b.variant} onClick={() => setActive({ membership: m, action: b.action })}>{b.label}</Button>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}
      {data && <Pagination pagination={data.pagination} onPageChange={setPage} disabled={isFetching} />}
      <MembershipActionModal side={side} membership={active?.membership ?? null} action={active?.action ?? null} onClose={() => setActive(null)} />
    </>
  );
}
