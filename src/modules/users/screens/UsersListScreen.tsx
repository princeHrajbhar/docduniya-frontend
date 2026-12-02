"use client";

import { ListScreen } from "@/shared/ui/data";
import { formatDate, label, SmallLink, StatusBadge } from "@/shared/ui/ui";
import { useGetAssignableRolesQuery, useListUsersQuery } from "../api";
import type { AdminUser } from "../types";

export function UsersListScreen() {
  const roles = useGetAssignableRolesQuery().data ?? [];
  return (
    <ListScreen<AdminUser>
      eyebrow="Access management"
      title="Users and profiles"
      description="Create accounts, change roles, unlock sign-ins and revoke sessions."
      action={
        <>
          {/* A plain link: this downloads a file, so it must not be client-side navigation. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/admin/users/export" className="dd-button-secondary rounded-xl px-4 py-2.5 text-sm font-black">Export Excel</a>
          <SmallLink href="/admin/users/add" primary>Create user</SmallLink>
        </>
      }
      panelTitle="Registered users"
      useList={useListUsersQuery}
      search="Search by email"
      filters={[
        { name: "role", all: "All roles", options: roles.map((r): [string, string] => [r.slug, r.name]) },
        { name: "isVerified", all: "Any verification", options: [["true", "Verified"], ["false", "Unverified"]] },
      ]}
      head={["Email", "Role", "Verification", "Lock", "Created", ""]}
      empty="No users found"
      row={(u) => ({
        key: u.id,
        cells: [
          <span key="e" className="dd-text font-bold">{u.email}</span>,
          label(u.role),
          <StatusBadge key="v" value={u.isVerified ? "Verified" : "Unverified"} />,
          <StatusBadge key="l" value={u.lockedUntil && new Date(u.lockedUntil) > new Date() ? "Locked" : "Open"} />,
          formatDate(u.createdAt),
          <SmallLink key="m" href={`/admin/users/${u.id}`}>Manage</SmallLink>,
        ],
      })}
    />
  );
}
