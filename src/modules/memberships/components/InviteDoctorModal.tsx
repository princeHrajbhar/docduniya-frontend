"use client";

import { useState } from "react";
import { humanize } from "@/core/format";
import { useApiAction } from "@/core/notifications/useApiAction";
import { options } from "@/core/options";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Spinner";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { EMPLOYMENT_TYPES } from "../constants";
import { useInviteDoctorMutation, useLookupDoctorsQuery, type DoctorLookupResult } from "../api";

/** Organization owners search doctors and invite one. */
export function InviteDoctorModal({ organizationId, open, onClose }: { organizationId: string; open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} size="lg" title="Invite a doctor" description="The doctor joins once they accept. Invitations expire if not answered.">
      {open && <InviteBody organizationId={organizationId} onClose={onClose} />}
    </Modal>
  );
}

function InviteBody({ organizationId, onClose }: { organizationId: string; onClose: () => void }) {
  const run = useApiAction();
  const [invite, { isLoading }] = useInviteDoctorMutation();
  const [search, setSearch] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [page, setPage] = useState(1);
  const [chosen, setChosen] = useState<DoctorLookupResult | null>(null);
  const [form, setForm] = useState({ message: "", designation: "", department: "", employmentType: "" });
  const q = useDebouncedValue(search.trim());
  const spec = useDebouncedValue(specialization.trim());
  const { data, isLoading: loading, isFetching, isError, error, refetch } = useLookupDoctorsQuery({ page, limit: 10, search: q, specialization: spec, organizationId }, { skip: Boolean(chosen) });

  if (chosen) {
    const submit = async (event: React.FormEvent) => {
      event.preventDefault();
      const extra = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()]).filter(([, v]) => v));
      const ok = await run(() => invite({ organizationId, doctorId: chosen.id, ...extra }).unwrap(), { success: `Invitation sent to ${chosen.name}`, errorTitle: "Couldn't send the invitation" });
      if (ok) onClose();
    };
    return (
      <form onSubmit={submit} className="space-y-4">
        <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm">
          <span><span className="font-medium text-slate-900">{chosen.name}</span> · {chosen.primarySpecialization}</span>
          <button type="button" onClick={() => setChosen(null)} className="text-xs font-medium text-teal-700 hover:underline">Change</button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Designation">{(p) => <Input {...p} maxLength={200} value={form.designation} onChange={(e) => setForm((f) => ({ ...f, designation: e.target.value }))} />}</Field>
          <Field label="Department">{(p) => <Input {...p} maxLength={200} value={form.department} onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))} />}</Field>
          <Field label="Employment type">{(p) => <Select {...p} value={form.employmentType} onChange={(e) => setForm((f) => ({ ...f, employmentType: e.target.value }))} placeholder="—" options={options(EMPLOYMENT_TYPES)} />}</Field>
        </div>
        <Field label="Message" hint="Optional">{(p) => <Textarea {...p} rows={3} maxLength={1000} value={form.message} onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))} />}</Field>
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>Cancel</Button>
          <Button type="submit" loading={isLoading}>Send invitation</Button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Input type="search" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Name or doctor code" aria-label="Search doctors" />
        <Input type="search" value={specialization} onChange={(e) => { setSpecialization(e.target.value); setPage(1); }} placeholder="Specialization" aria-label="Specialization" />
      </div>
      {loading ? (
        <div className="space-y-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-14" />)}</div>
      ) : isError || !data ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : data.items.length === 0 ? (
        <EmptyState title="No doctors found" className="py-8" />
      ) : (
        <ul className={isFetching ? "divide-y divide-slate-100 rounded-xl border border-slate-200 opacity-60" : "divide-y divide-slate-100 rounded-xl border border-slate-200"}>
          {data.items.map((d) => (
            <li key={d.id} className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="min-w-0 text-sm">
                <p className="font-medium text-slate-900">{d.name} <span className="font-mono text-xs font-normal text-slate-500">{d.doctorCode}</span></p>
                <p className="text-xs text-slate-500">{[d.primarySpecialization, d.yearsOfExperience != null ? `${d.yearsOfExperience} yrs` : null, d.city, d.averageRating ? `★ ${d.averageRating.toFixed(1)}` : null].filter(Boolean).join(" · ")}</p>
              </div>
              {d.membership ? (
                <Badge tone={d.membership.status === "active" ? "green" : "amber"}>{d.membership.status === "active" ? "Member" : `${humanize(d.membership.initiatedBy)} ${d.membership.status}`}</Badge>
              ) : (
                <Button size="sm" onClick={() => setChosen(d)}>Invite</Button>
              )}
            </li>
          ))}
        </ul>
      )}
      {data && <Pagination pagination={data.pagination} onPageChange={setPage} disabled={isFetching} />}
    </div>
  );
}
