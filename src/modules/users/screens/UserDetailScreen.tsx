"use client";

import { useParams, useRouter } from "next/navigation";
import { pick } from "@/shared/lib/forms";
import { QueryState } from "@/shared/ui/data";
import { ActionButton, ActionForm, Grid, Input, Select } from "@/shared/ui/forms";
import { Details, Empty, formatDate, label, PageHeading, Panel, SmallLink, StatusBadge } from "@/shared/ui/ui";
import {
  useDeleteUserMutation, useGetAssignableRolesQuery, useGetUserQuery, useGetUserSessionsQuery, useRevokeSessionsMutation,
  useSetUserVerifiedMutation, useUnlockUserMutation, useUpdateUserMutation,
} from "../api";
import type { AdminUser } from "../types";

export function UserDetailScreen() {
  const { id } = useParams<{ id: string }>();
  return <QueryState query={useGetUserQuery(id)}>{(user) => <Detail user={user} />}</QueryState>;
}

function Detail({ user }: { user: AdminUser }) {
  const router = useRouter();
  const roles = useGetAssignableRolesQuery().data ?? [];
  const sessions = useGetUserSessionsQuery(user.id);
  const [update] = useUpdateUserMutation();
  const [setVerified] = useSetUserVerifiedMutation();
  const [unlock] = useUnlockUserMutation();
  const [revoke] = useRevokeSessionsMutation();
  const [remove] = useDeleteUserMutation();
  const locked = Boolean(user.lockedUntil && new Date(user.lockedUntil) > new Date());

  return (
    <div className="space-y-6">
      <PageHeading eyebrow="Account" title={user.email} action={<SmallLink href="/admin/users">All users</SmallLink>} />
      <Panel title="Account state">
        <Details items={[
          ["Role", label(user.role)],
          ["Verification", <StatusBadge key="v" value={user.isVerified ? "Verified" : "Unverified"} />],
          ["Lock", <StatusBadge key="l" value={locked ? "Locked" : "Open"} />],
          ["Failed sign-ins", String(user.failedLoginAttempts)],
          ["Created", formatDate(user.createdAt)],
        ]} />
        <div className="mt-5 flex flex-wrap gap-3">
          <ActionButton action={() => setVerified({ id: user.id, isVerified: !user.isVerified }).unwrap()} confirm={user.isVerified ? "Confirm unverify" : undefined}>{user.isVerified ? "Remove verification" : "Mark verified"}</ActionButton>
          {locked && <ActionButton action={() => unlock(user.id).unwrap()}>Unlock account</ActionButton>}
          <ActionButton tone="danger" confirm="Confirm: delete account and its profiles" action={async () => { await remove(user.id).unwrap(); router.push("/admin/users"); }}>Delete user</ActionButton>
        </div>
      </Panel>
      <Panel title="Edit account">
        <ActionForm submit="Save changes" success="Account updated." className="max-w-2xl" onSubmit={(form) => update({ id: user.id, body: pick(form, ["email", "role", "password"]) }).unwrap()}>
          <Grid>
            <Input name="email" title="Email" type="email" defaultValue={user.email} />
            <Select name="role" title="Role" options={roles.map((r): [string, string] => [r.slug, r.name])} defaultValue={user.role} />
            <Input name="password" title="New password" type="password" autoComplete="new-password" hint="Leave blank to keep the current one." wide />
          </Grid>
        </ActionForm>
      </Panel>
      <Panel title="Active sessions" action={<ActionButton tone="danger" confirm="Confirm revoke all" action={() => revoke({ id: user.id }).unwrap()}>Revoke all</ActionButton>}>
        <QueryState query={sessions}>
          {(list) => list.length ? (
            <ul className="space-y-2">
              {list.map((s) => (
                <li key={s.id} className="dd-surface-muted flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3">
                  <div className="min-w-0">
                    <p className="dd-text truncate text-sm font-bold">{s.userAgent || "Unknown device"}</p>
                    <p className="dd-muted text-xs">{s.ip ?? "Unknown address"} · {formatDate(s.lastUsedAt)}</p>
                  </div>
                  <ActionButton action={() => revoke({ id: user.id, sessionId: s.id }).unwrap()}>Revoke</ActionButton>
                </li>
              ))}
            </ul>
          ) : <Empty title="Not signed in anywhere" />}
        </QueryState>
      </Panel>
    </div>
  );
}
