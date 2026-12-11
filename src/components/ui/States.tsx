import type { ReactNode } from "react";
import { errorMessage } from "@/core/api/errors";
import { Button } from "./Button";
import { cn } from "./cn";

export function EmptyState({ icon = "📭", title, description, action, className }: { icon?: string; title: string; description?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center px-6 py-12 text-center", className)}>
      <span aria-hidden="true" className="grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-2xl">{icon}</span>
      <h3 className="mt-4 text-base font-semibold text-slate-900">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/** Inline error for a failed query, with retry. */
export function ErrorState({ error, onRetry, title = "Couldn't load this", className }: { error: unknown; onRetry?: () => void; title?: string; className?: string }) {
  return (
    <div role="alert" className={cn("flex flex-col items-center px-6 py-12 text-center", className)}>
      <span aria-hidden="true" className="grid h-14 w-14 place-items-center rounded-2xl bg-rose-50 text-2xl">⚠️</span>
      <h3 className="mt-4 text-base font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500">{errorMessage(error)}</p>
      {onRetry && <Button variant="secondary" className="mt-5" onClick={onRetry}>Try again</Button>}
    </div>
  );
}

/** Full-area message for pages the user can't use. */
export function AccessDenied({ message = "Your role doesn't include access to this section. Ask an administrator if you need it." }: { message?: string }) {
  return <EmptyState icon="🔒" title="You don't have access" description={message} className="py-20" />;
}
