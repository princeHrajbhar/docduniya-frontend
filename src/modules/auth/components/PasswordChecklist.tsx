"use client";

import { useWatch, type Control, type FieldValues, type Path } from "react-hook-form";
import { cn } from "@/components/ui/cn";
import { PASSWORD_RULES } from "../schemas";

/** Live password-policy feedback with a strength bar. */
export function PasswordChecklist({ value }: { value: string }) {
  const passed = PASSWORD_RULES.filter((rule) => rule.test(value)).length;
  const strength = value ? passed / PASSWORD_RULES.length : 0;
  const label = !value ? "" : strength < 0.6 ? "Weak" : strength < 1 ? "Almost there" : "Strong";
  const color = strength < 0.6 ? "bg-rose-500" : strength < 1 ? "bg-amber-500" : "bg-emerald-500";

  return (
    <div className="mt-2" aria-live="polite">
      <div className="flex items-center gap-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200">
          <div className={cn("h-full rounded-full transition-all", color)} style={{ width: `${strength * 100}%` }} />
        </div>
        {label && <span className="text-xs font-medium text-slate-600">{label}</span>}
      </div>
      <ul className="mt-2 grid grid-cols-1 gap-1 text-xs sm:grid-cols-2">
        {PASSWORD_RULES.map((rule) => {
          const ok = rule.test(value);
          return (
            <li key={rule.id} className={cn("flex items-center gap-1.5", ok ? "text-emerald-700" : "text-slate-500")}>
              <span aria-hidden="true">{ok ? "✓" : "○"}</span>
              {rule.label}
              <span className="sr-only">{ok ? "(met)" : "(not met)"}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Live checklist bound to a react-hook-form field (useWatch is React-Compiler safe; watch() isn't). */
export function WatchedPasswordChecklist<T extends FieldValues>({ control, name }: { control: Control<T>; name: Path<T> }) {
  const value = useWatch({ control, name });
  return <PasswordChecklist value={typeof value === "string" ? value : ""} />;
}
