"use client";

import { useState } from "react";
import { useApiAction } from "@/core/notifications/useApiAction";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/States";
import { FieldGrid } from "@/components/forms/FieldGrid";
import { compact, toFormValues, toPayload, validate, type FormValues } from "@/core/fieldDefs";
import type { ListConfig } from "../sections";
import type { PatientProfile } from "../api";
import { useProfileSaver } from "./ProfileSaver";

type Entry = Record<string, unknown>;

/** Add / edit / remove entries of one profile list. The backend replaces the whole list on save. */
export function ListSection({ config, profile }: { config: ListConfig; profile: PatientProfile }) {
  const run = useApiAction();
  const { save, saving: isLoading } = useProfileSaver();
  const entries = (profile[config.key] as Entry[] | undefined) ?? [];
  const [editingIndex, setEditingIndex] = useState<number | "new" | null>(null);
  const [values, setValues] = useState<FormValues>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [removeIndex, setRemoveIndex] = useState<number | null>(null);

  // Stored entries carry _id and timestamps the strict backend schema rejects: keep only known fields.
  const clean = (e: Entry) => compact(Object.fromEntries(config.fields.map((f) => [f.name, e[f.name]])));

  const saveList = (list: Entry[], success: string) => run(() => save({ [config.key]: list.map(clean) }), { success });

  const open = (index: number | "new") => {
    setValues(toFormValues(config.fields, index === "new" ? {} : entries[index]));
    setErrors({});
    setEditingIndex(index);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const found = validate(config.fields, values);
    setErrors(found);
    if (Object.keys(found).length) return;
    const entry = compact(toPayload(config.fields, values));
    let list = editingIndex === "new" ? [...entries, entry] : entries.map((e, i) => (i === editingIndex ? entry : e));
    if (config.hasPrimary && entry.isPrimary) list = list.map((e) => (e === entry ? e : { ...e, isPrimary: false }));
    const ok = await saveList(list, editingIndex === "new" ? `${capitalise(config.noun)} added` : "Saved");
    if (ok) setEditingIndex(null);
  };

  const full = entries.length >= config.max;

  return (
    <Card>
      <CardHeader
        title={config.title}
        description={config.description}
        actions={<Button size="sm" variant="ghost" icon={<Icon name="plus" className="h-4 w-4" />} onClick={() => open("new")} disabled={full} title={full ? `Up to ${config.max}` : undefined}>Add</Button>}
      />
      {entries.length === 0 ? (
        <EmptyState icon={config.icon} title={`No ${config.title.toLowerCase()} added`} className="py-8" />
      ) : (
        <ul className="divide-y divide-slate-100">
          {entries.map((e, i) => {
            const { title, detail, tone } = config.summary(e);
            return (
              <li key={String(e._id ?? i)} className="flex items-center justify-between gap-3 px-5 py-3.5 sm:px-6">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-sm font-medium text-slate-900">
                    <span className="truncate">{title}</span>
                    {tone && <Badge tone={tone}>Important</Badge>}
                  </p>
                  {detail && <p className="truncate text-xs text-slate-500">{detail}</p>}
                </div>
                <div className="flex shrink-0 gap-1">
                  <Button size="sm" variant="ghost" onClick={() => open(i)}>Edit</Button>
                  <Button size="sm" variant="ghost" className="text-rose-700 hover:bg-rose-50" onClick={() => setRemoveIndex(i)}>Remove</Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Modal
        open={editingIndex !== null}
        onClose={() => setEditingIndex(null)}
        locked={isLoading}
        size="lg"
        title={`${editingIndex === "new" ? "Add" : "Edit"} ${config.noun}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditingIndex(null)} disabled={isLoading}>Cancel</Button>
            <Button type="submit" form={`${config.key}-form`} loading={isLoading}>Save</Button>
          </>
        }
      >
        {editingIndex !== null && (
          <form id={`${config.key}-form`} onSubmit={submit} noValidate>
            <FieldGrid fields={config.fields} values={values} errors={errors} onChange={(name, value) => setValues((v) => ({ ...v, [name]: value }))} />
          </form>
        )}
      </Modal>
      <ConfirmDialog
        open={removeIndex !== null}
        onClose={() => setRemoveIndex(null)}
        loading={isLoading}
        title={`Remove this ${config.noun}?`}
        description={removeIndex !== null ? config.summary(entries[removeIndex] ?? {}).title : ""}
        confirmLabel="Remove"
        onConfirm={async () => {
          const ok = await saveList(entries.filter((_, i) => i !== removeIndex), `${capitalise(config.noun)} removed`);
          if (ok) setRemoveIndex(null);
        }}
      />
    </Card>
  );
}

const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
