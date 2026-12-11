import { PHONE_PATTERN, normalisePhone, splitList } from "@/core/forms";
import { formatDate, humanize, localToday, toDateInput } from "@/core/format";

/**
 * Declarative field definitions. One definition drives the input, client-side validation,
 * conversion to the API payload and the read-only display, so a section is just config.
 */
/** `list`: comma-separated text in the form, a string array in the API. */
export type FieldKind = "text" | "textarea" | "select" | "date" | "time" | "number" | "checkbox" | "tel" | "email" | "list";

export type FieldDef = {
  /** Dotted path into the profile, e.g. "address.city". */
  name: string;
  label: string;
  kind?: FieldKind;
  required?: boolean;
  options?: readonly string[];
  optionLabel?: (value: string) => string;
  maxLength?: number;
  min?: number;
  max?: number;
  step?: string;
  /** Dates: must not be in the future. */
  past?: boolean;
  /** Full row on wide screens. */
  wide?: boolean;
  hint?: string;
  placeholder?: string;
};

export type FormValues = Record<string, string | boolean>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getPath(source: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((obj, key) => (obj && typeof obj === "object" ? (obj as Record<string, unknown>)[key] : undefined), source);
}

/** Profile data → form state (strings and booleans only). */
export function toFormValues(fields: readonly FieldDef[], source: unknown): FormValues {
  const out: FormValues = {};
  for (const f of fields) {
    const raw = getPath(source, f.name);
    if (f.kind === "checkbox") out[f.name] = Boolean(raw);
    else if (f.kind === "date") out[f.name] = toDateInput(raw as string | undefined);
    else if (f.kind === "list") out[f.name] = Array.isArray(raw) ? raw.join(", ") : "";
    else out[f.name] = raw === undefined || raw === null ? "" : String(raw);
  }
  return out;
}

export function validate(fields: readonly FieldDef[], values: FormValues): Record<string, string> {
  const errors: Record<string, string> = {};
  const today = localToday();
  for (const f of fields) {
    const v = values[f.name];
    if (f.kind === "checkbox") continue;
    const s = String(v ?? "").trim();
    if (!s) {
      if (f.required) errors[f.name] = `${f.label} is required`;
      continue;
    }
    if (f.kind === "list") {
      const items = splitList(s);
      if (f.max !== undefined && items.length > f.max) errors[f.name] = `At most ${f.max} entries`;
      else if (f.maxLength && items.some((x) => x.length > f.maxLength!)) errors[f.name] = `Each entry: max ${f.maxLength} characters`;
      continue;
    }
    if (f.maxLength && s.length > f.maxLength) errors[f.name] = `Max ${f.maxLength} characters`;
    if (f.kind === "tel" && !PHONE_PATTERN.test(normalisePhone(s))) errors[f.name] = "Enter a valid phone number (7–15 digits, optional +)";
    if (f.kind === "email" && !EMAIL.test(s)) errors[f.name] = "Enter a valid email";
    if (f.kind === "number") {
      const n = Number(s);
      if (!Number.isFinite(n)) errors[f.name] = "Enter a number";
      else if (f.min !== undefined && n < f.min) errors[f.name] = `At least ${f.min}`;
      else if (f.max !== undefined && n > f.max) errors[f.name] = `At most ${f.max}`;
    }
    if (f.kind === "date" && f.past && s > today) errors[f.name] = "Can't be in the future";
  }
  return errors;
}

/** Form state → flat payload: empty → null, numbers parsed, phones normalised. */
export function toPayload(fields: readonly FieldDef[], values: FormValues): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of fields) {
    const v = values[f.name];
    if (f.kind === "checkbox") {
      out[f.name] = Boolean(v);
      continue;
    }
    if (f.kind === "list") {
      out[f.name] = splitList(String(v ?? ""));
      continue;
    }
    const s = String(v ?? "").trim();
    if (!s) out[f.name] = null;
    else if (f.kind === "number") out[f.name] = Number(s);
    else if (f.kind === "tel") out[f.name] = normalisePhone(s);
    else if (f.kind === "email") out[f.name] = s.toLowerCase();
    else out[f.name] = s;
  }
  return out;
}

/**
 * Turns dotted keys into nested objects. A nested object whose values are all empty becomes
 * `null` (clears it); otherwise its empty keys are dropped (the backend's nested schemas are strict).
 */
export function nest(flat: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  const groups: Record<string, Record<string, unknown>> = {};
  for (const [key, value] of Object.entries(flat)) {
    const [head, ...rest] = key.split(".");
    if (rest.length === 0) out[key] = value;
    else (groups[head] ??= {})[rest.join(".")] = value;
  }
  for (const [head, group] of Object.entries(groups)) {
    const filled = Object.fromEntries(Object.entries(group).filter(([, v]) => v !== null && v !== undefined));
    out[head] = Object.keys(filled).length ? nest(filled) : null;
  }
  return out;
}

/** Drops null / undefined keys (for list entries and create requests). */
export function compact(obj: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== null && v !== undefined));
}

/** Human-readable value for read-only views. */
export function displayValue(f: FieldDef, source: unknown): string | null {
  const raw = getPath(source, f.name);
  if (raw === undefined || raw === null || raw === "") return null;
  if (f.kind === "checkbox") return raw ? "Yes" : "No";
  if (f.kind === "list") return Array.isArray(raw) && raw.length ? raw.join(", ") : null;
  if (f.kind === "date") return formatDate(raw as string);
  if (f.kind === "select") return (f.optionLabel ?? humanize)(String(raw));
  return String(raw);
}
