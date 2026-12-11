"use client";

import { useState } from "react";
import { useApiAction } from "@/core/notifications/useApiAction";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Spinner";
import { ErrorState } from "@/components/ui/States";
import { useDeleteRoleMutation, useRolesQuery, type Role } from "../api";
import { RoleFormModal } from "./RoleFormModal";

export function RolesPage() {
  const run = useApiAction();
  const { data, isLoading, isError, error, refetch } = useRolesQuery();
  const [deleteRole, deleting] = useDeleteRoleMutation();
  const [editing, setEditing] = useState<Role | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [toDelete, setToDelete] = useState<Role | null>(null);

  const openForm = (role: Role | null) => {
    setEditing(role);
    setFormOpen(true);
  };
  const labelOf = (key: string) => data?.permissions.find((p) => p.key === key)?.label ?? key;

  return (
    <>
      <PageHeader
        title="Roles & permissions"
        description="Control what each kind of staff account can see and do."
        actions={<Button icon={<Icon name="plus" className="h-4 w-4" />} onClick={() => openForm(null)}>New role</Button>}
      />

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-48" />)}</div>
      ) : isError || !data ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.roles.map((role) => (
            <article key={role.id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-semibold text-slate-900">{role.name}</h2>
                  <code className="text-xs text-slate-500">{role.slug}</code>
                </div>
                <div className="flex flex-wrap justify-end gap-1">
                  {role.isSystem && <Badge tone="violet">System</Badge>}
                  {!role.isAssignable && <Badge tone="amber">Not assignable</Badge>}
                </div>
              </div>
              {role.description && <p className="mt-3 text-sm text-slate-600">{role.description}</p>}
              <div className="mt-4 flex flex-wrap gap-1.5">
                {role.slug === "super-admin" ? (
                  <Badge tone="violet">All permissions</Badge>
                ) : role.permissions.length === 0 ? (
                  <span className="text-xs text-slate-400">No admin permissions</span>
                ) : (
                  role.permissions.map((p) => <Badge key={p} tone="teal">{labelOf(p)}</Badge>)
                )}
              </div>
              <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm">
                <span className="text-slate-500"><Icon name="users" className="mr-1 inline h-4 w-4" />{role.userCount} user{role.userCount === 1 ? "" : "s"}</span>
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" onClick={() => openForm(role)}>Edit</Button>
                  {!role.isSystem && (
                    <Button variant="ghost" size="sm" className="text-rose-700 hover:bg-rose-50" onClick={() => setToDelete(role)} disabled={role.userCount > 0} title={role.userCount > 0 ? "Reassign its users first" : undefined}>
                      Delete
                    </Button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {data && <RoleFormModal open={formOpen} onClose={() => setFormOpen(false)} role={editing} catalog={data.permissions} />}
      <ConfirmDialog
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        loading={deleting.isLoading}
        title="Delete this role?"
        description={<>The role <strong>{toDelete?.name}</strong> will be removed. This can&apos;t be undone.</>}
        confirmLabel="Delete role"
        onConfirm={async () => {
          if (!toDelete) return;
          const ok = await run(() => deleteRole(toDelete.id).unwrap(), { success: "Role deleted" });
          if (ok) setToDelete(null);
        }}
      />
    </>
  );
}
