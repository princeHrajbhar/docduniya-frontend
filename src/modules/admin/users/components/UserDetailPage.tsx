"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { describeUserAgent, formatDateTime, timeAgo } from "@/core/format";
import { useApiAction } from "@/core/notifications/useApiAction";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Field, Input, Select, Switch } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { FullPageLoader, Skeleton } from "@/components/ui/Spinner";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { emailField, passwordField } from "@/modules/auth/schemas";
import { useCurrentUser } from "@/modules/auth/hooks/useCurrentUser";
import {
  isLocked,
  useAssignableRolesQuery,
  useDeleteUserMutation,
  useRevokeAllUserSessionsMutation,
  useRevokeUserSessionMutation,
  useSetVerificationMutation,
  useUnlockUserMutation,
  useUpdateUserMutation,
  useUserQuery,
  useUserSessionsQuery,
  type AdminUser,
} from "../api";
import { generateTemporaryPassword } from "../password";
import { RoleBadge } from "./RoleBadge";

export function UserDetailPage({ userId }: { userId: string }) {
  const { data: user, isLoading, isError, error, refetch } = useUserQuery(userId);
  const me = useCurrentUser();

  if (isLoading) return <FullPageLoader label="Loading user" />;
  if (isError || !user) return <ErrorState error={error} onRetry={refetch} title="Couldn't load this user" />;

  const isSelf = me?.userId === user.id;
  return (
    <>
      <Link href="/admin/users" className="text-sm font-medium text-teal-700 hover:underline">← All users</Link>
      <div className="mt-4 mb-6 flex flex-wrap items-center gap-4">
        <Avatar name={user.email} size="lg" />
        <div className="min-w-0">
          <h1 className="break-all text-2xl font-bold text-slate-900">{user.email}</h1>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <RoleBadge role={user.role} />
            {user.isVerified ? <Badge tone="green">Verified</Badge> : <Badge tone="amber">Unverified</Badge>}
            {isLocked(user) && <Badge tone="red">Locked until {formatDateTime(user.lockedUntil)}</Badge>}
            {isSelf && <Badge tone="blue">This is you</Badge>}
          </div>
        </div>
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="space-y-6">
          <AccountCard user={user} isSelf={isSelf} />
          <SecurityCard user={user} isSelf={isSelf} />
        </div>
        <div className="space-y-6">
          <SessionsCard userId={user.id} isSelf={isSelf} />
          {!isSelf && <DangerZone user={user} />}
        </div>
      </div>
    </>
  );
}

const accountSchema = z.object({ email: emailField, role: z.string().min(1, "Choose a role") });
type AccountValues = z.input<typeof accountSchema>;

function AccountCard({ user, isSelf }: { user: AdminUser; isSelf: boolean }) {
  const run = useApiAction();
  const roles = useAssignableRolesQuery();
  const [update, { isLoading }] = useUpdateUserMutation();
  const { register, handleSubmit, reset, formState: { errors, isDirty } } = useForm<AccountValues>({
    resolver: zodResolver(accountSchema),
    values: { email: user.email, role: user.role },
  });

  const roleOptions = (roles.data ?? []).map((r) => ({ value: r.slug, label: r.name }));
  if (!roleOptions.some((o) => o.value === user.role)) roleOptions.unshift({ value: user.role, label: user.role });

  const onSubmit = handleSubmit(async (values) => {
    const email = values.email.trim().toLowerCase();
    const changes = { ...(email !== user.email ? { email } : {}), ...(values.role !== user.role ? { role: values.role } : {}) };
    if (Object.keys(changes).length === 0) return;
    await run(() => update({ id: user.id, changes }).unwrap(), { success: "User updated" });
  });

  return (
    <Card>
      <CardHeader title="Account details" description={`Created ${formatDateTime(user.createdAt)}`} />
      <CardBody>
        <form onSubmit={onSubmit} noValidate className="space-y-5">
          <Field label="Email address" error={errors.email?.message} required>
            {(a) => <Input {...a} {...register("email")} type="email" autoComplete="off" />}
          </Field>
          <Field label="Role" error={errors.role?.message} required hint={isSelf ? "You can't remove your own super-admin role." : "Changing the role changes what this user can access immediately."}>
            {(a) => <Select {...a} {...register("role")} options={roleOptions} />}
          </Field>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" disabled={!isDirty || isLoading} onClick={() => reset()}>Discard</Button>
            <Button type="submit" loading={isLoading} disabled={!isDirty}>Save changes</Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}

function SecurityCard({ user, isSelf }: { user: AdminUser; isSelf: boolean }) {
  const run = useApiAction();
  const [setVerification, verification] = useSetVerificationMutation();
  const [unlock, unlocking] = useUnlockUserMutation();
  const [passwordOpen, setPasswordOpen] = useState(false);
  const locked = isLocked(user);

  return (
    <Card>
      <CardHeader title="Access & security" />
      <CardBody className="space-y-5">
        <Switch
          label="Email verified"
          description={isSelf ? "You can't unverify your own account." : "Unverified accounts can't sign in."}
          checked={user.isVerified}
          disabled={verification.isLoading || (isSelf && user.isVerified)}
          onChange={(isVerified) => run(() => setVerification({ id: user.id, isVerified }).unwrap(), { success: isVerified ? "Account verified" : "Account marked unverified" })}
        />
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
          <div>
            <p className="text-sm font-medium text-slate-800">Sign-in lock</p>
            <p className="text-xs text-slate-500">
              {locked ? `Locked after ${user.failedLoginAttempts} failed attempts.` : `${user.failedLoginAttempts} recent failed attempt(s). Not locked.`}
            </p>
          </div>
          <Button variant="secondary" size="sm" disabled={!locked && user.failedLoginAttempts === 0} loading={unlocking.isLoading} onClick={() => run(() => unlock(user.id).unwrap(), { success: "Account unlocked" })}>
            Unlock & reset attempts
          </Button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
          <div>
            <p className="text-sm font-medium text-slate-800">Password</p>
            <p className="text-xs text-slate-500">Set a new temporary password for this user.</p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => setPasswordOpen(true)}>Set password</Button>
        </div>
      </CardBody>
      <SetPasswordModal user={user} open={passwordOpen} onClose={() => setPasswordOpen(false)} />
    </Card>
  );
}

function SetPasswordModal({ user, open, onClose }: { user: AdminUser; open: boolean; onClose: () => void }) {
  const run = useApiAction();
  const [update, { isLoading }] = useUpdateUserMutation();
  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<{ password: string }>({
    resolver: zodResolver(z.object({ password: passwordField })),
    defaultValues: { password: "" },
  });
  useEffect(() => {
    if (!open) reset();
  }, [open, reset]);

  const onSubmit = handleSubmit(async ({ password }) => {
    const ok = await run(() => update({ id: user.id, changes: { password } }).unwrap(), { success: "Password updated" });
    if (ok) onClose();
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      locked={isLoading}
      title="Set a new password"
      description={`For ${user.email}. Share it securely and ask them to change it after signing in.`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>Cancel</Button>
          <Button type="submit" form="set-password-form" loading={isLoading}>Set password</Button>
        </>
      }
    >
      <form id="set-password-form" onSubmit={onSubmit} noValidate>
        <Field label="New password" error={errors.password?.message} required>
          {(a) => (
            <div className="flex gap-2">
              <Input {...a} {...register("password")} autoComplete="new-password" spellCheck={false} className="font-mono" />
              <Button variant="secondary" onClick={() => setValue("password", generateTemporaryPassword(), { shouldValidate: true })}>Generate</Button>
            </div>
          )}
        </Field>
      </form>
    </Modal>
  );
}

function SessionsCard({ userId, isSelf }: { userId: string; isSelf: boolean }) {
  const run = useApiAction();
  const sessions = useUserSessionsQuery(userId);
  const [revoke, revoking] = useRevokeUserSessionMutation();
  const [revokeAll, revokingAll] = useRevokeAllUserSessionsMutation();
  const [confirmAll, setConfirmAll] = useState(false);

  return (
    <Card>
      <CardHeader
        title="Active sessions"
        description="Devices this user is signed in on."
        actions={
          !isSelf && (sessions.data?.length ?? 0) > 0 ? (
            <Button variant="danger-outline" size="sm" onClick={() => setConfirmAll(true)}>Sign out everywhere</Button>
          ) : undefined
        }
      />
      {sessions.isLoading ? (
        <CardBody className="space-y-3">{[0, 1].map((i) => <Skeleton key={i} className="h-12" />)}</CardBody>
      ) : sessions.isError ? (
        <ErrorState error={sessions.error} onRetry={sessions.refetch} />
      ) : !sessions.data?.length ? (
        <EmptyState icon="💤" title="No active sessions" description="This user isn't signed in anywhere." />
      ) : (
        <ul className="divide-y divide-slate-100">
          {sessions.data.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <p className="font-medium text-slate-900">{describeUserAgent(s.userAgent)}</p>
                <p className="text-xs text-slate-500">{s.ip ?? "Unknown IP"} · Active {timeAgo(s.lastUsedAt ?? s.createdAt)} · Expires {formatDateTime(s.expiresAt)}</p>
              </div>
              {!isSelf && (
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={revoking.isLoading}
                  onClick={() => run(() => revoke({ userId, sessionId: s.id }).unwrap(), { success: "Session ended" })}
                >
                  Sign out
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      <ConfirmDialog
        open={confirmAll}
        onClose={() => setConfirmAll(false)}
        loading={revokingAll.isLoading}
        title="End all sessions?"
        description="The user will be signed out on every device immediately."
        confirmLabel="End all sessions"
        onConfirm={async () => {
          const ok = await run(() => revokeAll(userId).unwrap(), { success: (r) => `Ended ${r.data.revokedCount} session(s)` });
          if (ok) setConfirmAll(false);
        }}
      />
    </Card>
  );
}

function DangerZone({ user }: { user: AdminUser }) {
  const router = useRouter();
  const run = useApiAction();
  const [remove, { isLoading }] = useDeleteUserMutation();
  const [open, setOpen] = useState(false);

  return (
    <Card className="border-rose-200">
      <CardHeader title="Danger zone" />
      <CardBody className="flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-sm text-sm text-slate-600">Permanently delete this account, its sessions and its profile. This can&apos;t be undone.</p>
        <Button variant="danger" onClick={() => setOpen(true)}>Delete user</Button>
      </CardBody>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        loading={isLoading}
        title="Delete this user?"
        description={<>This permanently deletes <strong className="break-all">{user.email}</strong>.</>}
        confirmText={user.email}
        confirmLabel="Delete permanently"
        onConfirm={async () => {
          const ok = await run(() => remove(user.id).unwrap(), { success: "User deleted" });
          if (ok) router.replace("/admin/users");
        }}
      />
    </Card>
  );
}
