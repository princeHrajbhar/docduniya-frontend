/** Turning FormData into the JSON bodies the backend's strict validators accept. */

const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();

/**
 * The listed fields, omitting blank ones. With `clearable`, a blank field is sent as
 * `null`, which the backend's PATCH routes read as "remove this value".
 */
export function pick(form: FormData, keys: string[], clearable = false) {
  const out: Record<string, string | null> = {};
  for (const key of keys) {
    if (!form.has(key)) continue;
    const value = text(form, key);
    if (value) out[key] = value;
    else if (clearable) out[key] = null;
  }
  return out;
}

export function numbers(form: FormData, keys: string[], clearable = false) {
  const out: Record<string, number | null> = {};
  for (const key of keys) {
    if (!form.has(key)) continue;
    const value = text(form, key);
    if (value) out[key] = Number(value);
    else if (clearable) out[key] = null;
  }
  return out;
}

/** "Hindi, English" -> ["Hindi", "English"] */
export const list = (form: FormData, key: string) =>
  [...new Set(text(form, key).split(",").map((item) => item.trim()).filter(Boolean))];

/** The address fields, or `undefined` when all are blank. */
export function address(form: FormData) {
  const value = pick(form, ["line1", "line2", "city", "state", "postalCode", "country"]);
  if (!value.line1 && !value.city && !value.state && !value.postalCode) return undefined;
  return { country: "India", ...value };
}
