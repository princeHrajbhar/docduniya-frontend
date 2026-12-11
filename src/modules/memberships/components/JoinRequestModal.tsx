"use client";

import { useState } from "react";
import { useApiAction } from "@/core/notifications/useApiAction";
import { options } from "@/core/options";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { EMPLOYMENT_TYPES } from "../constants";
import { useRequestToJoinMutation } from "../api";

/** A doctor asks to join an organization. */
export function JoinRequestModal({ organization, open, onClose }: { organization: { id: string; name: string; departments?: { name: string }[] }; open: boolean; onClose: () => void }) {
  const run = useApiAction();
  const [request, { isLoading }] = useRequestToJoinMutation();
  const [form, setForm] = useState({ message: "", designation: "", department: "", employmentType: "" });

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const body = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()]).filter(([, v]) => v));
    const ok = await run(() => request({ organizationId: organization.id, ...body }).unwrap(), { success: "Request sent", errorTitle: "Couldn't send the request" });
    if (ok) onClose();
  };

  const departments = organization.departments?.map((d) => d.name) ?? [];
  return (
    <Modal open={open} onClose={onClose} title={`Join ${organization.name}`} description="The organization reviews your request. You'll see their answer under Memberships.">
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Designation">{(p) => <Input {...p} maxLength={200} value={form.designation} onChange={(e) => setForm((f) => ({ ...f, designation: e.target.value }))} placeholder="Consultant" />}</Field>
          <Field label="Department">
            {(p) => departments.length ? (
              <Select {...p} value={form.department} onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))} placeholder="—" options={departments.map((d) => ({ value: d, label: d }))} />
            ) : (
              <Input {...p} maxLength={200} value={form.department} onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))} />
            )}
          </Field>
          <Field label="Employment type">{(p) => <Select {...p} value={form.employmentType} onChange={(e) => setForm((f) => ({ ...f, employmentType: e.target.value }))} placeholder="—" options={options(EMPLOYMENT_TYPES)} />}</Field>
        </div>
        <Field label="Message" hint="Optional: introduce yourself.">{(p) => <Textarea {...p} rows={3} maxLength={1000} value={form.message} onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))} />}</Field>
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>Cancel</Button>
          <Button type="submit" loading={isLoading}>Send request</Button>
        </div>
      </form>
    </Modal>
  );
}
