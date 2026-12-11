"use client";

import { cn } from "./cn";

export type TabItem<T extends string> = { value: T; label: string; count?: number };

/** Segmented tabs that filter content on the same page. */
export function Tabs<T extends string>({ items, value, onChange, label }: { items: readonly TabItem<T>[]; value: T; onChange: (value: T) => void; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1">
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          role="tab"
          aria-selected={value === item.value}
          onClick={() => onChange(item.value)}
          className={cn(
            "shrink-0 rounded-lg px-3.5 py-1.5 text-sm font-medium transition",
            value === item.value ? "bg-white text-teal-700 shadow-sm" : "text-slate-600 hover:text-slate-900",
          )}
        >
          {item.label}
          {item.count !== undefined && <span className="ml-1.5 text-xs text-slate-400">{item.count}</span>}
        </button>
      ))}
    </div>
  );
}
