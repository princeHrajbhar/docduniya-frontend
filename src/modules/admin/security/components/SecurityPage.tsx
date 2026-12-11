"use client";

import { useMemo, useState } from "react";
import { formatDateTime, timeAgo } from "@/core/format";
import { PERMISSIONS } from "@/core/auth/types";
import { useApiAction } from "@/core/notifications/useApiAction";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Input } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Spinner";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { Table, Td, Th, Tr } from "@/components/ui/Table";
import { Can } from "@/modules/auth/guards/RequirePermission";
import { isBlockActive, useDeleteIpBlockMutation, useIpBlocksQuery, useUpdateIpBlockMutation, type IpBlock } from "../api";
import { IpBlockFormModal } from "./IpBlockFormModal";
import { LockStatusLookup } from "./LockStatusLookup";

function statusOf(block: IpBlock) {
  if (isBlockActive(block)) return <Badge tone="red">Blocking</Badge>;
  if (!block.enabled) return <Badge>Disabled</Badge>;
  return <Badge tone="amber">Expired</Badge>;
}

export function SecurityPage() {
  const run = useApiAction();
  const { data = [], isLoading, isError, error, refetch } = useIpBlocksQuery();
  const [updateBlock] = useUpdateIpBlockMutation();
  const [deleteBlock, deleting] = useDeleteIpBlockMutation();
  const [filter, setFilter] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<IpBlock | null>(null);
  const [toDelete, setToDelete] = useState<IpBlock | null>(null);
  const [toggling, setToggling] = useState<string | null>(null);

  const rows = useMemo(() => {
    const q = filter.trim().toLowerCase();
    return q ? data.filter((b) => b.address.includes(q) || b.reason.toLowerCase().includes(q)) : data;
  }, [data, filter]);
  const activeCount = data.filter(isBlockActive).length;

  const openForm = (block: IpBlock | null) => {
    setEditing(block);
    setFormOpen(true);
  };
  const toggle = async (block: IpBlock) => {
    setToggling(block.id);
    await run(() => updateBlock({ id: block.id, changes: { enabled: !block.enabled } }).unwrap(), {
      success: block.enabled ? `${block.address} unblocked` : `${block.address} blocked again`,
    });
    setToggling(null);
  };

  return (
    <>
      <PageHeader
        title="Security"
        description="Block abusive IP addresses and check account lockouts."
        actions={<Button variant="danger" icon={<Icon name="plus" className="h-4 w-4" />} onClick={() => openForm(null)}>Block an IP</Button>}
      />

      <div className="space-y-6">
        <Card>
          <CardHeader
            title="Blocked IP addresses"
            description={isLoading ? "Loading…" : `${activeCount} active of ${data.length}`}
            actions={<Input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter by IP or reason" aria-label="Filter blocks" className="w-56" />}
          />
          {isLoading ? (
            <div className="space-y-2 p-6">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-10" />)}</div>
          ) : isError ? (
            <ErrorState error={error} onRetry={refetch} />
          ) : rows.length === 0 ? (
            <EmptyState icon="🛡️" title={data.length ? "No matches" : "No blocked addresses"} description={data.length ? "Try a different filter." : "Addresses you block will appear here."} />
          ) : (
            <Table>
              <thead>
                <tr><Th>Address</Th><Th>Reason</Th><Th>Status</Th><Th>Expires</Th><Th>Added</Th><Th className="text-right">Actions</Th></tr>
              </thead>
              <tbody>
                {rows.map((block) => (
                  <Tr key={block.id}>
                    <Td className="font-mono text-slate-900">{block.address}</Td>
                    <Td className="max-w-xs truncate" title={block.reason}>{block.reason}</Td>
                    <Td>{statusOf(block)}</Td>
                    <Td className="whitespace-nowrap">{block.expiresAt ? formatDateTime(block.expiresAt) : "Never"}</Td>
                    <Td className="whitespace-nowrap" title={formatDateTime(block.createdAt)}>{timeAgo(block.createdAt)}</Td>
                    <Td className="whitespace-nowrap text-right">
                      <Button variant="ghost" size="sm" loading={toggling === block.id} onClick={() => toggle(block)}>{block.enabled ? "Disable" : "Enable"}</Button>
                      <Button variant="ghost" size="sm" onClick={() => openForm(block)}>Edit</Button>
                      <Button variant="ghost" size="sm" className="text-rose-700 hover:bg-rose-50" onClick={() => setToDelete(block)}>Delete</Button>
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card>

        <Can permission={PERMISSIONS.USERS_MANAGE}>
          <LockStatusLookup />
        </Can>
      </div>

      <IpBlockFormModal open={formOpen} onClose={() => setFormOpen(false)} block={editing} />
      <ConfirmDialog
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        loading={deleting.isLoading}
        title="Remove this block?"
        description={<>Requests from <span className="font-mono">{toDelete?.address}</span> will be allowed again.</>}
        confirmLabel="Remove block"
        onConfirm={async () => {
          if (!toDelete) return;
          const ok = await run(() => deleteBlock(toDelete.id).unwrap(), { success: "Block removed" });
          if (ok) setToDelete(null);
        }}
      />
    </>
  );
}
