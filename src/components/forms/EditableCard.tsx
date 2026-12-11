"use client";

import { useState } from "react";
import { changedFields } from "@/core/forms";
import { displayValue, nest, toFormValues, toPayload, validate, type FieldDef, type FormValues } from "@/core/fieldDefs";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { FieldGrid } from "./FieldGrid";

type Props = {
  title: string;
  description?: string;
  fields: readonly FieldDef[];
  /** The record the fields read from (dotted paths). */
  source: unknown;
  /** Receives only the changed fields (nested, "" → null). Resolve to undefined on failure. */
  onSave: (changes: Record<string, unknown>) => Promise<unknown>;
  saving?: boolean;
  /** Cross-field rules the per-field checks can't express. */
  extraValidate?: (values: FormValues) => Record<string, string>;
  readOnly?: boolean;
};

/** A card with a read view and an inline editor driven by field definitions; saves only what changed. */
export function EditableCard({ title, description, fields, source, onSave, saving, extraValidate, readOnly }: Props) {
  const [editing, setEditing] = useState(false);
  const [values, setValues] = useState<FormValues>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  const startEditing = () => {
    setValues(toFormValues(fields, source));
    setErrors({});
    setEditing(true);
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    const found = { ...validate(fields, values), ...extraValidate?.(values) };
    setErrors(found);
    if (Object.keys(found).length) return;
    const before = nest(toPayload(fields, toFormValues(fields, source)));
    const after = nest(toPayload(fields, values));
    const changes = changedFields(before, after);
    if (Object.keys(changes).length === 0) return setEditing(false);
    const ok = await onSave(changes as Record<string, unknown>);
    if (ok !== undefined) setEditing(false);
  };

  const shown = fields.map((f) => ({ f, value: displayValue(f, source) })).filter((x) => x.value !== null);

  return (
    <Card>
      <CardHeader
        title={title}
        description={description}
        actions={!editing && !readOnly && <Button size="sm" variant="ghost" icon={<Icon name="edit" className="h-4 w-4" />} onClick={startEditing}>Edit</Button>}
      />
      <CardBody>
        {editing ? (
          <form onSubmit={save} noValidate className="space-y-5">
            <FieldGrid fields={fields} values={values} errors={errors} onChange={(name, value) => setValues((v) => ({ ...v, [name]: value }))} />
            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
              <Button variant="secondary" onClick={() => setEditing(false)} disabled={saving}>Cancel</Button>
              <Button type="submit" loading={saving}>Save</Button>
            </div>
          </form>
        ) : shown.length === 0 ? (
          <p className="text-sm text-slate-500">Nothing added yet.{!readOnly && <> <button type="button" onClick={startEditing} className="font-medium text-teal-700 hover:underline">Add details</button></>}</p>
        ) : (
          <dl className="grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
            {shown.map(({ f, value }) => (
              <div key={f.name} className={f.wide || f.kind === "textarea" || f.kind === "list" ? "sm:col-span-2 lg:col-span-3" : undefined}>
                <dt className="text-slate-500">{f.label}</dt>
                <dd className="mt-0.5 font-medium break-words whitespace-pre-line text-slate-900">{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </CardBody>
    </Card>
  );
}
