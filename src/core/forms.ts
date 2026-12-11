/**
 * Form helpers shared by profile editors.
 *
 * The backend's PATCH endpoints treat `null` as "clear this field" and ignore absent keys,
 * so we send only what changed and turn emptied text into `null`.
 */

type Plain = Record<string, unknown>;

function normalise(value: unknown): unknown {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed === "" ? null : trimmed;
  }
  return value ?? null;
}

function same(a: unknown, b: unknown): boolean {
  return JSON.stringify(normalise(a)) === JSON.stringify(normalise(b));
}

/** Fields of `next` that differ from `initial`, with "" → null. */
export function changedFields<T extends Plain>(initial: T, next: T): Partial<Record<keyof T, unknown>> {
  const out: Partial<Record<keyof T, unknown>> = {};
  for (const key of Object.keys(next) as (keyof T)[]) {
    if (!same(initial[key], next[key])) out[key] = normalise(next[key]);
  }
  return out;
}

/** For create requests: drop empty values entirely instead of sending null. */
export function withoutEmpty<T extends Plain>(values: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(values)
      .map(([k, v]) => [k, typeof v === "string" ? v.trim() : v])
      .filter(([, v]) => v !== "" && v !== null && v !== undefined && !(Array.isArray(v) && v.length === 0)),
  ) as Partial<T>;
}

/** "English, Hindi , " → ["English", "Hindi"] (unique, trimmed). */
export function splitList(value: string): string[] {
  return [...new Set(value.split(",").map((s) => s.trim()).filter(Boolean))];
}

/** Optional number input → number | null. */
export function toNumberOrNull(value: string | number | null | undefined): number | null {
  if (value === "" || value === null || value === undefined) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/** Shared phone rule (backend: optional +, 7–15 digits; spaces, dashes and brackets allowed). */
export const PHONE_PATTERN = /^\+?[1-9]\d{6,14}$/;
export function normalisePhone(value: string): string {
  return value.replace(/[\s\-().]/g, "");
}
