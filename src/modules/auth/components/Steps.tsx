import { cx } from "@/shared/components/ui/primitives";

export const DOCTOR_STEPS = ["Account", "Verify email", "Personal", "Professional", "Organization"];
export const SIGNUP_STEPS = ["Account", "Verify email", "Dashboard"];
export const PATIENT_STEPS = ["Account", "Verify email", "Health profile"];

export function Steps({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="mb-8 flex w-full flex-wrap gap-x-4 gap-y-2" aria-label="Registration progress">
      {steps.map((title, i) => (
        <li key={title} aria-current={i === current ? "step" : undefined} className={cx("flex items-center gap-2 text-xs font-bold", i === current ? "dd-text" : "dd-muted")}>
          <span className={cx("grid h-6 w-6 place-items-center rounded-full border text-[10px]", i <= current ? "border-brand-300 bg-brand-300 text-brand-950" : "dd-border")}>
            {i < current ? "✓" : i + 1}
          </span>
          {title}
        </li>
      ))}
    </ol>
  );
}
