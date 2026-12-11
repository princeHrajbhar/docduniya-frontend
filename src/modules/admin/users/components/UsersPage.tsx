"use client";

import Link from "next/link";
import { useState } from "react";
import { errorMessage } from "@/core/api/errors";
import { formatDate } from "@/core/format";
import { useNotify } from "@/core/notifications/useNotify";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, Select } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Spinner";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { Table, Td, Th, Tr } from "@/components/ui/Table";
import { downloadUsersExport, isLocked, useAssignableRolesQuery, useUsersQuery, type UserListParams } from "../api";
import { CreateUserModal } from "./CreateUserModal";
import { RoleBadge } from "./RoleBadge";

const PAGE_SIZE = 20;

export function UsersPage() {
  const notify = useNotify();
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [isVerified, setIsVerified] = useState<UserListParams["isVerified"]>("");
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const debouncedSearch = useDebouncedValue(search.trim());

  const roles = useAssignableRolesQuery();
  const { data, isLoading, isFetching, isError, error, refetch } = useUsersQuery({ page, limit: PAGE_SIZE, search: debouncedSearch, role, isVerified });

  const onExport = async () => {
    setExporting(true);
    try {
      await downloadUsersExport({ search: debouncedSearch, role, isVerified });
      notify.success("Export ready", "Your download has started.");
    } catch (err) {
      notify.error(err, "Export failed");
    } finally {
      setExporting(false);
    }
  };

  const filtersActive = Boolean(debouncedSearch || role || isVerified);

  return (
    <>
      <PageHeader
        title="Users"
        description="Create accounts, assign roles and manage access."
        actions={
          <>
            <Button variant="secondary" icon={<Icon name="download" className="h-4 w-4" />} loading={exporting} onClick={onExport}>Export</Button>
            <Button icon={<Icon name="plus" className="h-4 w-4" />} onClick={() => setCreateOpen(true)}>Add user</Button>
          </>
        }
      />

      <Card>
        <div className="grid gap-3 border-b border-slate-100 p-4 sm:grid-cols-[1fr_200px_200px] sm:px-6">
          <label className="relative">
            <span className="sr-only">Search by email</span>
            <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search by email…" className="pl-9" type="search" />
          </label>
          <Select aria-label="Filter by role" value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }} placeholder="All roles" options={(roles.data ?? []).map((r) => ({ value: r.slug, label: r.name }))} />
          <Select
            aria-label="Filter by verification"
            value={isVerified}
            onChange={(e) => { setIsVerified(e.target.value as UserListParams["isVerified"]); setPage(1); }}
            placeholder="Any status"
            options={[{ value: "true", label: "Verified" }, { value: "false", label: "Not verified" }]}
          />
        </div>

        {isLoading ? (
          <div className="space-y-2 p-6">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-10" />)}</div>
        ) : isError ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : !data || data.items.length === 0 ? (
          <EmptyState
            icon="👤"
            title={filtersActive ? "No users match these filters" : "No users yet"}
            description={filtersActive ? "Try a different search or clear the filters." : "Add the first user to get started."}
            action={filtersActive ? <Button variant="secondary" onClick={() => { setSearch(""); setRole(""); setIsVerified(""); }}>Clear filters</Button> : undefined}
          />
        ) : (
          <div className={isFetching ? "opacity-60 transition-opacity" : undefined} aria-busy={isFetching}>
            <Table>
              <thead>
                <tr><Th>User</Th><Th>Role</Th><Th>Status</Th><Th>Failed sign-ins</Th><Th>Joined</Th><Th className="text-right">Actions</Th></tr>
              </thead>
              <tbody>
                {data.items.map((user) => (
                  <Tr key={user.id}>
                    <Td><span className="font-medium text-slate-900">{user.email}</span></Td>
                    <Td><RoleBadge role={user.role} /></Td>
                    <Td>
                      <div className="flex flex-wrap gap-1">
                        {user.isVerified ? <Badge tone="green">Verified</Badge> : <Badge tone="amber">Unverified</Badge>}
                        {isLocked(user) && <Badge tone="red">Locked</Badge>}
                      </div>
                    </Td>
                    <Td>{user.failedLoginAttempts}</Td>
                    <Td className="whitespace-nowrap">{formatDate(user.createdAt)}</Td>
                    <Td className="text-right">
                      <Link href={`/admin/users/${user.id}`} className="font-medium text-teal-700 hover:underline">Manage</Link>
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
            <Pagination pagination={data.pagination} onPageChange={setPage} disabled={isFetching} />
          </div>
        )}
      </Card>

      {roles.isError && <p className="mt-3 text-xs text-slate-500">Role filter unavailable: {errorMessage(roles.error)}</p>}
      <CreateUserModal open={createOpen} onClose={() => setCreateOpen(false)} />
    </>
  );
}
