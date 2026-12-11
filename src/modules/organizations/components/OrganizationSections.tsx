"use client";

import { formatCalendarDate, humanize } from "@/core/format";
import type { FormValues } from "@/core/fieldDefs";
import { useApiAction } from "@/core/notifications/useApiAction";
import { EditableCard } from "@/components/forms/EditableCard";
import { EntryListCard, type Entry } from "@/components/forms/EntryListCard";
import { FilePickButton } from "@/components/ui/FilePickButton";
import { Button } from "@/components/ui/Button";
import { DAYS_OF_WEEK } from "@/modules/availability/constants";
import { ACCREDITATION_BODIES, DOCUMENT_UPLOAD, LIMITS, type OrganizationScope } from "../constants";
import { ADDRESS_FIELDS, CONTACT_FIELDS, IDENTITY_FIELDS, POSTAL_CODE, REGISTRATION_FIELDS, SERVICE_FIELDS, VISIBILITY_FIELDS } from "../fields";
import {
  useRemoveAccreditationCertificateMutation,
  useRemoveOrganizationAssetMutation,
  useSetAccreditationCertificateMutation,
  useSetOrganizationAssetMutation,
  useUpdateOrganizationMutation,
  type Organization,
} from "../api";

function validateAddress(values: FormValues): Record<string, string> {
  const postal = String(values["address.postalCode"] ?? "").trim();
  return postal && !POSTAL_CODE.test(postal) ? { "address.postalCode": "Enter a valid postal code" } : {};
}

function validateBeds(values: FormValues): Record<string, string> {
  const beds = Number(values.bedCount || NaN);
  const icu = Number(values.icuBedCount || NaN);
  return Number.isFinite(beds) && Number.isFinite(icu) && icu > beds ? { icuBedCount: "ICU beds can't exceed total beds" } : {};
}

function validateRegistration(values: FormValues) {
  const e: Record<string, string> = {};
  const gst = String(values["registration.gstNumber"] ?? "").trim().toUpperCase();
  if (gst && !/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/.test(gst)) e["registration.gstNumber"] = "Invalid GST number";
  const pan = String(values["registration.panNumber"] ?? "").trim().toUpperCase();
  if (pan && !/^[A-Z]{5}\d{4}[A-Z]$/.test(pan)) e["registration.panNumber"] = "PAN must look like ABCDE1234F";
  return e;
}

export function FileLink({ url, label = "View file" }: { url?: string | null; label?: string }) {
  if (!url) return null;
  return <a href={url} target="_blank" rel="noopener noreferrer" className="text-xs font-medium text-teal-700 hover:underline">{label}</a>;
}

/** Every editable section of an organization: identity, contact, address, services, hours, departments, legal. */
export function OrganizationSections({ organization: o, scope }: { organization: Organization; scope: OrganizationScope }) {
  const run = useApiAction();
  const [update, { isLoading }] = useUpdateOrganizationMutation();
  const [setAsset, settingAsset] = useSetOrganizationAssetMutation();
  const [removeAsset, removingAsset] = useRemoveOrganizationAssetMutation();
  const [setCert, settingCert] = useSetAccreditationCertificateMutation();
  const [removeCert, removingCert] = useRemoveAccreditationCertificateMutation();

  const save = (changes: Record<string, unknown>, success: string) => run(() => update({ scope, id: o.id, changes }).unwrap(), { success });
  const reverifyNote = o.verificationStatus === "verified" ? "Changing name, type, address or registration sends the organization back for verification." : undefined;
  const certificate = o.registration?.certificate;

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <div className="space-y-6">
        <EditableCard title="Identity" description={reverifyNote} fields={IDENTITY_FIELDS} source={o} saving={isLoading} onSave={(c) => save(c, "Identity saved")} />
        <EditableCard title="Contact" fields={CONTACT_FIELDS} source={o} saving={isLoading} onSave={(c) => save(c, "Contact saved")} />
        <EditableCard title="Address" fields={ADDRESS_FIELDS} source={o} saving={isLoading} extraValidate={validateAddress} onSave={(c) => save(c, "Address saved")} />
        <EditableCard title="Services & facilities" fields={SERVICE_FIELDS} source={o} saving={isLoading} extraValidate={validateBeds} onSave={(c) => save(c, "Services saved")} />
        <EditableCard title="Doctors & visibility" fields={VISIBILITY_FIELDS} source={o} saving={isLoading} onSave={(c) => save(c, "Visibility saved")} />
      </div>
      <div className="space-y-6">
        <EntryListCard
          title="Opening hours"
          description={o.isOpen24x7 ? "Marked open 24×7." : "Add one row per opening window."}
          noun="opening window"
          max={LIMITS.operatingHours}
          entries={[...o.operatingHours].sort((a, b) => DAYS_OF_WEEK.indexOf(a.dayOfWeek as never) - DAYS_OF_WEEK.indexOf(b.dayOfWeek as never)) as Entry[]}
          fields={[
            { name: "dayOfWeek", label: "Day", kind: "select", required: true, options: DAYS_OF_WEEK },
            { name: "openTime", label: "Opens", kind: "time", required: true },
            { name: "closeTime", label: "Closes", kind: "time", required: true },
          ]}
          validateEntry={(v): Record<string, string> => (String(v.openTime) >= String(v.closeTime) ? { closeTime: "Must be after opening time" } : {})}
          render={(e) => <span><span className="font-medium text-slate-900">{humanize(String(e.dayOfWeek))}</span> <span className="text-slate-600">{String(e.openTime)} – {String(e.closeTime)}</span></span>}
          saving={isLoading}
          onSave={(list, message) => save({ operatingHours: list }, message)}
        />
        <EntryListCard
          title="Departments"
          noun="department"
          max={LIMITS.departments}
          entries={o.departments as Entry[]}
          fields={[
            { name: "name", label: "Name", required: true, maxLength: 200 },
            { name: "floor", label: "Floor", maxLength: 50 },
            { name: "phone", label: "Phone", kind: "tel" },
            { name: "description", label: "Description", kind: "textarea", maxLength: 1000 },
          ]}
          render={(e) => <span><span className="font-medium text-slate-900">{String(e.name)}</span>{e.floor ? <span className="text-slate-500"> · Floor {String(e.floor)}</span> : null}{e.phone ? <span className="text-slate-500"> · {String(e.phone)}</span> : null}</span>}
          saving={isLoading}
          onSave={(list, message) => save({ departments: list }, message)}
        />
        <EditableCard title="Registration" description="Required before verification." fields={REGISTRATION_FIELDS} source={o} saving={isLoading} extraValidate={validateRegistration} onSave={(c) => save(c, "Registration saved")} />
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm">
          <span className="font-medium text-slate-900">Registration certificate</span>
          {certificate?.url ? <FileLink url={certificate.url} label={certificate.originalName ?? "View certificate"} /> : <span className="text-slate-500">Not uploaded</span>}
          <span className="ml-auto flex gap-2">
            <FilePickButton label={certificate?.url ? "Replace" : "Upload"} accept={DOCUMENT_UPLOAD.accept} maxBytes={DOCUMENT_UPLOAD.maxBytes} loading={settingAsset.isLoading}
              onPick={(file) => run(() => setAsset({ scope, id: o.id, slot: "registration-certificate", file }).unwrap(), { success: "Certificate uploaded", errorTitle: "Upload failed" })} />
            {certificate?.url && <Button size="sm" variant="ghost" loading={removingAsset.isLoading} onClick={() => run(() => removeAsset({ scope, id: o.id, slot: "registration-certificate" }).unwrap(), { success: "Certificate removed" })}>Remove</Button>}
          </span>
        </div>
        <EntryListCard
          title="Accreditations"
          noun="accreditation"
          max={LIMITS.accreditations}
          entries={o.accreditations as Entry[]}
          fields={[
            { name: "body", label: "Body", kind: "select", required: true, options: ACCREDITATION_BODIES, optionLabel: (v) => v },
            { name: "name", label: "Name", maxLength: 200 },
            { name: "certificateNumber", label: "Certificate number", maxLength: 100 },
            { name: "validFrom", label: "Valid from", kind: "date" },
            { name: "validUntil", label: "Valid until", kind: "date" },
          ]}
          validateEntry={(v): Record<string, string> => (v.validFrom && v.validUntil && String(v.validUntil) < String(v.validFrom) ? { validUntil: "Can't end before it starts" } : {})}
          render={(e) => (
            <span>
              <span className="font-medium text-slate-900">{String(e.body)}</span>{e.name ? ` · ${String(e.name)}` : ""}
              {e.validUntil ? <span className="text-slate-500"> · until {formatCalendarDate(String(e.validUntil))}</span> : null}
            </span>
          )}
          extra={(e) => {
            const cert = e.certificate as { url?: string } | undefined;
            const itemId = e._id;
            if (!itemId) return null;
            return (
              <>
                <FileLink url={cert?.url} label="Certificate" />
                <FilePickButton label={cert?.url ? "Replace" : "Upload"} accept={DOCUMENT_UPLOAD.accept} maxBytes={DOCUMENT_UPLOAD.maxBytes} loading={settingCert.isLoading && settingCert.originalArgs?.itemId === itemId}
                  onPick={(file) => run(() => setCert({ scope, id: o.id, itemId, file }).unwrap(), { success: "Certificate uploaded", errorTitle: "Upload failed" })} />
                {cert?.url && <Button size="sm" variant="ghost" loading={removingCert.isLoading && removingCert.originalArgs?.itemId === itemId} onClick={() => run(() => removeCert({ scope, id: o.id, itemId }).unwrap(), { success: "Certificate removed" })}>✕</Button>}
              </>
            );
          }}
          saving={isLoading}
          onSave={(list, message) => save({ accreditations: list }, message)}
        />
      </div>
    </div>
  );
}
