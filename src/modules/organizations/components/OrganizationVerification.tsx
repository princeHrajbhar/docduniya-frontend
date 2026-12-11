"use client";

import { useState } from "react";
import { formatDateTime, humanize } from "@/core/format";
import { useApiAction } from "@/core/notifications/useApiAction";
import { options } from "@/core/options";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Field, Select, Textarea } from "@/components/ui/Field";
import { ORGANIZATION_STATUSES, VERIFICATION_STATUSES, type OrganizationScope } from "../constants";
import { useChangeOrganizationStatusMutation, useDecideOrganizationVerificationMutation, useSubmitOrganizationMutation, type Organization } from "../api";

const MISSING_LABEL: Record<string, string> = {
  logo: "Logo", coverPhoto: "Cover photo", photos: "Photos", description: "About", email: "Email", location: "Map location",
  specialties: "Specialties", services: "Services", departments: "Departments", openingHours: "Opening hours",
  registrationNumber: "Registration number", registrationCertificate: "Registration certificate",
};

/** Owners submit for verification; admins decide it and set the operating status. */
export function OrganizationVerification({ organization: o, scope }: { organization: Organization; scope: OrganizationScope }) {
  const { percentage, missingFields } = o.profileCompletion;
  return (
    <Card>
      <CardHeader title="Verification" description="Verified, active organizations can be listed for doctors to find." />
      <CardBody className="space-y-5">
        <div>
          <div className="flex items-center justify-between text-sm"><span className="text-slate-600">Profile completion</span><span className="font-semibold text-slate-900">{percentage}%</span></div>
          <div className="mt-2 h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-teal-500" style={{ width: `${percentage}%` }} /></div>
          {missingFields.length > 0 && <p className="mt-2 text-xs text-slate-500">Missing: {missingFields.map((f) => MISSING_LABEL[f] ?? humanize(f)).join(", ")}</p>}
        </div>
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div><dt className="text-slate-500">Verification</dt><dd className="font-medium text-slate-900">{humanize(o.verificationStatus)}</dd></div>
          <div><dt className="text-slate-500">Status</dt><dd className="font-medium text-slate-900">{humanize(o.status)}</dd></div>
          {o.submittedForVerificationAt && <div><dt className="text-slate-500">Submitted</dt><dd className="text-slate-900">{formatDateTime(o.submittedForVerificationAt)}</dd></div>}
          {o.verifiedAt && <div><dt className="text-slate-500">Verified</dt><dd className="text-slate-900">{formatDateTime(o.verifiedAt)}</dd></div>}
          {o.verificationNotes && <div className="sm:col-span-2"><dt className="text-slate-500">Reviewer notes</dt><dd className="whitespace-pre-line text-slate-900">{o.verificationNotes}</dd></div>}
          {o.statusReason && <div className="sm:col-span-2"><dt className="text-slate-500">Status reason</dt><dd className="text-slate-900">{o.statusReason}</dd></div>}
        </dl>
        {scope === "mine" ? <SubmitForVerification organization={o} /> : <AdminDecision organization={o} />}
      </CardBody>
    </Card>
  );
}

function SubmitForVerification({ organization: o }: { organization: Organization }) {
  const run = useApiAction();
  const [submit, { isLoading }] = useSubmitOrganizationMutation();
  if (o.verificationStatus === "verified") return <p className="text-sm text-emerald-700">✓ Verified. Changing the name, type, address or registration sends it back for review.</p>;
  if (o.verificationStatus === "under_review") return <p className="text-sm text-sky-700">Under review. We&apos;ll update the status here.</p>;
  return (
    <div className="space-y-2">
      <p className="text-sm text-slate-600">You need the registration number and certificate on file before submitting.</p>
      <Button loading={isLoading} onClick={() => run(() => submit(o.id).unwrap(), { success: "Submitted for verification", errorTitle: "Can't submit yet" })}>
        {o.verificationStatus === "rejected" ? "Resubmit for verification" : "Submit for verification"}
      </Button>
    </div>
  );
}

function AdminDecision({ organization: o }: { organization: Organization }) {
  const run = useApiAction();
  const [decide, deciding] = useDecideOrganizationVerificationMutation();
  const [change, changing] = useChangeOrganizationStatusMutation();
  const [verification, setVerification] = useState<string>(o.verificationStatus);
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<string>(o.status);
  const [reason, setReason] = useState("");
  const notesRequired = verification === "rejected" && !notes.trim();
  const reasonRequired = status !== "active" && !reason.trim();

  return (
    <div className="grid gap-5 border-t border-slate-100 pt-5 lg:grid-cols-2">
      <div className="space-y-3">
        <Field label="Verification decision">{(p) => <Select {...p} value={verification} onChange={(e) => setVerification(e.target.value)} options={options(VERIFICATION_STATUSES)} />}</Field>
        <Field label="Notes to the owner" hint={verification === "rejected" ? "Required when rejecting." : "Optional"}>{(p) => <Textarea {...p} rows={2} maxLength={2000} value={notes} onChange={(e) => setNotes(e.target.value)} />}</Field>
        <Button size="sm" loading={deciding.isLoading} disabled={notesRequired} onClick={() => run(() => decide({ id: o.id, status: verification, ...(notes.trim() ? { notes: notes.trim() } : {}) }).unwrap(), { errorTitle: "Couldn't save the decision", success: (r) => `Verification: ${humanize(r.verificationStatus)}` })}>Save decision</Button>
      </div>
      <div className="space-y-3">
        <Field label="Operating status">{(p) => <Select {...p} value={status} onChange={(e) => setStatus(e.target.value)} options={options(ORGANIZATION_STATUSES)} />}</Field>
        <Field label="Reason" hint={status !== "active" ? "Required to deactivate or suspend." : "Optional"}>{(p) => <Textarea {...p} rows={2} maxLength={1000} value={reason} onChange={(e) => setReason(e.target.value)} />}</Field>
        <Button size="sm" variant={status === "active" ? "primary" : "danger"} loading={changing.isLoading} disabled={reasonRequired || (status === o.status && !reason.trim())} onClick={() => run(() => change({ id: o.id, status, ...(reason.trim() ? { reason: reason.trim() } : {}) }).unwrap(), { success: (r) => `Status: ${humanize(r.status)}` })}>Set status</Button>
      </div>
    </div>
  );
}
