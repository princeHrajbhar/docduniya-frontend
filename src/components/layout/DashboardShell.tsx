"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { PORTAL_LABELS, type Portal } from "@/core/auth/portals";
import { can } from "@/core/auth/types";
import { useCurrentUser } from "@/modules/auth/hooks/useCurrentUser";
import { useSignOut } from "@/modules/auth/hooks/useSignOut";
import { Avatar } from "../ui/Avatar";
import { Badge } from "../ui/Badge";
import { cn } from "../ui/cn";
import { Icon } from "../ui/Icon";
import type { NavItem, NavSection } from "./nav.types";

function isActive(pathname: string, item: NavItem) {
  return item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function Sidebar({ portal, sections, onNavigate }: { portal: Portal; sections: NavSection[]; onNavigate?: () => void }) {
  const pathname = usePathname();
  const user = useCurrentUser();
  const visible = sections
    .map((section) => ({ ...section, items: section.items.filter((item) => (!item.permission || can(user, item.permission)) && (!item.roles || Boolean(user && item.roles.includes(user.role)))) }))
    .filter((section) => section.items.length > 0);

  return (
    <div className="flex h-full flex-col bg-slate-900 text-slate-300">
      <div className="flex h-16 shrink-0 items-center gap-2 px-5">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold text-white">
          <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-lg bg-teal-500 text-white">✚</span>
          DocDuniya
        </Link>
        <Badge tone="teal" className="ml-auto bg-teal-500/15 text-teal-200 ring-teal-400/30">{PORTAL_LABELS[portal]}</Badge>
      </div>
      <nav aria-label={`${PORTAL_LABELS[portal]} navigation`} className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
        {visible.map((section, i) => (
          <div key={section.title ?? i}>
            {section.title && <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">{section.title}</p>}
            <ul className="space-y-1">
              {section.items.map((item) => {
                const active = isActive(pathname, item);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                        active ? "bg-teal-500/15 text-white" : "hover:bg-white/5 hover:text-white",
                      )}
                    >
                      <Icon name={item.icon} className={cn("h-5 w-5", active ? "text-teal-300" : "text-slate-400")} />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  );
}

function UserMenu({ portal, accountHref }: { portal: Portal; accountHref: string }) {
  const user = useCurrentUser();
  const { signOut, pending } = useSignOut(portal);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!user) return null;
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2 rounded-xl p-1.5 pr-2 hover:bg-slate-100"
      >
        <Avatar name={user.email} size="sm" />
        <span className="hidden max-w-48 truncate text-sm font-medium text-slate-700 sm:block">{user.email}</span>
        <Icon name="chevronDown" className="h-4 w-4 text-slate-400" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
          <div className="border-b border-slate-100 px-4 py-3">
            <p className="truncate text-sm font-semibold text-slate-900">{user.email}</p>
            <p className="mt-0.5 text-xs capitalize text-slate-500">{user.role.replace(/-/g, " ")}</p>
          </div>
          <Link role="menuitem" href={accountHref} onClick={() => setOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50">
            <Icon name="lock" className="h-4 w-4 text-slate-400" /> Account & security
          </Link>
          <button role="menuitem" type="button" disabled={pending} onClick={signOut} className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-rose-700 hover:bg-rose-50 disabled:opacity-50">
            <Icon name="logout" className="h-4 w-4" /> {pending ? "Signing out…" : "Sign out"}
          </button>
        </div>
      )}
    </div>
  );
}

/** Layout of every signed-in area: sidebar (drawer on mobile), top bar and content. */
export function DashboardShell({ portal, sections, accountHref, children }: { portal: Portal; sections: NavSection[]; accountHref: string; children: ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pathname = usePathname();
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setDrawerOpen(false);
  }

  return (
    <div className="min-h-dvh bg-slate-50">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow">
        Skip to content
      </a>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">
        <Sidebar portal={portal} sections={sections} />
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <button type="button" aria-label="Close navigation" onClick={() => setDrawerOpen(false)} className="absolute inset-0 bg-slate-900/50" />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] shadow-2xl">
            <Sidebar portal={portal} sections={sections} onNavigate={() => setDrawerOpen(false)} />
          </div>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation"
            className="grid h-10 w-10 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
          >
            <Icon name="menu" className="h-6 w-6" />
          </button>
          <div className="flex-1" />
          <UserMenu portal={portal} accountHref={accountHref} />
        </header>
        <main id="main" className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
