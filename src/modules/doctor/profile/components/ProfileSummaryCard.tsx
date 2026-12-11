"use client";

import { useState } from "react";
import { humanize } from "@/core/format";
import { useApiAction } from "@/core/notifications/useApiAction";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { PhotoUploader } from "@/components/ui/PhotoUploader";
import { VERIFICATION_TONE } from "../../constants";
import { IMAGE_UPLOAD, useSubmitForVerificationMutation, type DoctorProfile } from "../api";
import { useDoctorProfileTarget } from "./ProfileTarget";

export function ProfileSummaryCard({ profile }: { profile: DoctorProfile }) {
  const run = useApiAction();
  const { setAsset, removeAsset, assetBusy, scope } = useDoctorProfileTarget();
  const [submit, submitting] = useSubmitForVerificationMutation();
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const { percentage, missingFields } = profile.profileCompletion;
  const canSubmit = scope === "me" && (profile.verificationStatus === "pending" || profile.verificationStatus === "rejected");

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <PhotoUploader
            name={profile.fullName}
            src={profile.profilePhoto?.url}
            maxBytes={IMAGE_UPLOAD.maxBytes}
            accept={IMAGE_UPLOAD.accept}
            busy={assetBusy}
            onUpload={(file) => run(() => setAsset("profile-photo", file), { success: "Photo updated" })}
            onRemove={() => run(() => removeAsset("profile-photo"), { success: "Photo removed" })}
          />
          <div>
            <p className="text-lg font-semibold text-slate-900">{profile.displayName}</p>
            <p className="text-sm text-slate-500">{profile.primarySpecialization}{profile.yearsOfExperience ? ` · ${profile.yearsOfExperience} yrs experience` : ""}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Badge tone={VERIFICATION_TONE[profile.verificationStatus]}>{humanize(profile.verificationStatus)}</Badge>
              {profile.status !== "active" && <Badge tone="red">{humanize(profile.status)}</Badge>}
              {profile.doctorCode && <Badge>{profile.doctorCode}</Badge>}
            </div>
          </div>
        </div>
        <div className="w-full max-w-sm space-y-3">
          <div>
            <div className="flex justify-between text-sm"><span className="font-medium text-slate-700">Profile completion</span><span className="font-semibold text-slate-900">{percentage}%</span></div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={percentage} aria-valuemin={0} aria-valuemax={100} aria-label="Profile completion">
              <div className="h-full rounded-full bg-teal-500 transition-all" style={{ width: `${percentage}%` }} />
            </div>
            {missingFields.length > 0 && <p className="mt-1.5 text-xs text-slate-500">Still missing: {missingFields.map(humanize).join(", ")}</p>}
          </div>
          {canSubmit && <Button className="w-full" onClick={() => setConfirmSubmit(true)}>{profile.verificationStatus === "rejected" ? "Resubmit for verification" : "Submit for verification"}</Button>}
          {scope === "me" && profile.verificationStatus === "under_review" && <p className="rounded-xl bg-sky-50 px-3 py-2 text-sm text-sky-800">Our team is reviewing your profile. We&apos;ll email you when it&apos;s done.</p>}
        </div>
      </div>
      {profile.verificationStatus === "rejected" && profile.verificationNotes && (
        <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800"><strong>Verification feedback:</strong> {profile.verificationNotes}</p>
      )}
      <ConfirmDialog
        open={confirmSubmit}
        onClose={() => setConfirmSubmit(false)}
        loading={submitting.isLoading}
        tone="primary"
        title="Submit for verification?"
        description="Our team will check your registration and qualifications. You need at least one registration with its certificate, one qualification, and accepted terms and privacy policy."
        confirmLabel="Submit"
        onConfirm={async () => {
          const ok = await run(() => submit().unwrap(), { success: "Submitted for verification", errorTitle: "Not ready yet" });
          if (ok !== undefined) setConfirmSubmit(false);
        }}
      />
    </Card>
  );
}
