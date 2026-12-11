import Link from "next/link";
import type { ReactNode } from "react";
import { Skeleton } from "./Spinner";

export function StatCard({ label, value, icon, hint, href, loading }: { label: string; value: ReactNode; icon: string; hint?: ReactNode; href?: string; loading?: boolean }) {
  const body = (
    <div className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="min-w-0">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        {loading ? <Skeleton className="mt-2 h-8 w-20" /> : <p className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">{value}</p>}
        {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
      </div>
      <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-teal-50 text-xl">{icon}</span>
    </div>
  );
  return href ? <Link href={href} className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-teal-600">{body}</Link> : body;
}
