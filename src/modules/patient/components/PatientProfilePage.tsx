"use client";

import { isNotFound } from "@/core/api/errors";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Spinner";
import { ErrorState } from "@/components/ui/States";
import type { FormValues } from "@/core/fieldDefs";
import { useMyPatientProfileQuery, type PatientProfile } from "../api";
import { ADDRESS_REQUIRED, CONTACT_FIELDS, HEALTH_FIELDS, LIFESTYLE_FIELDS, LIST_SECTIONS, PERSONAL_FIELDS, POSTAL_CODE, PREFERENCE_FIELDS } from "../sections";
import { CreatePatientProfile } from "./CreatePatientProfile";
import { EditableSection } from "./EditableSection";
import { ListSection } from "./ListSection";
import { PatientSummaryCard } from "./PatientSummaryCard";

const str = (v: FormValues[string] | undefined) => String(v ?? "").trim();

/** Address: all-or-nothing, like the backend's address schema. */
function validateContact(values: FormValues): Record<string, string> {
  const errors: Record<string, string> = {};
  const anyAddress = CONTACT_FIELDS.some((f) => f.name.startsWith("address.") && str(values[f.name]));
  if (anyAddress) {
    for (const name of ADDRESS_REQUIRED) if (!str(values[name])) errors[name] = "Required for an address";
  }
  const postal = str(values["address.postalCode"]);
  if (postal && !POSTAL_CODE.test(postal)) errors["address.postalCode"] = "Enter a valid postal code";
  return errors;
}

function validateHealth(values: FormValues): Record<string, string> {
  const errors: Record<string, string> = {};
  const abha = str(values["abha.number"]).replace(/[\s-]/g, "");
  if (abha && !/^\d{14}$/.test(abha)) errors["abha.number"] = "ABHA number must be 14 digits";
  const address = str(values["abha.address"]).toLowerCase();
  if (address && !/^[a-z0-9._]{3,50}@[a-z]{2,20}$/.test(address)) errors["abha.address"] = "Should look like name@abdm";
  return errors;
}

export function PatientProfilePage() {
  const { data, isLoading, isError, error, refetch } = useMyPatientProfileQuery();

  return (
    <>
      <PageHeader title="My health profile" description="Keep this up to date so your doctors have the full picture." />
      {isLoading ? (
        <div className="space-y-4"><Skeleton className="h-48" /><Skeleton className="h-72" /></div>
      ) : isError && isNotFound(error) ? (
        <CreatePatientProfile />
      ) : isError || !data ? (
        <Card><ErrorState error={error} onRetry={refetch} /></Card>
      ) : (
        <PatientProfileSections profile={data} />
      )}
    </>
  );
}

/** Every editable section of a patient profile. Saves via useProfileSaver (own profile, or admin target). */
export function PatientProfileSections({ profile: data }: { profile: PatientProfile }) {
  return (
    <div className="space-y-6">
      <PatientSummaryCard profile={data} />
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="space-y-6">
          <EditableSection title="Personal details" fields={PERSONAL_FIELDS} profile={data} />
          <EditableSection title="Contact & address" fields={CONTACT_FIELDS} profile={data} extraValidate={validateContact} />
          <EditableSection title="Health basics" fields={HEALTH_FIELDS} profile={data} extraValidate={validateHealth} />
          <EditableSection title="Lifestyle" description="Helps doctors give advice that fits your routine." fields={LIFESTYLE_FIELDS} profile={data} />
        </div>
        <div className="space-y-6">
          {LIST_SECTIONS.map((config) => <ListSection key={config.key} config={config} profile={data} />)}
          <EditableSection title="Preferences & consent" fields={PREFERENCE_FIELDS} profile={data} />
        </div>
      </div>
    </div>
  );
}
