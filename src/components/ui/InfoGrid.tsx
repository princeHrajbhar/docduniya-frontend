import type { ReactNode } from "react";
import { cn } from "./cn";

/** Read-only label / value grid used on detail pages. Empty values are skipped. */
export function InfoGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <dl className={cn("grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2 lg:grid-cols-3", className)}>{children}</dl>;
}

export function Info({ label, children, wide }: { label: string; children: ReactNode; wide?: boolean }) {
  if (children === null || children === undefined || children === "" || (Array.isArray(children) && children.length === 0)) return null;
  return (
    <div className={wide ? "sm:col-span-2 lg:col-span-3" : undefined}>
      <dt className="text-slate-500">{label}</dt>
      <dd className="mt-0.5 font-medium break-words text-slate-900">{children}</dd>
    </div>
  );
}
