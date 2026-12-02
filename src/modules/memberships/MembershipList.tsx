"use client";

import { ActionButton } from "@/shared/ui/forms";
import { Empty, formatDate, StatusBadge } from "@/shared/ui/ui";
import { useActOnMembershipMutation } from "./api";
import type { Membership, Side } from "./types";

/** Requests, invitations and members, with exactly the buttons the backend allows. */
export function MembershipList({ memberships, side, empty = "Nothing here yet" }: { memberships: Membership[]; side: Side; empty?: string }) {
  const [act] = useActOnMembershipMutation();
  if (!memberships.length) return <Empty title={empty} />;
  return (
    <ul className="space-y-3">
      {memberships.map((m) => {
        const doctorView = side === "doctor";
        const who = doctorView ? m.organization.name : m.doctor.name;
        const detail = doctorView ? m.organization.city : m.doctor.primarySpecialization;
        const kind = m.initiatedBy === "doctor" ? "Join request" : "Invitation";
        const run = (action: "accept" | "reject" | "withdraw" | "leave" | "remove") => () => act({ side, id: m.id, action }).unwrap();
        return (
          <li key={m.id} className="dd-surface-muted flex flex-wrap items-center justify-between gap-4 rounded-2xl border px-4 py-3">
            <div className="min-w-0">
              <p className="dd-text text-sm font-bold">{who ?? "Unknown"} {detail && <span className="dd-muted font-normal">· {detail}</span>}</p>
              <p className="dd-muted mt-1 text-xs">
                {m.status === "active" ? `Member since ${formatDate(m.joinedAt)}` : `${kind} · ${formatDate(m.updatedAt)}`}
                {side === "admin" && ` · ${m.organization.name ?? ""}`}
                {m.designation && ` · ${m.designation}`}
              </p>
              {m.message && m.status === "pending" && <p className="dd-text-secondary mt-1 text-xs italic">“{m.message}”</p>}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge value={m.status} />
              {m.actions.canAccept && <ActionButton tone="primary" action={run("accept")}>Accept</ActionButton>}
              {m.actions.canReject && <ActionButton action={run("reject")} confirm="Confirm decline">Decline</ActionButton>}
              {m.actions.canWithdraw && <ActionButton action={run("withdraw")}>Withdraw</ActionButton>}
              {m.actions.canLeave && <ActionButton action={run("leave")} confirm="Confirm leave">Leave</ActionButton>}
              {m.actions.canRemove && <ActionButton action={run("remove")} confirm="Confirm remove">Remove</ActionButton>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
