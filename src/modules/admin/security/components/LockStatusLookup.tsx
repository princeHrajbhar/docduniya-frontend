"use client";

import { useState } from "react";
import { z } from "zod";
import { formatDateTime } from "@/core/format";
import { useApiAction } from "@/core/notifications/useApiAction";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Field, Input } from "@/components/ui/Field";
import { useLazyLockStatusQuery } from "@/modules/admin/users/api";

const email = z.email();

/** Looks up an account's failed-login lockout by email (needs users.manage). */
export function LockStatusLookup() {
  const run = useApiAction();
  const [value, setValue] = useState("");
  const [invalid, setInvalid] = useState<string>();
  const [lookup, { data, isFetching }] = useLazyLockStatusQuery();

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = email.safeParse(value.trim().toLowerCase());
    if (!parsed.success) return setInvalid("Enter a valid email address");
    setInvalid(undefined);
    await run(() => lookup(parsed.data).unwrap(), { errorTitle: "Lookup failed" });
  };

  return (
    <Card>
      <CardHeader title="Account lockout lookup" description="Check whether an account is locked after failed sign-in attempts." />
      <CardBody className="space-y-4">
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <Field label="Email" error={invalid} className="flex-1">
            {(a) => <Input {...a} type="email" value={value} onChange={(e) => setValue(e.target.value)} placeholder="person@example.com" autoComplete="off" />}
          </Field>
          <Button type="submit" variant="secondary" loading={isFetching} className="sm:mt-7">Check</Button>
        </form>
        {data && (
          <dl className="grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
            <div><dt className="text-slate-500">Account</dt><dd className="font-medium text-slate-900">{data.email}</dd></div>
            <div><dt className="text-slate-500">Status</dt><dd>{data.isLocked ? <Badge tone="red">Locked until {formatDateTime(data.lockedUntil)}</Badge> : <Badge tone="green">Not locked</Badge>}</dd></div>
            <div><dt className="text-slate-500">Failed attempts</dt><dd className="font-medium text-slate-900">{data.failedLoginAttempts}</dd></div>
            <div><dt className="text-slate-500">Last failed attempt</dt><dd className="font-medium text-slate-900">{data.lastFailedLoginAt ? formatDateTime(data.lastFailedLoginAt) : "—"}</dd></div>
          </dl>
        )}
        <p className="text-xs text-slate-500">To unlock an account, open it from the Users page.</p>
      </CardBody>
    </Card>
  );
}
