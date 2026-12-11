"use client";

import { humanize, localToday } from "@/core/format";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/Field";
import { cn } from "@/components/ui/cn";
import type { FieldDef, FormValues } from "@/core/fieldDefs";

type Props = {
  fields: readonly FieldDef[];
  values: FormValues;
  errors: Record<string, string>;
  onChange: (name: string, value: string | boolean) => void;
};

/** Renders a two-column grid of inputs from field definitions. */
export function FieldGrid({ fields, values, errors, onChange }: Props) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {fields.map((f) => {
        if (f.kind === "checkbox") {
          return (
            <Checkbox key={f.name} className={cn("self-end", f.wide && "sm:col-span-2")} label={f.label} description={f.hint} checked={Boolean(values[f.name])} onChange={(e) => onChange(f.name, e.target.checked)} />
          );
        }
        const value = String(values[f.name] ?? "");
        return (
          <Field key={f.name} label={f.label} required={f.required} error={errors[f.name]} hint={f.hint} className={f.wide || f.kind === "textarea" || f.kind === "list" ? "sm:col-span-2" : undefined}>
            {(a) =>
              f.kind === "select" ? (
                <Select {...a} value={value} onChange={(e) => onChange(f.name, e.target.value)} placeholder={f.required ? "Select…" : "—"} options={(f.options ?? []).map((o) => ({ value: o, label: (f.optionLabel ?? humanize)(o) }))} />
              ) : f.kind === "textarea" ? (
                <Textarea {...a} rows={3} value={value} maxLength={f.maxLength} placeholder={f.placeholder} onChange={(e) => onChange(f.name, e.target.value)} />
              ) : f.kind === "list" ? (
                <Input {...a} value={value} placeholder={f.placeholder ?? "Separate with commas"} onChange={(e) => onChange(f.name, e.target.value)} />
              ) : (
                <Input
                  {...a}
                  type={f.kind === "number" ? "number" : f.kind ?? "text"}
                  inputMode={f.kind === "number" ? "decimal" : undefined}
                  value={value}
                  maxLength={f.maxLength}
                  min={f.min}
                  max={f.kind === "date" && f.past ? localToday() : f.max}
                  step={f.step}
                  placeholder={f.placeholder}
                  onChange={(e) => onChange(f.name, e.target.value)}
                />
              )
            }
          </Field>
        );
      })}
    </div>
  );
}
