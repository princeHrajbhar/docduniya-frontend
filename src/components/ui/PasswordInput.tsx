"use client";

import { useState, type ComponentProps } from "react";
import { Input } from "./Field";

/** Password field with a show/hide toggle. */
export function PasswordInput(props: Omit<ComponentProps<typeof Input>, "type">) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Input {...props} type={visible ? "text" : "password"} className="pr-16" />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        className="absolute inset-y-0 right-0 px-3 text-xs font-semibold text-slate-500 hover:text-teal-700"
      >
        {visible ? "Hide" : "Show"}
      </button>
    </div>
  );
}
