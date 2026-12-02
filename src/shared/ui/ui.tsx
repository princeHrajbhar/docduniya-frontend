import Link from "next/link";
import type { ReactNode } from "react";
import { cx } from "@/shared/components/ui/primitives";
import { ArrowRightIcon } from "@/shared/components/ui/icons";

/** The dashboard's building blocks (server-safe). Colours come from the .dd-theme variables. */

export const inputClass = "dd-input h-11 w-full rounded-xl px-3 text-sm transition";
export const textareaClass = "dd-input min-h-28 w-full rounded-xl px-3 py-3 text-sm transition";
export const buttonBase = "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-black transition disabled:cursor-not-allowed disabled:opacity-45";

export const label = (value: string) => value.replaceAll("_", " ").replaceAll("-", " ").replace(/^\w/, (c) => c.toUpperCase());

export const formatDate = (value?: string | null) =>
  value ? new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }) : "—";

export function PageHeading({ eyebrow, title, description, action }: { eyebrow?: string; title: ReactNode; description?: ReactNode; action?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-5">
      <div className="max-w-3xl">
        {eyebrow && <p className="dd-accent text-[11px] font-black tracking-[0.18em] uppercase">{eyebrow}</p>}
        <h1 className="dd-text mt-2 text-3xl font-black tracking-tight sm:text-4xl">{title}</h1>
        {description && <p className="dd-muted mt-3 max-w-2xl text-sm leading-6">{description}</p>}
      </div>
      {action && <div className="flex flex-wrap items-center gap-3">{action}</div>}
    </header>
  );
}

export function Panel({ eyebrow, title, action, children, className, id }: { eyebrow?: string; title?: string; action?: ReactNode; children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={cx("dd-border border-y py-5 sm:py-6", className)}>
      {title && (
        <div className="dd-border mb-5 flex flex-wrap items-start justify-between gap-4 border-b pb-5">
          <div className="min-w-0">
            {eyebrow && <p className="dd-accent text-[10px] font-black tracking-[0.18em] uppercase">{eyebrow}</p>}
            <h2 className="dd-text mt-1 text-xl font-black">{title}</h2>
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Metric({ label: name, value, detail, href }: { label: string; value: ReactNode; detail?: ReactNode; href?: string }) {
  const body = (
    <>
      <p className="dd-muted text-xs font-bold tracking-wider uppercase">{name}</p>
      <p className="dd-text mt-3 text-3xl font-black break-words">{value}</p>
      {detail && <p className="dd-muted mt-2 text-xs">{detail}</p>}
    </>
  );
  const cls = "dd-surface-muted block rounded-2xl border p-5";
  return href ? <Link href={href} className={cx(cls, "transition hover:border-brand-400")}>{body}</Link> : <div className={cls}>{body}</div>;
}

export function WorkspaceLink({ href, title, description, icon, eyebrow = "Dedicated workspace" }: { href: string; title: string; description: string; icon: ReactNode; eyebrow?: string }) {
  return (
    <Link href={href} className="dd-surface dd-shadow group flex items-center justify-between gap-5 rounded-2xl border p-5 transition hover:border-brand-400">
      <div className="flex items-center gap-4">
        <span className="dd-accent shrink-0 [&>svg]:h-6 [&>svg]:w-6">{icon}</span>
        <div>
          <p className="dd-accent text-[10px] font-black tracking-[0.18em] uppercase">{eyebrow}</p>
          <h2 className="dd-text mt-1 text-lg font-black">{title}</h2>
          <p className="dd-muted mt-1 text-xs leading-5">{description}</p>
        </div>
      </div>
      <ArrowRightIcon className="dd-accent h-5 w-5 shrink-0 -rotate-45 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </Link>
  );
}

export function StatusBadge({ value, children }: { value: string; children?: ReactNode }) {
  const v = value.toLowerCase();
  const tone = /^(verified|active|published|clear|enabled|public|done|open)$/.test(v)
    ? "dd-label-success"
    : /rejected|suspended|removed|locked|blocked|overdue/.test(v)
      ? "dd-label-danger"
      : /pending|review|unverified|inactive|hidden|needs|paused|missing/.test(v)
        ? "dd-label-warning"
        : "dd-label-neutral";
  return (
    <span className={cx("inline-flex items-center gap-1.5 text-[10px] font-black tracking-wider whitespace-nowrap uppercase", tone)}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {children ?? label(value)}
    </span>
  );
}

export function Signal({ title, detail, status }: { title: string; detail: ReactNode; status: string }) {
  return (
    <div className="dd-surface-muted flex items-center justify-between gap-4 rounded-2xl border px-4 py-3">
      <div className="min-w-0">
        <p className="dd-text text-sm font-bold">{title}</p>
        <p className="dd-muted mt-1 text-xs">{detail}</p>
      </div>
      <StatusBadge value={status} />
    </div>
  );
}

export function Notice({ tone = "warning", children }: { tone?: "success" | "warning" | "danger"; children: ReactNode }) {
  return (
    <div role={tone === "danger" ? "alert" : "status"} className={`dd-notice-${tone} rounded-xl border px-4 py-3 text-sm leading-6`}>
      {children}
    </div>
  );
}

export function Empty({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="dd-border rounded-2xl border border-dashed p-10 text-center">
      <p className="dd-text font-black">{title}</p>
      {description && <p className="dd-muted mx-auto mt-2 max-w-lg text-sm leading-6">{description}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

export function LoadingRows({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="dd-surface-muted h-16 animate-pulse rounded-2xl" />
      ))}
    </div>
  );
}

export function Table({ head, rows }: { head: string[]; rows: Array<{ key: string; cells: ReactNode[] }> }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="dd-muted text-[10px] tracking-wider uppercase">
          <tr>{head.map((h) => <th key={h} className="pr-4 pb-3 font-black">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key} className="dd-border border-t">
              {row.cells.map((cell, i) => <td key={i} className="dd-text-secondary py-4 pr-4 align-middle">{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Details({ items }: { items: Array<[string, ReactNode]> }) {
  return (
    <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map(([term, value]) => (
        <div key={term} className="min-w-0">
          <dt className="dd-muted text-[11px] font-bold tracking-wider uppercase">{term}</dt>
          <dd className="dd-text mt-1 text-sm font-medium break-words">{value || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

export function SmallLink({ href, children, primary }: { href: string; children: ReactNode; primary?: boolean }) {
  return <Link href={href} className={cx(buttonBase, primary ? "dd-button" : "dd-button-secondary", "text-xs")}>{children}</Link>;
}

export function ExternalFile({ url, children = "View file" }: { url?: string | null; children?: ReactNode }) {
  return url ? (
    <a href={url} target="_blank" rel="noreferrer" className="dd-accent text-xs font-bold hover:underline">{children}</a>
  ) : (
    <span className="dd-muted text-xs">No file</span>
  );
}

export function Pager({ page, total, limit, params }: { page: number; total: number; limit: number; params: Record<string, string | undefined> }) {
  const pages = Math.max(1, Math.ceil(total / limit));
  if (pages <= 1) return null;
  const href = (to: number) => {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) if (value && key !== "page") query.set(key, value);
    query.set("page", String(to));
    return `?${query}`;
  };
  return (
    <nav aria-label="Pagination" className="mt-5 flex items-center justify-end gap-3">
      {page > 1 && <SmallLink href={href(page - 1)}>Previous</SmallLink>}
      <span className="dd-muted text-xs font-bold">Page {page} of {pages}</span>
      {page < pages && <SmallLink href={href(page + 1)}>Next</SmallLink>}
    </nav>
  );
}

/** Reads `?key=value` search params as plain strings. */
export function readParams(raw: Record<string, string | string[] | undefined>) {
  const out: Record<string, string | undefined> = {};
  for (const [key, value] of Object.entries(raw)) out[key] = typeof value === "string" && value.trim() ? value.trim() : undefined;
  return { ...out, page: String(Math.max(1, Number(out.page) || 1)) } as Record<string, string | undefined> & { page: string };
}
