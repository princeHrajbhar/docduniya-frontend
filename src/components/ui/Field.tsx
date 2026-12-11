import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "./cn";

export const controlStyles =
  "block w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500";

function controlState(invalid?: boolean) {
  return invalid
    ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
    : "border-slate-300 focus:border-teal-500 focus:ring-teal-500/20";
}

type FieldProps = {
  label: string;
  error?: string;
  hint?: ReactNode;
  required?: boolean;
  className?: string;
  /** Receives the generated id and aria props for the control. */
  children: (props: { id: string; "aria-invalid"?: boolean; "aria-describedby"?: string }) => ReactNode;
};

/** Label + control + hint + error, wired up for screen readers. */
export function Field({ label, error, hint, required, className, children }: FieldProps) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
        {required && <span className="ml-0.5 text-rose-600" aria-hidden="true">*</span>}
      </label>
      {children({
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": [hintId, errorId].filter(Boolean).join(" ") || undefined,
      })}
      {hint && !error && <p id={hintId} className="mt-1.5 text-xs text-slate-500">{hint}</p>}
      {error && <p id={errorId} role="alert" className="mt-1.5 text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}

type InputProps = ComponentProps<"input"> & { invalid?: boolean };
export function Input({ className, invalid, ...rest }: InputProps) {
  return <input className={cn(controlStyles, controlState(invalid ?? Boolean(rest["aria-invalid"])), className)} {...rest} />;
}

type TextareaProps = ComponentProps<"textarea"> & { invalid?: boolean };
export function Textarea({ className, invalid, rows = 4, ...rest }: TextareaProps) {
  return <textarea rows={rows} className={cn(controlStyles, controlState(invalid ?? Boolean(rest["aria-invalid"])), className)} {...rest} />;
}

export type SelectOption = { value: string; label: string };
type SelectProps = ComponentProps<"select"> & { invalid?: boolean; options: readonly SelectOption[]; placeholder?: string };
export function Select({ className, invalid, options, placeholder, ...rest }: SelectProps) {
  return (
    <select className={cn(controlStyles, "pr-8", controlState(invalid ?? Boolean(rest["aria-invalid"])), className)} {...rest}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  );
}

type CheckboxProps = Omit<ComponentProps<"input">, "type"> & { label: ReactNode; description?: ReactNode };
export function Checkbox({ label, description, className, ...rest }: CheckboxProps) {
  return (
    <label className={cn("flex cursor-pointer items-start gap-3", className)}>
      <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-teal-600" {...rest} />
      <span>
        <span className="block text-sm font-medium text-slate-800">{label}</span>
        {description && <span className="block text-xs text-slate-500">{description}</span>}
      </span>
    </label>
  );
}

type SwitchProps = { checked: boolean; onChange: (checked: boolean) => void; label: string; disabled?: boolean; description?: string };
export function Switch({ checked, onChange, label, disabled, description }: SwitchProps) {
  return (
    <label className={cn("flex items-center justify-between gap-4", disabled ? "opacity-60" : "cursor-pointer")}>
      <span>
        <span className="block text-sm font-medium text-slate-800">{label}</span>
        {description && <span className="block text-xs text-slate-500">{description}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600",
          checked ? "bg-teal-600" : "bg-slate-300",
        )}
      >
        <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform", checked ? "translate-x-5.5" : "translate-x-0.5")} />
      </button>
    </label>
  );
}
