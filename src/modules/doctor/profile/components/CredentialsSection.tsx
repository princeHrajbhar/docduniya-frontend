"use client";

import { useState } from "react";
import { humanize } from "@/core/format";
import { useApiAction } from "@/core/notifications/useApiAction";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Checkbox, Field, Input, Select } from "@/components/ui/Field";
import { FilePickButton } from "@/components/ui/FilePickButton";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/States";
import { QUALIFICATION_LEVELS, REGISTRATION_TYPES, VERIFICATION_TONE, options } from "../../constants";
import { DOCUMENT_UPLOAD, type DoctorProfile, type Qualification, type Registration } from "../api";
import { useDoctorProfileTarget } from "./ProfileTarget";

const thisYear = new Date().getFullYear();

/* The backend replaces a whole list on PATCH and keeps certificates/verification for entries
   whose _id it recognises, so we send every entry with only its editable fields. */
const pick = <T extends object>(obj: T, keys: readonly (keyof T)[]) =>
  Object.fromEntries(keys.filter((k) => obj[k] !== undefined && obj[k] !== null && obj[k] !== "").map((k) => [k, obj[k]]));
const REG_KEYS = ["_id", "council", "registrationNumber", "registrationType", "registrationYear", "state", "isPrimary"] as const;
const QUAL_KEYS = ["_id", "degree", "level", "specialization", "institution", "university", "yearOfCompletion"] as const;

type Section = "registrations" | "qualifications";
type Entry = Registration | Qualification;

const CONFIG = {
  registrations: {
    title: "Medical registrations",
    description: "Your council registration. Upload the certificate so we can verify it.",
    noun: "registration",
    keys: REG_KEYS,
  },
  qualifications: {
    title: "Qualifications",
    description: "Degrees and diplomas, with certificates.",
    noun: "qualification",
    keys: QUAL_KEYS,
  },
} as const;

export function CredentialsSection({ profile, section }: { profile: DoctorProfile; section: Section }) {
  const run = useApiAction();
  const { update, updating: saving, setItemDocument, scope, verifyItem, verifyingItem } = useDoctorProfileTarget();
  const updating = { isLoading: saving };
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Entry | "new" | null>(null);
  const [toRemove, setToRemove] = useState<Entry | null>(null);
  const cfg = CONFIG[section];
  const entries: Entry[] = profile[section];

  const save = async (list: Entry[], success: string) => {
    const body = list.map((e) => pick(e as Record<string, unknown>, cfg.keys as readonly string[]));
    return run(() => update({ [section]: body }), { success });
  };

  const onUpload = async (entry: Entry, file: File) => {
    if (!entry._id) return;
    setUploadingId(entry._id);
    await run(() => setItemDocument({ section, itemId: entry._id!, file }), { success: "Certificate uploaded" });
    setUploadingId(null);
  };

  return (
    <Card>
      <CardHeader
        title={cfg.title}
        description={cfg.description}
        actions={<Button size="sm" variant="secondary" icon={<Icon name="plus" className="h-4 w-4" />} onClick={() => setEditing("new")}>Add</Button>}
      />
      {entries.length === 0 ? (
        <EmptyState icon={section === "registrations" ? "🪪" : "🎓"} title={`No ${cfg.noun}s yet`} description="Required before you can submit your profile for verification." />
      ) : (
        <ul className="divide-y divide-slate-100">
          {entries.map((e) => (
            <li key={e._id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div className="min-w-0">
                <p className="font-medium text-slate-900">
                  {"council" in e ? `${e.council} · ${e.registrationNumber}` : `${e.degree} · ${e.institution}`}
                </p>
                <p className="text-xs text-slate-500">
                  {"council" in e
                    ? [humanize(e.registrationType ?? "permanent"), e.registrationYear, e.state, e.isPrimary ? "Primary" : null].filter(Boolean).join(" · ")
                    : [humanize(e.level), e.specialization, e.yearOfCompletion].filter(Boolean).join(" · ")}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {e.verificationStatus && <Badge tone={VERIFICATION_TONE[e.verificationStatus] ?? "neutral"}>{humanize(e.verificationStatus)}</Badge>}
                  {e.certificate?.url ? (
                    <a href={e.certificate.url} target="_blank" rel="noopener noreferrer" className="text-xs font-medium text-teal-700 hover:underline">View certificate</a>
                  ) : (
                    <Badge tone="amber">Certificate missing</Badge>
                  )}
                </div>
              </div>
              <div className="flex shrink-0 flex-wrap gap-1">
                <FilePickButton label={e.certificate?.url ? "Replace certificate" : "Upload certificate"} accept={DOCUMENT_UPLOAD.accept} maxBytes={DOCUMENT_UPLOAD.maxBytes} loading={uploadingId === e._id} onPick={(f) => onUpload(e, f)} />
                {scope === "admin" && verifyItem && e._id && e.verificationStatus !== "verified" && (
                  <Button size="sm" variant="secondary" disabled={verifyingItem} onClick={() => run(() => verifyItem({ section, itemId: e._id!, status: "verified" }), { success: "Marked verified" })}>Verify</Button>
                )}
                {scope === "admin" && verifyItem && e._id && e.verificationStatus !== "rejected" && (
                  <Button size="sm" variant="ghost" className="text-rose-700 hover:bg-rose-50" disabled={verifyingItem} onClick={() => run(() => verifyItem({ section, itemId: e._id!, status: "rejected" }), { success: "Marked rejected" })}>Reject</Button>
                )}
                <Button size="sm" variant="ghost" onClick={() => setEditing(e)}>Edit</Button>
                <Button size="sm" variant="ghost" className="text-rose-700 hover:bg-rose-50" onClick={() => setToRemove(e)}>Remove</Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal open={editing !== null} onClose={() => setEditing(null)} locked={updating.isLoading} title={`${editing === "new" ? "Add" : "Edit"} ${cfg.noun}`} description={editing !== "new" && editing?.verificationStatus === "verified" ? "Editing a verified entry sends it back for verification." : undefined}>
        {editing !== null && (
          <EntryForm
            section={section}
            entry={editing === "new" ? null : editing}
            busy={updating.isLoading}
            onCancel={() => setEditing(null)}
            onSave={async (entry) => {
              let list = editing === "new" ? [...entries, entry] : entries.map((e) => (e._id === entry._id ? { ...e, ...entry } : e));
              if (section === "registrations" && (entry as Registration).isPrimary) {
                list = list.map((e) => (e === entry || e._id === entry._id ? e : { ...e, isPrimary: false }));
              }
              const ok = await save(list, editing === "new" ? `${humanize(cfg.noun)} added. Upload its certificate next.` : "Saved");
              if (ok !== undefined) setEditing(null);
            }}
          />
        )}
      </Modal>
      <ConfirmDialog
        open={Boolean(toRemove)}
        onClose={() => setToRemove(null)}
        loading={updating.isLoading}
        title={`Remove this ${cfg.noun}?`}
        description="Its certificate is removed too."
        confirmLabel="Remove"
        onConfirm={async () => {
          const ok = await save(entries.filter((e) => e._id !== toRemove?._id), "Removed");
          if (ok !== undefined) setToRemove(null);
        }}
      />
    </Card>
  );
}

function EntryForm({ section, entry, busy, onCancel, onSave }: { section: Section; entry: Entry | null; busy: boolean; onCancel: () => void; onSave: (entry: Entry) => void }) {
  const [v, setV] = useState<Record<string, string | boolean>>(() =>
    section === "registrations"
      ? { council: "", registrationNumber: "", registrationType: "permanent", registrationYear: "", state: "", isPrimary: false, ...stringify(entry) }
      : { degree: "", level: "bachelor", specialization: "", institution: "", university: "", yearOfCompletion: "", ...stringify(entry) },
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (k: string, val: string | boolean) => setV((s) => ({ ...s, [k]: val }));
  const text = (k: string) => String(v[k] ?? "");

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const e: Record<string, string> = {};
    const year = (k: string, required: boolean): number | undefined => {
      const raw = text(k).trim();
      if (!raw) {
        if (required) e[k] = "Required";
        return undefined;
      }
      const n = Number(raw);
      if (!/^\d{4}$/.test(raw) || n < 1900 || n > thisYear) e[k] = `A year between 1900 and ${thisYear}`;
      return n;
    };
    if (section === "registrations") {
      if (!text("council").trim()) e.council = "Required";
      if (text("registrationNumber").trim().length < 2) e.registrationNumber = "At least 2 characters";
      const registrationYear = year("registrationYear", false);
      setErrors(e);
      if (Object.keys(e).length) return;
      onSave({
        _id: entry?._id,
        council: text("council").trim(),
        registrationNumber: text("registrationNumber").trim().toUpperCase(),
        registrationType: text("registrationType"),
        registrationYear,
        state: text("state").trim() || undefined,
        isPrimary: Boolean(v.isPrimary),
      } as Registration);
    } else {
      if (!text("degree").trim()) e.degree = "Required";
      if (!text("institution").trim()) e.institution = "Required";
      const yearOfCompletion = year("yearOfCompletion", true);
      setErrors(e);
      if (Object.keys(e).length) return;
      onSave({
        _id: entry?._id,
        degree: text("degree").trim(),
        level: text("level"),
        specialization: text("specialization").trim() || undefined,
        institution: text("institution").trim(),
        university: text("university").trim() || undefined,
        yearOfCompletion: yearOfCompletion!,
      } as Qualification);
    }
  };

  const input = (k: string, label: string, props: React.ComponentProps<typeof Input> = {}, required = false) => (
    <Field label={label} error={errors[k]} required={required}>{(a) => <Input {...a} {...props} value={text(k)} onChange={(e) => set(k, e.target.value)} />}</Field>
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {section === "registrations" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">{input("council", "Medical council", { placeholder: "e.g. National Medical Commission", maxLength: 200 }, true)}</div>
          {input("registrationNumber", "Registration number", { maxLength: 50, className: "uppercase" }, true)}
          <Field label="Type">{(a) => <Select {...a} value={text("registrationType")} onChange={(e) => set("registrationType", e.target.value)} options={options(REGISTRATION_TYPES)} />}</Field>
          {input("registrationYear", "Year", { inputMode: "numeric", maxLength: 4 })}
          {input("state", "State", { maxLength: 100 })}
          <Checkbox className="sm:col-span-2" label="Primary registration" checked={Boolean(v.isPrimary)} onChange={(e) => set("isPrimary", e.target.checked)} />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {input("degree", "Degree", { placeholder: "e.g. MBBS, MD", maxLength: 100 }, true)}
          <Field label="Level">{(a) => <Select {...a} value={text("level")} onChange={(e) => set("level", e.target.value)} options={options(QUALIFICATION_LEVELS)} />}</Field>
          <div className="sm:col-span-2">{input("institution", "Institution", { maxLength: 200 }, true)}</div>
          {input("university", "University", { maxLength: 200 })}
          {input("specialization", "Specialisation", { maxLength: 200 })}
          {input("yearOfCompletion", "Year completed", { inputMode: "numeric", maxLength: 4 }, true)}
        </div>
      )}
      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
        <Button variant="secondary" onClick={onCancel} disabled={busy}>Cancel</Button>
        <Button type="submit" loading={busy}>Save</Button>
      </div>
    </form>
  );
}

function stringify(entry: Entry | null): Record<string, string | boolean> {
  if (!entry) return {};
  return Object.fromEntries(Object.entries(entry).filter(([, v]) => typeof v !== "object").map(([k, v]) => [k, typeof v === "boolean" ? v : String(v)]));
}
