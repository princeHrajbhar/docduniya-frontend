"use client";

import { useState } from "react";
import { options } from "@/core/options";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, Select } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Spinner";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { MAX_ORGANIZATIONS_PER_OWNER, ORGANIZATION_STATUSES, ORGANIZATION_TYPES, VERIFICATION_STATUSES } from "../constants";
import { useAdminOrganizationsQuery, useMyOrganizationsQuery, type AdminOrganizationParams } from "../api";
import { OrganizationsTable } from "./OrganizationsTable";

/** Doctor: clinics and hospitals they own. */
export function MyOrganizationsPage() {
  const { data, isLoading, isError, error, refetch } = useMyOrganizationsQuery();
  const atLimit = (data?.length ?? 0) >= MAX_ORGANIZATIONS_PER_OWNER;
  return (
    <>
      <PageHeader
        title="My organizations"
        description={`Clinics and hospitals you own. Add doctors, set their schedules and manage bookings. Up to ${MAX_ORGANIZATIONS_PER_OWNER}.`}
        actions={
          <div className="flex gap-2">
            <ButtonLink href="/doctor/organizations/browse" variant="secondary">Join an organization</ButtonLink>
            {!atLimit && <ButtonLink href="/doctor/organizations/new"><Icon name="plus" className="h-4 w-4" />New organization</ButtonLink>}
          </div>
        }
      />
      <Card>
        {isLoading ? (
          <div className="space-y-2 p-5">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-14" />)}</div>
        ) : isError || !data ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : data.length === 0 ? (
          <EmptyState icon="🏥" title="No organizations yet" description="Create your clinic to publish schedules and accept bookings, or join an existing one." action={<ButtonLink href="/doctor/organizations/new">Create organization</ButtonLink>} />
        ) : (
          <OrganizationsTable items={data} hrefBase="/doctor/organizations" />
        )}
      </Card>
    </>
  );
}

/** Admin: every organization with filters. */
export function AdminOrganizationsPage() {
  const [f, setF] = useState<AdminOrganizationParams>({ type: "", status: "", verificationStatus: "", isListed: "" });
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const [page, setPage] = useState(1);
  const q = useDebouncedValue(search.trim());
  const town = useDebouncedValue(city.trim());
  const { data, isLoading, isFetching, isError, error, refetch } = useAdminOrganizationsQuery({ ...f, search: q, city: town, page, limit: 20 });
  const set = (patch: Partial<AdminOrganizationParams>) => { setF((x) => ({ ...x, ...patch })); setPage(1); };

  return (
    <>
      <PageHeader
        title="Organizations"
        description="Hospitals, clinics and labs: verify them, change status, and manage their doctors and schedules."
        actions={<ButtonLink href="/admin/organizations/new"><Icon name="plus" className="h-4 w-4" />New organization</ButtonLink>}
      />
      <Card>
        <div className="grid gap-3 border-b border-slate-100 p-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-6">
          <Input type="search" className="lg:col-span-2" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Name or code" aria-label="Search organizations" />
          <Input value={city} onChange={(e) => { setCity(e.target.value); setPage(1); }} placeholder="City" aria-label="City" />
          <Select value={f.type} onChange={(e) => set({ type: e.target.value })} aria-label="Type" placeholder="Any type" options={options(ORGANIZATION_TYPES)} />
          <Select value={f.verificationStatus} onChange={(e) => set({ verificationStatus: e.target.value })} aria-label="Verification" placeholder="Any verification" options={options(VERIFICATION_STATUSES)} />
          <Select value={f.status} onChange={(e) => set({ status: e.target.value })} aria-label="Status" placeholder="Any status" options={options(ORGANIZATION_STATUSES)} />
        </div>
        {isLoading ? (
          <div className="space-y-2 p-5">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-14" />)}</div>
        ) : isError || !data ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : data.items.length === 0 ? (
          <EmptyState icon="🏥" title="No organizations match" />
        ) : (
          <div className={isFetching ? "opacity-60" : undefined}><OrganizationsTable items={data.items} hrefBase="/admin/organizations" showOwner /></div>
        )}
        {data && <Pagination pagination={data.pagination} onPageChange={setPage} disabled={isFetching} />}
      </Card>
    </>
  );
}
