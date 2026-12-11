"use client";

import { useState, type ReactNode } from "react";
import { compact, toFormValues, toPayload, validate, type FieldDef, type FormValues } from "@/core/fieldDefs";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/States";
import { FieldGrid } from "./FieldGrid";

export type Entry = Record<string, unknown> & { _id?: string };

type Props = {
  title: string;
  description?: string;
  /** Singular, lower case: "department". */
  noun: string;
  fields: readonly FieldDef[];
  entries: Entry[];
  max: number;
  /** One-line summary of an entry. */
  render: (entry: Entry) => ReactNode;
  /** Extra controls per saved entry (e.g. upload a certificate). */
  extra?: (entry: Entry) => ReactNode;
  /** Cross-field rules for one entry. */
  validateEntry?: (values: FormValues) => Record<string, string>;
  /** Saves the whole list (the backend replaces it). Resolve to undefined on failure. */
  onSave: (list: Entry[], message: string) => Promise<unknown>;
  saving?: boolean;
  readOnly?: boolean;
};

/**
 * Add / edit / remove entries of a list field. Entries keep their `_id`, so files attached to
 * them on the server (certificates, reports) survive edits.
 */
export function EntryListCard({ title, description, noun, fields, entries, max, render, extra, validateEntry, onSave, saving, readOnly }: Props) {
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const [values, setValues] = useState<FormValues>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [removeIndex, setRemoveIndex] = useState<number | null>(null);

  /** Stored entries carry server fields the strict schemas reject: keep only known ones. */
  const clean = (e: Entry): Entry => compact({ ...(e._id ? { _id: e._id } : {}), ...Object.fromEntries(fields.map((f) => [f.name, e[f.name]])) });

  const open = (index: number | "new") => {
    setValues(toFormValues(fields, index === "new" ? {} : entries[index]));
    setErrors({});
    setEditing(index);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const found = { ...validate(fields, values), ...validateEntry?.(values) };
    setErrors(found);
    if (Object.keys(found).length) return;
    const entry = compact(toPayload(fields, values)) as Entry;
    const list = editing === "new" ? [...entries.map(clean), entry] : entries.map((e, i) => (i === editing ? { ...(e._id ? { _id: e._id } : {}), ...entry } : clean(e)));
    const ok = await onSave(list, editing === "new" ? `${noun.charAt(0).toUpperCase()}${noun.slice(1)} added` : "Saved");
    if (ok !== undefined) setEditing(null);
  };

  const full = entries.length >= max;

  return (
    <Card>
      <CardHeader
        title={title}
        description={description}
        actions={!readOnly && <Button size="sm" variant="ghost" icon={<Icon name="plus" className="h-4 w-4" />} onClick={() => open("new")} disabled={full} title={full ? `Up to ${max}` : undefined}>Add</Button>}
      />
      {entries.length === 0 ? (
        <EmptyState title={`No ${noun}s yet`} className="py-8" />
      ) : (
        <ul className="divide-y divide-slate-100">
          {entries.map((e, i) => (
            <li key={e._id ?? i} className="flex flex-col gap-2 px-5 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div className="min-w-0 text-sm">{render(e)}</div>
              <div className="flex shrink-0 flex-wrap items-center gap-1">
                {extra?.(e)}
                {!readOnly && (
                  <>
                    <Button size="sm" variant="ghost" aria-label={`Edit ${noun}`} onClick={() => open(i)}><Icon name="edit" className="h-4 w-4" /></Button>
                    <Button size="sm" variant="ghost" aria-label={`Remove ${noun}`} onClick={() => setRemoveIndex(i)}><Icon name="trash" className="h-4 w-4 text-rose-600" /></Button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing === "new" ? `Add ${noun}` : `Edit ${noun}`} size="lg">
        <form onSubmit={submit} noValidate className="space-y-5">
          <FieldGrid fields={fields} values={values} errors={errors} onChange={(name, value) => setValues((v) => ({ ...v, [name]: value }))} />
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <Button variant="secondary" onClick={() => setEditing(null)} disabled={saving}>Cancel</Button>
            <Button type="submit" loading={saving}>Save</Button>
          </div>
        </form>
      </Modal>
      <ConfirmDialog
        open={removeIndex !== null}
        onClose={() => setRemoveIndex(null)}
        title={`Remove this ${noun}?`}
        description="Any file attached to it is deleted too."
        confirmLabel="Remove"
        loading={saving}
        onConfirm={async () => {
          const ok = await onSave(entries.filter((_, i) => i !== removeIndex).map(clean), `${noun.charAt(0).toUpperCase()}${noun.slice(1)} removed`);
          if (ok !== undefined) setRemoveIndex(null);
        }}
      />
    </Card>
  );
}
