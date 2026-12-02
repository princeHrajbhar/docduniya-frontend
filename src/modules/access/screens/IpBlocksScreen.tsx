"use client";

import { pick } from "@/shared/lib/forms";
import { QueryState } from "@/shared/ui/data";
import { ActionButton, ActionForm, Grid, Input } from "@/shared/ui/forms";
import { Empty, formatDate, PageHeading, Panel, StatusBadge, Table } from "@/shared/ui/ui";
import { useBlockIpMutation, useGetIpBlocksQuery, useRemoveIpBlockMutation, useSetIpBlockMutation } from "../api";

export function IpBlocksScreen() {
  const [block] = useBlockIpMutation();
  const [toggle] = useSetIpBlockMutation();
  const [remove] = useRemoveIpBlockMutation();
  return (
    <>
      <PageHeading eyebrow="Administration" title="Security" description="Block abusive IP addresses from reaching the platform." />
      <div className="space-y-6">
        <Panel title="Block an address">
          <ActionForm
            submit="Block IP address"
            success="IP address blocked."
            resetOnSuccess
            className="max-w-3xl"
            onSubmit={(form) => {
              const expires = String(form.get("expiresAt") ?? "");
              return block({ ...pick(form, ["address", "reason"]), ...(expires ? { expiresAt: `${expires}T23:59:59+05:30` } : {}) }).unwrap();
            }}
          >
            <Grid>
              <Input name="address" title="IP address" required maxLength={128} />
              <Input name="expiresAt" title="Expires on (optional)" type="date" />
              <Input name="reason" title="Reason" required minLength={3} maxLength={500} wide />
            </Grid>
          </ActionForm>
        </Panel>
        <Panel title="Block list">
          <QueryState query={useGetIpBlocksQuery()}>
            {(blocks) => blocks.length ? (
              <Table
                head={["Address", "Reason", "Expires", "State", ""]}
                rows={blocks.map((b) => ({
                  key: b.id,
                  cells: [
                    <span key="a" className="dd-text font-mono">{b.address}</span>,
                    b.reason,
                    b.expiresAt ? formatDate(b.expiresAt) : "Never",
                    <StatusBadge key="s" value={b.enabled ? "Blocked" : "Paused"} />,
                    <span key="x" className="flex gap-2">
                      <ActionButton action={() => toggle({ id: b.id, enabled: !b.enabled }).unwrap()}>{b.enabled ? "Pause" : "Enable"}</ActionButton>
                      <ActionButton action={() => remove(b.id).unwrap()} confirm="Confirm remove">Remove</ActionButton>
                    </span>,
                  ],
                }))}
              />
            ) : <Empty title="No blocked addresses" />}
          </QueryState>
        </Panel>
      </div>
    </>
  );
}
