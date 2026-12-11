"use client";

import { useState, type ReactNode } from "react";
import type { FieldDef, FormValues } from "@/core/fieldDefs";
import { FieldGrid } from "@/components/forms/FieldGrid";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

export type Row = { key: string; values: FormValues; keep: { _id?: string } & Record<string, unknown>; results?: Row[] };

let seq = 0;
export const newRowKey = () => `r${++seq}`;

type Props = {
  title: string;
  noun: string;
  max: number;
  fields: readonly FieldDef[];
  rows: Row[];
  onChange: (rows: Row[]) => void;
  errors: Record<string, Record<string, string>>;
  summary: (values: Record<string, unknown>) => string;
  defaults?: FormValues;
  /** Extra editor below a row's fields (lab results). */
  renderExtra?: (row: Row, update: (row: Row) => void) => ReactNode;
  compact?: boolean;
};

/** Inline add / edit / remove for one repeating clinical section. */
export function RowsEditor({ title, noun, max, fields, rows, onChange, errors, summary, defaults, renderExtra, compact }: Props) {
  const [open, setOpen] = useState<Set<string>>(() => new Set(rows.filter((r) => errors[r.key]).map((r) => r.key)));
  const isOpen = (key: string) => open.has(key) || Boolean(errors[key]);
  const toggle = (key: string) => setOpen((prev) => {
    const next = new Set(prev);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    return next;
  });
  const update = (row: Row) => onChange(rows.map((r) => (r.key === row.key ? row : r)));
  const add = () => {
    const row: Row = { key: newRowKey(), values: { ...defaults }, keep: {} };
    onChange([...rows, row]);
    setOpen((prev) => new Set(prev).add(row.key));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className={compact ? "text-sm font-medium text-slate-800" : "text-sm font-semibold text-slate-900"}>{title} <span className="font-normal text-slate-400">{rows.length || ""}</span></h3>
        <Button size="sm" variant="secondary" icon={<Icon name="plus" className="h-4 w-4" />} onClick={add} disabled={rows.length >= max}>Add {noun}</Button>
      </div>
      {rows.length > 0 && (
        <ul className="space-y-2">
          {rows.map((row) => (
            <li key={row.key} className="rounded-xl border border-slate-200">
              <div className="flex items-center justify-between gap-2 px-3 py-2">
                <button type="button" onClick={() => toggle(row.key)} className="min-w-0 flex-1 truncate text-left text-sm text-slate-800" aria-expanded={isOpen(row.key)}>
                  {summary(row.values) || <span className="text-slate-400">New {noun}</span>}
                  {errors[row.key] && <span className="ml-2 text-xs text-rose-600">needs attention</span>}
                </button>
                <Button size="sm" variant="ghost" aria-label={isOpen(row.key) ? "Collapse" : "Edit"} onClick={() => toggle(row.key)}><Icon name={isOpen(row.key) ? "chevronDown" : "edit"} className="h-4 w-4" /></Button>
                <Button size="sm" variant="ghost" aria-label={`Remove ${noun}`} onClick={() => onChange(rows.filter((r) => r.key !== row.key))}><Icon name="trash" className="h-4 w-4 text-rose-600" /></Button>
              </div>
              {isOpen(row.key) && (
                <div className="space-y-4 border-t border-slate-100 p-3">
                  <FieldGrid fields={fields} values={row.values} errors={errors[row.key] ?? {}} onChange={(name, value) => update({ ...row, values: { ...row.values, [name]: value } })} />
                  {renderExtra?.(row, update)}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
