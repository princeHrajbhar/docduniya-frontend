import { humanize } from "./format";

/** Enum values → <Select> options with readable labels. */
export const options = <T extends string>(values: readonly T[], label: (v: T) => string = humanize) =>
  values.map((value) => ({ value, label: label(value) }));

/** Adds or removes a value from a list (checkbox groups). */
export function toggle<T>(list: readonly T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

/** A fresh key so a retried booking is never processed twice by the backend. */
export function newIdempotencyKey(prefix = "web"): string {
  const random = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `${prefix}-${random}`;
}
