"use client";

import { logout } from "@/modules/auth/actions";
import { QueryState } from "@/shared/ui/data";
import { ActionButton, ActionForm, Grid, Input } from "@/shared/ui/forms";
import { formatDate, Notice, PageHeading, Panel, StatusBadge } from "@/shared/ui/ui";
import { useChangePasswordMutation, useGetMeQuery, useGetMySessionsQuery, useLogoutAllMutation } from "../api";

/** The account and security page shared by every workspace. */
export function SecurityScreen() {
  const me = useGetMeQuery();
  const sessions = useGetMySessionsQuery();
  const [changePassword] = useChangePasswordMutation();
  const [logoutAll] = useLogoutAllMutation();

  return (
    <>
      <PageHeading eyebrow="Account" title="Security" description="Manage your password and the devices signed in to your account." />
      <div className="space-y-6">
        {me.data?.mustChangePassword && <Notice>Your password was set by an administrator. Change it now.</Notice>}
        <Panel
          eyebrow="Sessions"
          title="Signed-in devices"
          action={<ActionButton tone="danger" confirm="Confirm: sign out everywhere" action={async () => { await logoutAll().unwrap(); await logout(); }}>Sign out all devices</ActionButton>}
        >
          <QueryState query={sessions}>
            {(list) => (
              <ul className="space-y-2">
                {list.map((s) => (
                  <li key={s.id} className="dd-surface-muted flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3">
                    <div className="min-w-0">
                      <p className="dd-text truncate text-sm font-bold">{s.userAgent || "Unknown device"}</p>
                      <p className="dd-muted text-xs">{s.ip ?? "Unknown address"} · last used {formatDate(s.lastUsedAt)}</p>
                    </div>
                    <StatusBadge value="active" />
                  </li>
                ))}
              </ul>
            )}
          </QueryState>
        </Panel>
        <Panel eyebrow="Password" title="Change password">
          <ActionForm submit="Update password" success="Password updated. Other devices have been signed out." resetOnSuccess className="max-w-2xl" onSubmit={(form) => changePassword(Object.fromEntries(form) as Record<string, string>).unwrap()}>
            <p className="dd-muted text-xs">8+ characters with upper and lower case, a number and a symbol.</p>
            <Grid>
              <Input name="currentPassword" title="Current password" type="password" required autoComplete="current-password" wide />
              <Input name="newPassword" title="New password" type="password" required minLength={8} autoComplete="new-password" />
              <Input name="confirmPassword" title="Confirm new password" type="password" required autoComplete="new-password" />
            </Grid>
          </ActionForm>
        </Panel>
      </div>
    </>
  );
}
