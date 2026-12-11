"use client";

import { useRef, type ClipboardEvent, type KeyboardEvent } from "react";
import { cn } from "@/components/ui/cn";

const LENGTH = 6;

/**
 * Six single-digit boxes. Handles typing over a filled box, paste, SMS / password-manager
 * autofill of the whole code into one box, arrow keys and backspace.
 */
export function OtpInput({ value, onChange, invalid, disabled, autoFocus }: { value: string; onChange: (value: string) => void; invalid?: boolean; disabled?: boolean; autoFocus?: boolean }) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  // Keep positions stable: an empty box is a space, so "1 3" never collapses to "13".
  const slots = Array.from({ length: LENGTH }, (_, i) => (/\d/.test(value[i] ?? "") ? value[i] : " "));

  const focus = (index: number) => {
    const el = refs.current[Math.max(0, Math.min(LENGTH - 1, index))];
    el?.focus();
    el?.select();
  };
  const emit = (next: string[]) => onChange(next.join("").replace(/\s+$/, ""));

  /** Writes digits starting at `index` (one when typing, several when pasting or autofilling). */
  const fill = (index: number, digits: string) => {
    const next = slots.slice();
    let i = index;
    for (const d of digits) {
      if (i >= LENGTH) break;
      next[i++] = d;
    }
    emit(next);
    focus(i);
  };

  const onKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Backspace") {
      event.preventDefault();
      const next = slots.slice();
      if (slots[index] !== " ") {
        next[index] = " ";
        emit(next);
      } else if (index > 0) {
        next[index - 1] = " ";
        emit(next);
        focus(index - 1);
      }
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      focus(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      focus(index + 1);
    }
  };

  const onPaste = (index: number, event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "");
    event.preventDefault();
    if (pasted) fill(pasted.length >= LENGTH ? 0 : index, pasted.slice(0, LENGTH));
  };

  return (
    <div role="group" aria-label="One-time code" className="flex justify-between gap-2">
      {slots.map((slot, index) => (
        <input
          key={index}
          ref={(el) => {
            refs.current[index] = el;
          }}
          value={slot.trim()}
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          disabled={disabled}
          autoFocus={autoFocus && index === 0}
          aria-label={`Digit ${index + 1}`}
          onFocus={(e) => e.target.select()}
          onPaste={(e) => onPaste(index, e)}
          onKeyDown={(e) => onKeyDown(index, e)}
          onChange={(e) => {
            const typed = e.target.value.replace(/\D/g, "");
            if (!typed) return;
            // A full code (SMS / password-manager autofill) always starts at the first box.
            if (typed.length >= LENGTH) return fill(0, typed.slice(0, LENGTH));
            // Typing into a filled box gives "old + new": keep only the new digit.
            const overwrite = slot !== " " && typed.length === 2;
            fill(index, overwrite ? (typed.replace(slot, "") || slot) : typed);
          }}
          className={cn(
            "h-12 w-full min-w-0 rounded-xl border bg-white text-center text-xl font-semibold text-slate-900 outline-none focus:ring-2 sm:h-14",
            invalid ? "border-rose-400 focus:ring-rose-500/20" : "border-slate-300 focus:border-teal-500 focus:ring-teal-500/20",
          )}
        />
      ))}
    </div>
  );
}
