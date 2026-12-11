"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatDate, humanize } from "@/core/format";
import { compact, toPayload, validate, type FormValues } from "@/core/fieldDefs";
import { useApiAction } from "@/core/notifications/useApiAction";
import { options } from "@/core/options";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { FieldGrid } from "@/components/forms/FieldGrid";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, Select } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { PageHeader } from "@/components/ui/PageHeader";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Spinner";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { Table, Td, Th, Tr } from "@/components/ui/Table";
import { UserPicker } from "@/modules/admin/users/components/UserPicker";
import { CREATE_PATIENT_FIELDS } from "@/modules/patient/components/CreatePatientProfile";
import { BLOOD_GROUPS, GENDERS } from "@/modules/patient/constants";
import { PATIENT_STATUSES, accountEmailOf, useAdminCreatePatientMutation, useAdminPatientsQuery, type AdminPatientParams } from "../api";

/** Admin list of every patient profile. */
export function AdminPatientsPage() {
  const [f, setF] = useState<AdminPatientParams>({ gender: "", bloodGroup: "", status: "", city: "" });
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const q = useDebouncedValue(search.trim());
  const city = useDebouncedValue(f.city?.trim() ?? "");
  const { data, isLoading, isFetching, isError, error, refetch } = useAdminPatientsQuery({ ...f, city, search: q, page, limit: 20 });
  const set = (patch: Partial<AdminPatientParams>) => { setF((x) => ({ ...x, ...patch })); setPage(1); };

  return (
    <>
      <PageHeader
        title="Patients"
        description="Every patient profile: demographics, health history, records and appointments."
        actions={<Button icon={<Icon name="plus" className="h-4 w-4" />} onClick={() => setCreating(true)}>New patient profile</Button>}
      />
      <Card>
        <div className="grid gap-3 border-b border-slate-100 p-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-5">
          <Input type="search" className="lg:col-span-2" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Name, patient code, phone, email" aria-label="Search patients" />
          <Select value={f.gender} onChange={(e) => set({ gender: e.target.value })} aria-label="Gender" placeholder="Any gender" options={options(GENDERS)} />
          <Select value={f.bloodGroup} onChange={(e) => set({ bloodGroup: e.target.value })} aria-label="Blood group" placeholder="Any blood group" options={BLOOD_GROUPS.map((b) => ({ value: b, label: humanize(b) }))} />
          <Select value={f.status} onChange={(e) => set({ status: e.target.value })} aria-label="Status" placeholder="Any status" options={options(PATIENT_STATUSES)} />
          <Input value={f.city} onChange={(e) => set({ city: e.target.value })} placeholder="City (exact)" aria-label="City" />
        </div>
        {isLoading ? (
          <div className="space-y-2 p-5">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-14" />)}</div>
        ) : isError || !data ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : data.items.length === 0 ? (
          <EmptyState icon="🧑‍⚕️" title="No patients match" />
        ) : (
          <div className={isFetching ? "opacity-60" : undefined}>
            <ul className="divide-y divide-slate-100 md:hidden">
              {data.items.map((p) => (
                <li key={p.id}>
                  <Link href={`/admin/patients/${p.id}`} className="flex items-center gap-3 px-5 py-3.5 hover:bg-slate-50">
                    <Avatar name={p.fullName} src={p.profilePhoto?.url} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-slate-900">{p.fullName}</span>
                      <span className="block truncate text-xs text-slate-500">{[p.patientCode, humanize(p.gender), p.age != null ? `${p.age} yrs` : null].filter(Boolean).join(" · ")}</span>
                    </span>
                    {p.status === "inactive" && <Badge tone="red">Inactive</Badge>}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="hidden md:block">
              <Table>
                <thead><tr><Th>Patient</Th><Th>Age / gender</Th><Th>Blood</Th><Th>Contact</Th><Th>Status</Th><Th>Created</Th></tr></thead>
                <tbody>
                  {data.items.map((p) => (
                    <Tr key={p.id}>
                      <Td>
                        <Link href={`/admin/patients/${p.id}`} className="flex items-center gap-3 font-medium text-slate-900 hover:text-teal-700">
                          <Avatar name={p.fullName} src={p.profilePhoto?.url} size="sm" />
                          <span><span className="block">{p.fullName}</span><span className="block font-mono text-xs font-normal text-slate-500">{p.patientCode}</span></span>
                        </Link>
                      </Td>
                      <Td>{p.age != null ? `${p.age} yrs` : "—"} · {humanize(p.gender)}</Td>
                      <Td>{p.bloodGroup ?? "—"}</Td>
                      <Td className="text-slate-600"><span className="block">{p.phone}</span><span className="block text-xs text-slate-500">{accountEmailOf(p) ?? p.email ?? ""}</span></Td>
                      <Td><Badge tone={p.status === "inactive" ? "red" : "green"}>{humanize(p.status ?? "active")}</Badge></Td>
                      <Td className="text-slate-500">{formatDate(p.createdAt)}</Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </div>
        )}
        {data && <Pagination pagination={data.pagination} onPageChange={setPage} disabled={isFetching} />}
      </Card>
      <Modal open={creating} onClose={() => setCreating(false)} title="New patient profile" description="Create the health profile for an existing patient account.">
        {creating && <CreatePatientForm onClose={() => setCreating(false)} />}
      </Modal>
    </>
  );
}

function CreatePatientForm({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const run = useApiAction();
  const [create, { isLoading }] = useAdminCreatePatientMutation();
  const [account, setAccount] = useState<{ id: string; email: string } | null>(null);
  const [values, setValues] = useState<FormValues>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const found = validate(CREATE_PATIENT_FIELDS, values);
    if (!account) found.userId = "Pick the patient's account";
    setErrors(found);
    if (Object.keys(found).length) return;
    const created = await run(() => create({ userId: account!.id, ...compact(toPayload(CREATE_PATIENT_FIELDS, values)) }).unwrap(), { success: "Patient profile created", errorTitle: "Couldn't create the profile" });
    if (created) {
      onClose();
      router.push(`/admin/patients/${created.id}`);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <UserPicker label="Patient account" role="patient" value={account} onChange={(u) => { setAccount(u); setErrors((e) => ({ ...e, userId: "" })); }} error={errors.userId || undefined} hint="Search by email. The account must have the patient role and no profile yet." />
      <FieldGrid fields={CREATE_PATIENT_FIELDS} values={values} errors={errors} onChange={(n, v) => setValues((s) => ({ ...s, [n]: v }))} />
      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
        <Button variant="secondary" onClick={onClose} disabled={isLoading}>Cancel</Button>
        <Button type="submit" loading={isLoading}>Create profile</Button>
      </div>
    </form>
  );
}
