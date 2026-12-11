"use client";

import { useState } from "react";
import type { Portal } from "@/core/auth/portals";
import { describeUserAgent, formatDateTime, timeAgo } from "@/core/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Spinner";
import { ErrorState } from "@/components/ui/States";
import { useMySessionsQuery } from "@/modules/auth/api";
import { ChangePasswordForm } from "@/modules/auth/components/ChangePasswordForm";
import { useCurrentUser } from "@/modules/auth/hooks/useCurrentUser";
import { useSignOut } from "@/modules/auth/hooks/useSignOut";

/** Account & security page, shared by every portal. */
export function AccountSecurity({ portal }: { portal: Portal }) {
  const user = useCurrentUser();
  const sessions = useMySessionsQuery();
  const { signOutEverywhere, pending } = useSignOut(portal);
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <>
      <PageHeader title="Account & security" description="Manage your password and the devices signed in to your account." />
      <div className="grid gap-6 xl:grid-cols-[1fr_1.2fr]">
        <div className="space-y-6">
          <Card>
            <CardHeader title="Account" />
            <CardBody>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between gap-4"><dt className="text-slate-500">Email</dt><dd className="break-all text-right font-medium text-slate-900">{user?.email}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-slate-500">Role</dt><dd className="font-medium capitalize text-slate-900">{user?.role.replace(/-/g, " ")}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-slate-500">Email verified</dt><dd>{user?.isVerified ? <Badge tone="green">Verified</Badge> : <Badge tone="amber">Not verified</Badge>}</dd></div>
              </dl>
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Change password" description="You'll stay signed in on this device." />
            <CardBody><ChangePasswordForm /></CardBody>
          </Card>
        </div>

        <Card className="self-start">
          <CardHeader
            title="Active sessions"
            description="Devices currently signed in to your account. If you don't recognise one, sign out everywhere and change your password."
            actions={<Button variant="danger-outline" size="sm" onClick={() => setConfirmOpen(true)}>Sign out everywhere</Button>}
          />
          {sessions.isLoading ? (
            <CardBody className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-14" />)}</CardBody>
          ) : sessions.isError ? (
            <ErrorState error={sessions.error} onRetry={sessions.refetch} />
          ) : (
            <ul className="divide-y divide-slate-100">
              {sessions.data?.map((s, index) => (
                <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6">
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900">{describeUserAgent(s.userAgent)}</p>
                    <p className="text-xs text-slate-500">
                      {s.ip ?? "Unknown IP"} · Signed in {formatDateTime(s.createdAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    {index === 0 && <Badge tone="green">Most recent</Badge>}
                    <p className="mt-1 text-xs text-slate-500">Active {timeAgo(s.lastUsedAt ?? s.createdAt)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={signOutEverywhere}
        loading={pending}
        title="Sign out of every device?"
        description="All sessions, including this one, will end immediately. You'll need to sign in again."
        confirmLabel="Sign out everywhere"
      />
    </>
  );
}
