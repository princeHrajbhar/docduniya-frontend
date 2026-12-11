"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { useApiAction } from "@/core/notifications/useApiAction";
import { Button } from "@/components/ui/Button";
import { Field, Input, Switch, Textarea } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { useCreateIpBlockMutation, useUpdateIpBlockMutation, type IpBlock } from "../api";

const IPV4 = /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;
const IPV6 = /^[0-9a-f:.]+$/i;

const schema = z.object({
  address: z.string().trim().max(128).refine((v) => IPV4.test(v) || (v.includes(":") && IPV6.test(v)), "Enter a valid IPv4 or IPv6 address"),
  reason: z.string().trim().min(3, "Give a reason of at least 3 characters").max(500),
  expiresAt: z.string().refine((v) => !v || new Date(v) > new Date(), "Expiry must be in the future"),
  enabled: z.boolean(),
});
type Values = z.infer<typeof schema>;

/** `<input type="datetime-local">` wants local time without a zone. */
function toLocalInput(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function IpBlockFormModal({ open, onClose, block }: { open: boolean; onClose: () => void; block: IpBlock | null }) {
  const run = useApiAction();
  const [create, creating] = useCreateIpBlockMutation();
  const [update, updating] = useUpdateIpBlockMutation();
  const busy = creating.isLoading || updating.isLoading;

  const { register, handleSubmit, control, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(schema),
    values: {
      address: block?.address ?? "",
      reason: block?.reason ?? "",
      expiresAt: toLocalInput(block?.expiresAt),
      enabled: block?.enabled ?? true,
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    const expiresAt = values.expiresAt ? new Date(values.expiresAt).toISOString() : null;
    const ok = block
      ? await run(() => update({ id: block.id, changes: { reason: values.reason, enabled: values.enabled, expiresAt } }).unwrap(), { success: "Block updated" })
      : await run(() => create({ address: values.address, reason: values.reason, enabled: values.enabled, expiresAt }).unwrap(), {
          success: `${values.address} is now blocked`,
          errorTitle: "Couldn't block that address",
        });
    if (ok) onClose();
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      locked={busy}
      title={block ? `Edit block: ${block.address}` : "Block an IP address"}
      description="Requests from a blocked address are refused before they reach any page or API."
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={busy}>Cancel</Button>
          <Button type="submit" form="ip-block-form" loading={busy} variant={block ? "primary" : "danger"}>{block ? "Save" : "Block address"}</Button>
        </>
      }
    >
      <form id="ip-block-form" onSubmit={onSubmit} noValidate className="space-y-5">
        <Field label="IP address" error={errors.address?.message} required hint={block ? "The address can't be changed. Delete the block and add a new one instead." : "You can't block the address you're using now."}>
          {(a) => <Input {...a} {...register("address")} disabled={Boolean(block)} placeholder="203.0.113.42" className="font-mono" autoComplete="off" spellCheck={false} />}
        </Field>
        <Field label="Reason" error={errors.reason?.message} required>
          {(a) => <Textarea {...a} {...register("reason")} rows={2} placeholder="e.g. Repeated credential-stuffing attempts" />}
        </Field>
        <Field label="Expires" error={errors.expiresAt?.message} hint="Leave empty to block until you remove it.">
          {(a) => <Input {...a} type="datetime-local" {...register("expiresAt")} />}
        </Field>
        <Controller control={control} name="enabled" render={({ field }) => <Switch label="Enforce this block" description="Turn off to keep the record without blocking." checked={field.value} onChange={field.onChange} />} />
      </form>
    </Modal>
  );
}
