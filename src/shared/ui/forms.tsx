"use client";

import { useState, type ReactNode } from "react";
import { errorText } from "@/shared/api/baseApi";
import { Spinner, cx } from "@/shared/components/ui/primitives";
import { buttonBase, inputClass, label as labelOf, textareaClass } from "./ui";

type Tone = "primary" | "secondary" | "danger";
type Outcome = { ok: boolean; text: string } | null;

const toneClass: Record<Tone, string> = { primary: "dd-button", secondary: "dd-button-secondary", danger: "dd-button-danger" };

/** Runs one request at a time and keeps what to tell the user about it. */
function useRequest(success?: string) {
  const [pending, setPending] = useState(false);
  const [outcome, setOutcome] = useState<Outcome>(null);
  async function run(work: () => Promise<unknown>) {
    setPending(true);
    setOutcome(null);
    try {
      await work();
      setOutcome(success ? { ok: true, text: success } : null);
      return true;
    } catch (error) {
      setOutcome({ ok: false, text: errorText(error) });
      return false;
    } finally {
      setPending(false);
    }
  }
  return { pending, outcome, run };
}

/** A form whose values are handed to a mutation. What was typed stays if the backend rejects it. */
export function ActionForm({ onSubmit, children, submit, success, tone = "primary", resetOnSuccess, className }: {
  onSubmit: (form: FormData) => Promise<unknown>;
  children: ReactNode;
  submit: string;
  success?: string;
  tone?: Tone;
  resetOnSuccess?: boolean;
  className?: string;
}) {
  const { pending, outcome, run } = useRequest(success);
  return (
    <form
      className={cx("space-y-4", className)}
      onSubmit={async (event) => {
        event.preventDefault();
        const element = event.currentTarget;
        const data = new FormData(element);
        if ((await run(() => onSubmit(data))) && resetOnSuccess) element.reset();
      }}
    >
      {children}
      {outcome && (
        <p role={outcome.ok ? "status" : "alert"} className={cx("rounded-xl border px-4 py-3 text-sm", outcome.ok ? "dd-notice-success" : "dd-notice-danger")}>{outcome.text}</p>
      )}
      <button type="submit" disabled={pending} aria-busy={pending} className={cx(buttonBase, toneClass[tone])}>
        {pending && <Spinner />}
        {submit}
      </button>
    </form>
  );
}

/** A one-click mutation. With `confirm`, the first click asks and the second runs it. */
export function ActionButton({ action, children, tone = "secondary", confirm }: { action: () => Promise<unknown>; children: ReactNode; tone?: Tone; confirm?: string }) {
  const { pending, outcome, run } = useRequest();
  const [armed, setArmed] = useState(false);

  function click() {
    if (confirm && !armed) return setArmed(true);
    setArmed(false);
    void run(action);
  }

  return (
    <span className="inline-flex max-w-full flex-col items-start gap-1">
      <button type="button" onClick={click} onBlur={() => setArmed(false)} disabled={pending} aria-busy={pending} className={cx(buttonBase, toneClass[armed ? "danger" : tone], "text-xs")}>
        {pending && <Spinner />}
        {armed ? confirm : children}
      </button>
      {outcome && !outcome.ok && <span role="alert" className="dd-label-danger max-w-xs text-xs">{outcome.text}</span>}
    </span>
  );
}

// ── Fields ─────────────────────────────────────────────────────────────────

function Wrap({ title, hint, required, wide, children }: { title: string; hint?: string; required?: boolean; wide?: boolean; children: ReactNode }) {
  return (
    <label className={cx("block", wide && "sm:col-span-2")}>
      <span className="dd-muted mb-2 block text-[11px] font-bold tracking-wider uppercase">
        {title}
        {required && <span className="dd-label-danger"> *</span>}
      </span>
      {children}
      {hint && <span className="dd-muted mt-2 block text-xs leading-5">{hint}</span>}
    </label>
  );
}

type Common = { name: string; title: string; hint?: string; required?: boolean; wide?: boolean };

export function Input({ name, title, hint, required, wide, ...props }: Common & Omit<React.ComponentProps<"input">, "name" | "title">) {
  return (
    <Wrap title={title} hint={hint} required={required} wide={wide}>
      <input name={name} required={required} className={cx(inputClass, props.type === "file" && "py-2")} {...props} />
    </Wrap>
  );
}

export function Select({ name, title, hint, required, wide, options, defaultValue, placeholder = "Select" }: Common & { options: Array<string | [string, string]>; defaultValue?: string; placeholder?: string }) {
  return (
    <Wrap title={title} hint={hint} required={required} wide={wide}>
      <select name={name} required={required} defaultValue={defaultValue ?? ""} className={inputClass}>
        <option value="">{placeholder}</option>
        {options.map((option) => {
          const [value, text] = Array.isArray(option) ? option : [option, labelOf(option)];
          return <option key={value} value={value}>{text}</option>;
        })}
      </select>
    </Wrap>
  );
}

export function TextArea({ name, title, hint, required, wide = true, defaultValue, maxLength }: Common & { defaultValue?: string; maxLength?: number }) {
  return (
    <Wrap title={title} hint={hint} required={required} wide={wide}>
      <textarea name={name} required={required} defaultValue={defaultValue} maxLength={maxLength} className={textareaClass} />
    </Wrap>
  );
}

export function Checkbox({ name, value, title, defaultChecked, required }: { name: string; value?: string; title: string; defaultChecked?: boolean; required?: boolean }) {
  return (
    <label className="dd-text-secondary flex items-start gap-3 text-sm">
      <input type="checkbox" name={name} value={value} defaultChecked={defaultChecked} required={required} className="mt-0.5 h-4 w-4 shrink-0 accent-brand-600" />
      <span>{title}</span>
    </label>
  );
}

export function Grid({ children }: { children: ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-2">{children}</div>;
}
