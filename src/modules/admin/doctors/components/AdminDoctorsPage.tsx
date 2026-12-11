"use client";

import Link from "next/link";
import { useState } from "react";
import { formatDate, humanize } from "@/core/format";
import { options } from "@/core/options";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, Select } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Spinner";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { Table, Td, Th, Tr } from "@/components/ui/Table";
import { CONSULTATION_MODES, SYSTEMS_OF_MEDICINE, VERIFICATION_STATUSES, VERIFICATION_TONE } from "@/modules/doctor/constants";
import { DOCTOR_STATUSES, useAdminDoctorsQuery, type AdminDoctorParams, type AdminDoctorSummary } from "../api";
import { CreateDoctorModal } from "./CreateDoctorModal";

const STATUS_TONE = { active: "green", inactive: "neutral", suspended: "red" } as const;
const SORTS = [
  { value: "createdAt:desc", label: "Newest first" },
  { value: "createdAt:asc", label: "Oldest first" },
  { value: "firstName:asc", label: "Name A–Z" },
  { value: "averageRating:desc", label: "Highest rated" },
  { value: "totalReviews:desc", label: "Most reviewed" },
  { value: "practiceStartYear:asc", label: "Most experienced" },
] as const;

function DoctorBadges({ d }: { d: AdminDoctorSummary }) {
  return (
    <span className="flex flex-wrap gap-1">
      <Badge tone={VERIFICATION_TONE[d.verificationStatus]}>{humanize(d.verificationStatus)}</Badge>
      {d.status !== "active" && <Badge tone={STATUS_TONE[d.status]}>{humanize(d.status)}</Badge>}
      {d.isFeatured && <Badge tone="violet">Featured</Badge>}
      {!d.isProfilePublic && <Badge>Hidden</Badge>}
    </span>
  );
}

/** Admin list of every doctor profile with filters and a "create for account" action. */
export function AdminDoctorsPage() {
  const [f, setF] = useState<AdminDoctorParams>({ verificationStatus: "", status: "", systemOfMedicine: "", consultationMode: "", isFeatured: "" });
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<string>(SORTS[0].value);
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const q = useDebouncedValue(search.trim());
  const [sortBy, sortOrder] = sort.split(":") as [AdminDoctorParams["sortBy"], "asc" | "desc"];
  const { data, isLoading, isFetching, isError, error, refetch } = useAdminDoctorsQuery({ ...f, search: q, page, limit: 20, sortBy, sortOrder });
  const set = (patch: Partial<AdminDoctorParams>) => { setF((x) => ({ ...x, ...patch })); setPage(1); };

  return (
    <>
      <PageHeader
        title="Doctors"
        description="Verify credentials, control visibility and status, and manage any doctor's profile."
        actions={<Button icon={<Icon name="plus" className="h-4 w-4" />} onClick={() => setCreating(true)}>New doctor profile</Button>}
      />
      <Card>
        <div className="grid gap-3 border-b border-slate-100 p-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 xl:grid-cols-6">
          <Input type="search" className="xl:col-span-2" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Name, code, phone…" aria-label="Search doctors" />
          <Select value={f.verificationStatus} onChange={(e) => set({ verificationStatus: e.target.value })} aria-label="Verification" placeholder="Any verification" options={options(VERIFICATION_STATUSES)} />
          <Select value={f.status} onChange={(e) => set({ status: e.target.value })} aria-label="Status" placeholder="Any status" options={options(DOCTOR_STATUSES)} />
          <Select value={f.systemOfMedicine} onChange={(e) => set({ systemOfMedicine: e.target.value })} aria-label="System of medicine" placeholder="Any system" options={options(SYSTEMS_OF_MEDICINE)} />
          <Select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} aria-label="Sort" options={SORTS.map((s) => ({ ...s }))} />
          <Input value={f.specialization ?? ""} onChange={(e) => set({ specialization: e.target.value })} placeholder="Specialisation" aria-label="Specialisation" />
          <Input value={f.city ?? ""} onChange={(e) => set({ city: e.target.value })} placeholder="City" aria-label="City" />
          <Select value={f.consultationMode} onChange={(e) => set({ consultationMode: e.target.value })} aria-label="Consultation mode" placeholder="Any mode" options={options(CONSULTATION_MODES)} />
          <Select value={f.isFeatured} onChange={(e) => set({ isFeatured: e.target.value as "" | "true" | "false" })} aria-label="Featured" options={[{ value: "", label: "Featured or not" }, { value: "true", label: "Featured" }, { value: "false", label: "Not featured" }]} />
        </div>
        {isLoading ? (
          <div className="space-y-2 p-5">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-14" />)}</div>
        ) : isError || !data ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : data.items.length === 0 ? (
          <EmptyState icon="🩺" title="No doctors match" description="Try different filters, or create a profile for a doctor account." />
        ) : (
          <div className={isFetching ? "opacity-60" : undefined}>
            <ul className="divide-y divide-slate-100 md:hidden">
              {data.items.map((d) => (
                <li key={d.id}>
                  <Link href={`/admin/doctors/${d.id}`} className="flex items-center gap-3 px-5 py-3.5 hover:bg-slate-50">
                    <Avatar name={d.displayName} src={d.profilePhotoUrl} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-slate-900">{d.displayName}</span>
                      <span className="block truncate text-xs text-slate-500">{d.primarySpecialization}{d.city ? ` · ${d.city}` : ""}</span>
                      <span className="mt-1 block"><DoctorBadges d={d} /></span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="hidden md:block">
              <Table>
                <thead><tr><Th>Doctor</Th><Th>Specialisation</Th><Th>Account</Th><Th>Rating</Th><Th>Status</Th><Th>Joined</Th></tr></thead>
                <tbody>
                  {data.items.map((d) => (
                    <Tr key={d.id}>
                      <Td>
                        <Link href={`/admin/doctors/${d.id}`} className="flex items-center gap-3 font-medium text-slate-900 hover:text-teal-700">
                          <Avatar name={d.displayName} src={d.profilePhotoUrl} size="sm" />
                          <span><span className="block">{d.displayName}</span><span className="block font-mono text-xs font-normal text-slate-500">{d.doctorCode}{d.city ? ` · ${d.city}` : ""}</span></span>
                        </Link>
                      </Td>
                      <Td>{d.primarySpecialization}<span className="block text-xs text-slate-500">{d.yearsOfExperience != null ? `${d.yearsOfExperience} yrs` : ""}</span></Td>
                      <Td className="text-slate-600">{d.user.email ?? "—"}{d.user.isActive === false && <Badge tone="red" className="ml-1">Disabled</Badge>}</Td>
                      <Td>{d.totalReviews ? `★ ${d.averageRating.toFixed(1)} (${d.totalReviews})` : "—"}</Td>
                      <Td><DoctorBadges d={d} /></Td>
                      <Td className="text-slate-500">{formatDate(d.createdAt)}</Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </div>
        )}
        {data && <Pagination pagination={data.pagination} onPageChange={setPage} disabled={isFetching} />}
      </Card>
      <CreateDoctorModal open={creating} onClose={() => setCreating(false)} />
    </>
  );
}
