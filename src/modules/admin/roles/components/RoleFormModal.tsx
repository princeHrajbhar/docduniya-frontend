"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import type { Permission } from "@/core/auth/types";
import { useApiAction } from "@/core/notifications/useApiAction";
import { Button } from "@/components/ui/Button";
import { Checkbox, Field, Input, Switch, Textarea } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { useCreateRoleMutation, useUpdateRoleMutation, type PermissionInfo, type Role } from "../api";

const schema = z.object({
  name: z.string().trim().min(2, "At least 2 characters").max(80),
  slug: z.string().trim().toLowerCase().regex(/^$|^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Lowercase letters, numbers and dashes only").max(80),
  description: z.string().trim().max(500),
  permissions: z.array(z.string()),
  isAssignable: z.boolean(),
});
type Values = z.infer<typeof schema>;

export function RoleFormModal({ open, onClose, role, catalog }: { open: boolean; onClose: () => void; role: Role | null; catalog: PermissionInfo[] }) {
  const run = useApiAction();
  const [createRole, creating] = useCreateRoleMutation();
  const [updateRole, updating] = useUpdateRoleMutation();
  const busy = creating.isLoading || updating.isLoading;
  const systemSuperAdmin = role?.slug === "super-admin";

  const { register, handleSubmit, control, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(schema),
    values: {
      name: role?.name ?? "",
      slug: role?.slug ?? "",
      description: role?.description ?? "",
      permissions: role?.permissions ?? [],
      isAssignable: role?.isAssignable ?? true,
    },
  });

  const modules = [...new Set(catalog.map((p) => p.module))];

  const onSubmit = handleSubmit(async (values) => {
    const body = {
      name: values.name,
      description: values.description || undefined,
      permissions: values.permissions as Permission[],
      ...(values.slug ? { slug: values.slug } : {}),
    };
    const ok = role
      ? await run(() => updateRole({ id: role.id, changes: { ...body, isAssignable: values.isAssignable } }).unwrap(), { success: "Role updated" })
      : await run(() => createRole(body).unwrap(), { success: "Role created" });
    if (ok) onClose();
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      locked={busy}
      size="lg"
      title={role ? `Edit role: ${role.name}` : "Create a role"}
      description="Roles decide which admin sections a staff member can use. Changes apply on their next request."
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={busy}>Cancel</Button>
          <Button type="submit" form="role-form" loading={busy}>{role ? "Save role" : "Create role"}</Button>
        </>
      }
    >
      <form id="role-form" onSubmit={onSubmit} noValidate className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Name" error={errors.name?.message} required>
            {(a) => <Input {...a} {...register("name")} placeholder="e.g. Support agent" />}
          </Field>
          <Field label="Slug" error={errors.slug?.message} hint={role?.isSystem ? "System role slugs can't change." : "Optional. Generated from the name if empty."}>
            {(a) => <Input {...a} {...register("slug")} placeholder="support-agent" disabled={role?.isSystem} className="font-mono" />}
          </Field>
        </div>
        <Field label="Description" error={errors.description?.message}>
          {(a) => <Textarea {...a} {...register("description")} rows={2} placeholder="What is this role for?" />}
        </Field>

        <fieldset>
          <legend className="mb-3 text-sm font-medium text-slate-700">Permissions</legend>
          {systemSuperAdmin ? (
            <p className="rounded-xl bg-violet-50 px-4 py-3 text-sm text-violet-800">Super-admins always have every permission.</p>
          ) : (
            <Controller
              control={control}
              name="permissions"
              render={({ field }) => (
                <div className="space-y-4">
                  {modules.map((module) => (
                    <div key={module} className="rounded-xl border border-slate-200 p-4">
                      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">{module}</p>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {catalog.filter((p) => p.module === module).map((p) => (
                          <Checkbox
                            key={p.key}
                            label={p.label}
                            description={<code className="text-[11px]">{p.key}</code>}
                            checked={field.value.includes(p.key)}
                            onChange={(e) => field.onChange(e.target.checked ? [...field.value, p.key] : field.value.filter((k) => k !== p.key))}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            />
          )}
        </fieldset>

        {role && !systemSuperAdmin && (
          <Controller
            control={control}
            name="isAssignable"
            render={({ field }) => (
              <Switch label="Assignable to users" description="When off, this role can't be given to anyone new." checked={field.value} onChange={field.onChange} />
            )}
          />
        )}
      </form>
    </Modal>
  );
}
