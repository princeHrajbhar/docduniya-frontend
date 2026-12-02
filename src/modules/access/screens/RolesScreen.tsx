"use client";

import { pick } from "@/shared/lib/forms";
import { QueryState } from "@/shared/ui/data";
import { ActionButton, ActionForm, Checkbox, Grid, Input } from "@/shared/ui/forms";
import { PageHeading, Panel, StatusBadge, Table } from "@/shared/ui/ui";
import { useCreateRoleMutation, useDeleteRoleMutation, useGetRolesQuery } from "../api";

export function RolesScreen() {
  const [create] = useCreateRoleMutation();
  const [remove] = useDeleteRoleMutation();
  return (
    <>
      <PageHeading eyebrow="Access management" title="Roles & access" description="System roles are fixed. Create custom staff roles from the permission list." />
      <QueryState query={useGetRolesQuery()}>
        {({ roles, permissions }) => (
          <div className="space-y-6">
            <Panel title="Roles">
              <Table
                head={["Role", "Permissions", "Users", "Type", ""]}
                rows={roles.map((r) => ({
                  key: r.id,
                  cells: [
                    <span key="n"><span className="dd-text block font-bold">{r.name}</span><span className="dd-muted text-xs">{r.description}</span></span>,
                    <span key="p" className="block max-w-sm text-xs">{r.permissions?.join(", ") || "None"}</span>,
                    r.userCount ?? 0,
                    <StatusBadge key="t" value={r.isSystem ? "System" : "Custom"} />,
                    r.isSystem ? "" : <ActionButton key="d" action={() => remove(r.id).unwrap()} confirm="Confirm delete">Delete</ActionButton>,
                  ],
                }))}
              />
            </Panel>
            <Panel title="Create a role">
              <ActionForm submit="Create role" success="Role created." resetOnSuccess className="max-w-3xl" onSubmit={(form) => create({ ...pick(form, ["name", "description"]), permissions: form.getAll("permissions") }).unwrap()}>
                <Grid>
                  <Input name="name" title="Name" required minLength={2} maxLength={80} />
                  <Input name="description" title="Description" maxLength={500} />
                </Grid>
                <div className="grid gap-3 sm:grid-cols-2">
                  {permissions.map((p) => <Checkbox key={p.key} name="permissions" value={p.key} title={`${p.label} (${p.module})`} />)}
                </div>
              </ActionForm>
            </Panel>
          </div>
        )}
      </QueryState>
    </>
  );
}
