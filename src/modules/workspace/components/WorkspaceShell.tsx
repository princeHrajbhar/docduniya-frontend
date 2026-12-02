"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { logout } from "@/modules/auth/actions";
import { AlertTriangleIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, DashboardIcon, LogoutIcon, MenuIcon, UserIcon, XIcon } from "@/shared/components/ui/icons";
import { cx } from "@/shared/components/ui/primitives";
import type { Role } from "@/shared/types/auth";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { AREAS, type NavItem } from "../navigation";
import { setMobileOpen, toggleGroup, toggleSidebar } from "../ui.slice";
import { ThemeFrame, ThemeToggle } from "./theme";

const matches = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

function SidebarLink({ item, pathname, collapsed, nested, onNavigate }: { item: NavItem; pathname: string; collapsed: boolean; nested?: boolean; onNavigate: () => void }) {
  const selected = matches(pathname, item.href);
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      title={collapsed ? item.label : undefined}
      aria-current={selected ? "page" : undefined}
      className={cx(
        "flex items-center border-l-2 text-sm font-bold transition",
        nested ? "h-10" : "h-12",
        collapsed ? "justify-center px-2" : nested ? "gap-3 px-3" : "gap-3 px-4",
        selected ? "dd-accent border-brand-500" : "dd-text-secondary border-transparent hover:text-[var(--dd-text)]",
      )}
    >
      <item.icon className={cx("shrink-0", nested ? "h-[17px] w-[17px]" : "h-[19px] w-[19px]")} />
      <span className={collapsed ? "md:hidden" : ""}>{item.label}</span>
    </Link>
  );
}

function Brand({ href, collapsed }: { href: string; collapsed: boolean }) {
  return (
    <Link href={href} aria-label="DocDuniya dashboard home" className="flex min-w-0 items-center gap-2 overflow-hidden text-xl font-black">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-600 text-lg text-white">✚</span>
      <span className={cx("dd-text tracking-tight", collapsed && "md:hidden")}>
        Doc<span className="dd-accent">Duniya</span>
      </span>
    </Link>
  );
}

export function WorkspaceShell({ role, name, email, accountRole, permissions, children }: { role: Role; name: string; email: string; accountRole: string; permissions: string[]; children: ReactNode }) {
  const pathname = usePathname();
  const area = AREAS[role];
  const dispatch = useAppDispatch();
  const { sidebarCollapsed: collapsed, mobileOpen, closedGroups } = useAppSelector((state) => state.ui);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && dispatch(setMobileOpen(false));
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen, dispatch]);

  const isStaff = accountRole === "admin" || accountRole === "super-admin";
  const can = (permission?: string) =>
    !permission || accountRole === "super-admin" || (permission === "platform.admin" ? isStaff : permissions.includes(permission));
  const groups = area.groups.map((g) => ({ ...g, items: g.items.filter((i) => can(i.permission)) })).filter((g) => g.items.length > 0);
  const current = [area.home, ...area.groups.flatMap((g) => g.items)].find((i) => matches(pathname, i.href));
  const initials = name.split(/[\s.@]+/).filter((p) => p && !/^(dr|prof)$/i.test(p)).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "U";
  const close = () => dispatch(setMobileOpen(false));

  return (
    <ThemeFrame className="relative flex h-dvh min-h-0 flex-1 overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_8%_4%,rgba(56,115,88,.09),transparent_26%)]" />

      {mobileOpen && <button type="button" aria-label="Close dashboard navigation" className="fixed inset-0 z-40 bg-slate-950/35 md:hidden" onClick={close} />}

      <aside
        className={cx(
          "dd-surface fixed inset-y-0 left-0 z-50 flex h-dvh min-h-0 w-72 flex-col border-r p-3 transition-[width,transform] duration-300 md:relative md:inset-auto md:translate-x-0",
          collapsed ? "md:w-20" : "md:w-72",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 shrink-0 items-center justify-between gap-2 px-1">
          <Brand href={area.home.href} collapsed={collapsed} />
          <button type="button" onClick={close} className="dd-text-secondary grid h-11 w-11 place-items-center md:hidden" aria-label="Close navigation">
            <XIcon className="h-[18px] w-[18px]" />
          </button>
        </div>

        <nav aria-label="Dashboard" className="mt-4 min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain pr-1">
          <SidebarLink item={area.home} pathname={pathname} collapsed={collapsed} onNavigate={close} />
          {groups.map((group) => {
            const active = group.items.some((i) => matches(pathname, i.href));
            const open = !closedGroups[group.label];
            return (
              <div key={group.label} className="dd-border border-b pb-2">
                <button
                  type="button"
                  onClick={() => dispatch(toggleGroup(group.label))}
                  title={collapsed ? group.label : undefined}
                  aria-expanded={open}
                  className={cx("flex h-10 w-full items-center text-xs font-black tracking-[0.12em] uppercase transition", collapsed ? "justify-center px-2" : "gap-3 px-3", active ? "dd-accent" : "dd-muted")}
                >
                  <group.icon className="h-[17px] w-[17px] shrink-0" />
                  <span className={cx("min-w-0 flex-1 truncate text-left", collapsed && "md:hidden")}>{group.label}</span>
                  <ChevronDownIcon className={cx("h-[15px] w-[15px] shrink-0 transition-transform", collapsed && "md:hidden", open && "rotate-180")} />
                </button>
                {open && (
                  <div className="mt-1 space-y-1">
                    {group.items.map((item) => <SidebarLink key={item.href} item={item} pathname={pathname} collapsed={collapsed} nested onNavigate={close} />)}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="dd-border shrink-0 space-y-2 border-t pt-3">
          <Link href={area.profile} onClick={close} title={collapsed ? "My profile" : undefined} className="dd-text-secondary flex h-11 items-center justify-center gap-2 px-2 text-sm font-bold">
            <UserIcon className="h-[17px] w-[17px]" />
            <span className={collapsed ? "md:hidden" : ""}>My profile</span>
          </Link>
          <form action={logout}>
            <button type="submit" title={collapsed ? "Sign out" : undefined} className="dd-label-danger flex h-11 w-full items-center justify-center gap-2 px-2 text-sm font-bold">
              <LogoutIcon className="h-[17px] w-[17px]" />
              <span className={collapsed ? "md:hidden" : ""}>Sign out</span>
            </button>
          </form>
          <button type="button" onClick={() => dispatch(toggleSidebar())} className="dd-muted hidden h-10 w-full items-center justify-center md:flex" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
            {collapsed ? <ChevronRightIcon className="h-[18px] w-[18px]" /> : <ChevronLeftIcon className="h-[18px] w-[18px]" />}
          </button>
        </div>
      </aside>

      <div className="relative z-10 flex h-dvh min-w-0 flex-1 flex-col overflow-hidden">
        <header className="dd-surface z-30 flex h-20 shrink-0 items-center justify-between gap-2 border-b px-3 sm:px-5 md:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button type="button" onClick={() => dispatch(setMobileOpen(true))} className="dd-text-secondary grid h-11 w-11 shrink-0 place-items-center md:hidden" aria-label="Open dashboard navigation" aria-expanded={mobileOpen}>
              <MenuIcon className="h-[19px] w-[19px]" />
            </button>
            <div className="min-w-0">
              <p className="dd-accent truncate text-[10px] font-black tracking-[0.2em] uppercase">{area.workspace}</p>
              <nav aria-label="Breadcrumb" className="mt-1 flex min-w-0 items-center gap-1.5 text-sm font-bold">
                <Link href={area.home.href} className="dd-muted hidden shrink-0 items-center gap-2 sm:inline-flex">
                  <DashboardIcon className="h-4 w-4" /> Dashboard
                </Link>
                {current && (
                  <>
                    <ChevronRightIcon className="dd-muted hidden h-4 w-4 shrink-0 sm:block" />
                    <Link href={current.href} className="dd-text truncate">{current.label}</Link>
                  </>
                )}
              </nav>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <ThemeToggle />
            <Link href="/" target="_blank" className="dd-text-secondary hidden text-sm font-bold lg:inline">Public site ↗</Link>
            <div className="hidden max-w-52 text-right sm:block">
              <p className="dd-text truncate text-xs font-bold">{email}</p>
              <p className="dd-accent mt-0.5 text-[10px] font-black tracking-widest uppercase">{accountRole.replaceAll("-", " ")}</p>
            </div>
            <Link href={area.profile} className="dd-surface-muted dd-text grid h-10 w-10 shrink-0 place-items-center rounded-full border text-xs font-black" aria-label="Open my profile">
              {initials}
            </Link>
          </div>
        </header>

        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain px-3 py-5 sm:px-5 sm:py-7 md:px-8">
          <div className="mx-auto w-full max-w-[1600px]">
            {!current || can(current.permission) ? children : (
              <div className="grid min-h-[60vh] place-items-center">
                <div className="dd-notice-warning max-w-lg rounded-3xl border p-8 text-center">
                  <AlertTriangleIcon className="mx-auto h-8 w-8" />
                  <h1 className="dd-text mt-5 text-2xl font-black">Module access required</h1>
                  <p className="dd-muted mt-3 leading-7">Your role does not include access to this module. Ask a Super Admin to update the role permissions.</p>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </ThemeFrame>
  );
}
