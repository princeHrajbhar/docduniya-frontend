"use client";

import { humanize } from "@/core/format";
import { useApiAction } from "@/core/notifications/useApiAction";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { PhotoUploader } from "@/components/ui/PhotoUploader";
import type { PatientProfile } from "../api";
import { useProfileSaver } from "./ProfileSaver";
import { PHOTO_UPLOAD } from "../constants";

function bmiLabel(bmi: number): string {
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25) return "Healthy";
  if (bmi < 30) return "Overweight";
  return "Obese";
}

export function PatientSummaryCard({ profile }: { profile: PatientProfile }) {
  const run = useApiAction();
  const { setPhoto, removePhoto, photoBusy } = useProfileSaver();
  const { percentage, missingFields } = profile.profileCompletion;
  const severeAllergies = profile.allergies.filter((a) => a.severity === "severe" || a.severity === "life_threatening");

  const facts = [
    { label: "Age", value: profile.age != null ? `${profile.age} yrs` : "—" },
    { label: "Blood group", value: profile.bloodGroup && profile.bloodGroup !== "unknown" ? profile.bloodGroup : "—" },
    { label: "BMI", value: profile.bmi != null ? `${profile.bmi} (${bmiLabel(profile.bmi)})` : "—" },
    { label: "Gender", value: humanize(profile.gender) },
  ];

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <PhotoUploader
            name={profile.fullName}
            src={profile.profilePhoto?.url}
            maxBytes={PHOTO_UPLOAD.maxBytes}
            accept={PHOTO_UPLOAD.accept}
            busy={photoBusy}
            onUpload={(file) => run(() => setPhoto(file), { success: "Photo updated" })}
            onRemove={() => run(() => removePhoto(), { success: "Photo removed" })}
          />
          <div>
            <p className="text-lg font-semibold text-slate-900">{profile.fullName}</p>
            {profile.patientCode && <p className="text-sm text-slate-500">Patient ID <span className="font-mono">{profile.patientCode}</span></p>}
            {severeAllergies.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {severeAllergies.map((a, i) => <Badge key={i} tone="red">Allergic: {String(a.allergen)}</Badge>)}
              </div>
            )}
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4 lg:w-auto">
          {facts.map((f) => (
            <div key={f.label} className="rounded-xl bg-slate-50 px-3 py-2">
              <dt className="text-xs text-slate-500">{f.label}</dt>
              <dd className="font-semibold text-slate-900">{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="mt-5 border-t border-slate-100 pt-4">
        <div className="flex justify-between text-sm"><span className="font-medium text-slate-700">Profile completion</span><span className="font-semibold text-slate-900">{percentage}%</span></div>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={percentage} aria-valuemin={0} aria-valuemax={100} aria-label="Profile completion">
          <div className="h-full rounded-full bg-teal-500 transition-all" style={{ width: `${percentage}%` }} />
        </div>
        {missingFields.length > 0 && <p className="mt-1.5 text-xs text-slate-500">Add: {missingFields.map(humanize).join(", ")}</p>}
      </div>
    </Card>
  );
}
