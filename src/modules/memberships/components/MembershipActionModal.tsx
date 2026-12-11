"use client";

import { useState } from "react";
import { useApiAction } from "@/core/notifications/useApiAction";
import { options } from "@/core/options";
import { Button } from "@/components/ui/Button";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { EMPLOYMENT_TYPES, type MembershipAction, type MembershipSide } from "../constants";
import { useMembershipActionMutation, useUpdateMembershipMutation, type MembershipSummary } from "../api";

const COPY: Record<MembershipAction | "edit", { title: string; button: string; success: string; tone?: "danger" }> = {
  accept: { title: "Accept", button: "Accept", success: "Accepted" },
  reject: { title: "Decline", button: "Decline", success: "Declined", tone: "danger" },
  withdraw: { title: "Withdraw", button: "Withdraw", success: "Withdrawn", tone: "danger" },
  leave: { title: "Leave organization", button: "Leave", success: "You left the organization", tone: "danger" },
  remove: { title: "Remove doctor", button: "Remove", success: "Doctor removed", tone: "danger" },
  edit: { title: "Edit role", button: "Save", success: "Role updated" },
};

type Props = { side: MembershipSide; membership: MembershipSummary | null; action: MembershipAction | "edit" | null; onClose: () => void };

/** Confirms one membership step, collecting the optional message, reason or role details. */
export function MembershipActionModal({ side, membership, action, onClose }: Props) {
  const open = Boolean(membership && action);
  return (
    <Modal open={open} onClose={onClose} title={action ? COPY[action].title : ""} description={membership ? `${membership.doctor.name ?? "Doctor"} · ${membership.organization.name ?? "Organization"}` : undefined}>
      {open && <Body key={`${membership!.id}-${action}`} side={side} membership={membership!} action={action!} onClose={onClose} />}
    </Modal>
  );
}

function Body({ side, membership: m, action, onClose }: { side: MembershipSide; membership: MembershipSummary; action: MembershipAction | "edit"; onClose: () => void }) {
  const run = useApiAction();
  const [act, acting] = useMembershipActionMutation();
  const [update, updating] = useUpdateMembershipMutation();
  const [text, setText] = useState("");
  const [role, setRole] = useState({ designation: m.designation ?? "", department: m.department ?? "", employmentType: m.employmentType ?? "", isFeatured: m.isFeatured });
  const withRole = action === "edit" || (action === "accept" && side === "organization");
  const usesReason = action === "leave" || action === "remove";

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const note = text.trim();
    let ok: unknown;
    if (action === "edit") {
      const changes: Record<string, unknown> = {};
      for (const key of ["designation", "department", "employmentType"] as const) {
        if (role[key] !== (m[key] ?? "")) changes[key] = role[key].trim() || null;
      }
      if (role.isFeatured !== m.isFeatured) changes.isFeatured = role.isFeatured;
      if (Object.keys(changes).length === 0) return onClose();
      if (side === "doctor") return onClose();
      ok = await run(() => update({ side, id: m.id, changes }).unwrap(), { success: COPY.edit.success });
    } else {
      const body: Record<string, unknown> = usesReason ? (note ? { reason: note } : {}) : note ? { message: note } : {};
      if (withRole) for (const key of ["designation", "department", "employmentType"] as const) if (role[key].trim()) body[key] = role[key].trim();
      ok = await run(() => act({ side, id: m.id, action, body }).unwrap(), { success: COPY[action].success });
    }
    if (ok !== undefined) onClose();
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      {withRole && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Designation">{(p) => <Input {...p} maxLength={200} value={role.designation} onChange={(e) => setRole((r) => ({ ...r, designation: e.target.value }))} placeholder="Senior consultant" />}</Field>
          <Field label="Department">{(p) => <Input {...p} maxLength={200} value={role.department} onChange={(e) => setRole((r) => ({ ...r, department: e.target.value }))} />}</Field>
          <Field label="Employment type">{(p) => <Select {...p} value={role.employmentType} onChange={(e) => setRole((r) => ({ ...r, employmentType: e.target.value }))} placeholder="—" options={options(EMPLOYMENT_TYPES)} />}</Field>
          {action === "edit" && <Checkbox className="self-end" label="Feature this doctor" checked={role.isFeatured} onChange={(e) => setRole((r) => ({ ...r, isFeatured: e.target.checked }))} />}
        </div>
      )}
      {action !== "edit" && (
        <Field label={usesReason ? "Reason" : "Message"} hint="Optional">
          {(p) => <Textarea {...p} rows={3} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} />}
        </Field>
      )}
      {action === "leave" && <p className="text-sm text-slate-600">Your schedules at this organization stop taking new bookings.</p>}
      {action === "remove" && <p className="text-sm text-slate-600">The doctor&apos;s schedules here stop taking new bookings. Existing appointments are flagged for attention.</p>}
      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
        <Button variant="secondary" onClick={onClose} disabled={acting.isLoading || updating.isLoading}>Cancel</Button>
        <Button type="submit" variant={COPY[action].tone === "danger" ? "danger" : "primary"} loading={acting.isLoading || updating.isLoading}>{COPY[action].button}</Button>
      </div>
    </form>
  );
}
