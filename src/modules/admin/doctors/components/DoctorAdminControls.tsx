"use client";

import { useState } from "react";
import { formatDate, humanize } from "@/core/format";
import { useApiAction } from "@/core/notifications/useApiAction";
import { options } from "@/core/options";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Field, Select, Switch, Textarea } from "@/components/ui/Field";
import { Info, InfoGrid } from "@/components/ui/InfoGrid";
import { VERIFICATION_STATUSES, VERIFICATION_TONE } from "@/modules/doctor/constants";
import type { DoctorProfile } from "@/modules/doctor/profile/api";
import { DOCTOR_STATUSES, useAdminUpdateDoctorMutation, useChangeDoctorStatusMutation, useDecideDoctorVerificationMutation, useVerifyDoctorPayoutMutation } from "../api";

/** Admin-only decisions: verification, account status, visibility/featured, payout check. */
export function DoctorAdminControls({ profile: p }: { profile: DoctorProfile }) {
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <VerificationCard profile={p} />
      <StatusCard profile={p} />
      <VisibilityCard profile={p} />
      <PayoutCard profile={p} />
    </div>
  );
}

function VerificationCard({ profile: p }: { profile: DoctorProfile }) {
  const run = useApiAction();
  const [decide, { isLoading }] = useDecideDoctorVerificationMutation();
  const [status, setStatus] = useState<string>(p.verificationStatus === "under_review" ? "verified" : p.verificationStatus);
  const [notes, setNotes] = useState(p.verificationNotes ?? "");
  const needsNotes = status === "rejected" && !notes.trim();
  const unverifiedItems = [...p.registrations, ...p.qualifications].filter((i) => i.verificationStatus !== "verified").length;

  return (
    <Card>
      <CardHeader title="Profile verification" description="Verified doctors can be listed publicly and booked." actions={<Badge tone={VERIFICATION_TONE[p.verificationStatus]}>{humanize(p.verificationStatus)}</Badge>} />
      <CardBody className="space-y-4">
        <InfoGrid>
          <Info label="Submitted">{p.submittedForVerificationAt ? formatDate(p.submittedForVerificationAt) : "Not yet"}</Info>
          <Info label="Verified on">{p.verifiedAt ? formatDate(p.verifiedAt) : undefined}</Info>
          <Info label="Completion">{`${p.profileCompletion.percentage}%`}</Info>
          <Info label="Credentials awaiting check">{String(unverifiedItems)}</Info>
        </InfoGrid>
        {unverifiedItems > 0 && <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">Check each registration and qualification on the Credentials tab before verifying the profile.</p>}
        <Field label="Decision">{(a) => <Select {...a} value={status} onChange={(e) => setStatus(e.target.value)} options={options(VERIFICATION_STATUSES)} />}</Field>
        <Field label="Notes for the doctor" hint={status === "rejected" ? "Required: tell them what to fix." : "Optional"} error={needsNotes ? "Required when rejecting" : undefined}>
          {(a) => <Textarea {...a} rows={3} maxLength={2000} value={notes} onChange={(e) => setNotes(e.target.value)} />}
        </Field>
        <div className="flex justify-end">
          <Button loading={isLoading} disabled={needsNotes} onClick={() => run(() => decide({ id: p.id, status, ...(notes.trim() ? { notes: notes.trim() } : {}) }).unwrap(), { success: (r) => `Verification set to ${humanize(r.verificationStatus)}` })}>Save decision</Button>
        </div>
      </CardBody>
    </Card>
  );
}

function StatusCard({ profile: p }: { profile: DoctorProfile }) {
  const run = useApiAction();
  const [change, { isLoading }] = useChangeDoctorStatusMutation();
  const [status, setStatus] = useState<string>(p.status);
  const [reason, setReason] = useState(p.statusReason ?? "");
  const needsReason = status !== "active" && !reason.trim();
  return (
    <Card>
      <CardHeader title="Account status" description="Inactive or suspended doctors are hidden and can't take new bookings." actions={<Badge tone={p.status === "active" ? "green" : "red"}>{humanize(p.status)}</Badge>} />
      <CardBody className="space-y-4">
        {p.status !== "active" && p.statusReason && <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-800">Reason: {p.statusReason}</p>}
        <Field label="Status">{(a) => <Select {...a} value={status} onChange={(e) => setStatus(e.target.value)} options={options(DOCTOR_STATUSES)} />}</Field>
        {status !== "active" && <Field label="Reason" required error={needsReason ? "Required" : undefined}>{(a) => <Textarea {...a} rows={2} maxLength={1000} value={reason} onChange={(e) => setReason(e.target.value)} />}</Field>}
        <div className="flex justify-end">
          <Button variant={status === "active" ? "primary" : "danger"} loading={isLoading} disabled={needsReason || (status === p.status && status === "active")} onClick={() => run(() => change({ id: p.id, status, ...(status !== "active" ? { reason: reason.trim() } : {}) }).unwrap(), { success: (r) => `Doctor is now ${humanize(r.status).toLowerCase()}` })}>Update status</Button>
        </div>
      </CardBody>
    </Card>
  );
}

function VisibilityCard({ profile: p }: { profile: DoctorProfile }) {
  const run = useApiAction();
  const [update, { isLoading }] = useAdminUpdateDoctorMutation();
  const toggle = (field: "isProfilePublic" | "isFeatured" | "isAcceptingNewPatients", value: boolean, label: string) =>
    run(() => update({ id: p.id, changes: { [field]: value } }).unwrap(), { success: `${label} ${value ? "on" : "off"}` });
  return (
    <Card>
      <CardHeader title="Visibility" description="Control where this doctor appears." />
      <CardBody className="space-y-4">
        <Switch label="Public profile" description="Listed in search once verified and active." checked={Boolean(p.isProfilePublic)} disabled={isLoading} onChange={(v) => toggle("isProfilePublic", v, "Public profile")} />
        <Switch label="Featured" description="Promoted on the home page and at the top of search." checked={Boolean(p.isFeatured)} disabled={isLoading} onChange={(v) => toggle("isFeatured", v, "Featured")} />
        <Switch label="Accepting new patients" checked={Boolean(p.isAcceptingNewPatients)} disabled={isLoading} onChange={(v) => toggle("isAcceptingNewPatients", v, "Accepting new patients")} />
      </CardBody>
    </Card>
  );
}

function PayoutCard({ profile: p }: { profile: DoctorProfile }) {
  const run = useApiAction();
  const [verify, { isLoading }] = useVerifyDoctorPayoutMutation();
  const d = p.payoutDetails;
  return (
    <Card>
      <CardHeader title="Payout details" description="Bank account for consultation payouts. Only the last 4 digits are shown." actions={d?.verificationStatus ? <Badge tone={VERIFICATION_TONE[d.verificationStatus] ?? "neutral"}>{humanize(d.verificationStatus)}</Badge> : undefined} />
      <CardBody>
        {!d ? (
          <p className="text-sm text-slate-500">The doctor hasn&apos;t added payout details yet.</p>
        ) : (
          <div className="space-y-4">
            <InfoGrid>
              <Info label="Account holder">{d.accountHolderName}</Info>
              <Info label="Bank">{[d.bankName, d.branchName].filter(Boolean).join(", ")}</Info>
              <Info label="Account">{d.accountNumberMasked ? `${d.accountNumberMasked}${d.accountType ? ` (${humanize(d.accountType)})` : ""}` : undefined}</Info>
              <Info label="IFSC">{d.ifscCode}</Info>
              <Info label="UPI">{d.upiId}</Info>
              <Info label="GST">{d.gstNumber}</Info>
            </InfoGrid>
            <div className="flex justify-end gap-2">
              <Button variant="danger-outline" size="sm" loading={isLoading} disabled={d.verificationStatus === "rejected"} onClick={() => run(() => verify({ id: p.id, status: "rejected" }).unwrap(), { success: "Payout details rejected" })}>Reject</Button>
              <Button size="sm" loading={isLoading} disabled={d.verificationStatus === "verified"} onClick={() => run(() => verify({ id: p.id, status: "verified" }).unwrap(), { success: "Payout details verified" })}>Verify</Button>
            </div>
          </div>
        )}
      </CardBody>
    </Card>
  );
}
