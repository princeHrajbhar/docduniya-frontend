"use client";

import Link from "next/link";
import { useState } from "react";
import { humanize } from "@/core/format";
import { options } from "@/core/options";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Checkbox, Input, Select } from "@/components/ui/Field";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Spinner";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { ORGANIZATION_TYPES } from "../constants";
import { useBrowseOrganizationsQuery } from "../api";

/** Verified, listed organizations a doctor can ask to join. */
export function BrowseOrganizations({ hrefBase }: { hrefBase: string }) {
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const [type, setType] = useState("");
  const [flags, setFlags] = useState({ accepting: true, emergency: false, allDay: false });
  const [page, setPage] = useState(1);
  const q = useDebouncedValue(search.trim());
  const c = useDebouncedValue(city.trim());
  const { data, isLoading, isFetching, isError, error, refetch } = useBrowseOrganizationsQuery({
    page,
    limit: 12,
    search: q.length >= 2 ? q : undefined,
    city: c,
    type,
    ...(flags.accepting ? { acceptingJoinRequests: "true" as const } : {}),
    ...(flags.emergency ? { hasEmergencyServices: "true" as const } : {}),
    ...(flags.allDay ? { isOpen24x7: "true" as const } : {}),
  });
  const reset = () => setPage(1);

  return (
    <Card>
      <div className="grid gap-3 border-b border-slate-100 p-4 sm:grid-cols-3 sm:px-6">
        <Input type="search" value={search} onChange={(e) => { setSearch(e.target.value); reset(); }} placeholder="Name, specialty or service" aria-label="Search organizations" />
        <Input value={city} onChange={(e) => { setCity(e.target.value); reset(); }} placeholder="City" aria-label="City" />
        <Select value={type} onChange={(e) => { setType(e.target.value); reset(); }} aria-label="Type" placeholder="Any type" options={options(ORGANIZATION_TYPES)} />
        <div className="flex flex-wrap gap-4 sm:col-span-3">
          <Checkbox label="Accepting doctors" checked={flags.accepting} onChange={(e) => { setFlags((f) => ({ ...f, accepting: e.target.checked })); reset(); }} />
          <Checkbox label="Emergency services" checked={flags.emergency} onChange={(e) => { setFlags((f) => ({ ...f, emergency: e.target.checked })); reset(); }} />
          <Checkbox label="Open 24×7" checked={flags.allDay} onChange={(e) => { setFlags((f) => ({ ...f, allDay: e.target.checked })); reset(); }} />
        </div>
      </div>
      {isLoading ? (
        <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-36" />)}</div>
      ) : isError || !data ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : data.items.length === 0 ? (
        <EmptyState icon="🏥" title="No organizations found" description="Try a different city or fewer filters." />
      ) : (
        <ul className={`grid gap-4 p-5 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 ${isFetching ? "opacity-60" : ""}`}>
          {data.items.map((o) => (
            <li key={o.id}>
              <Link href={`${hrefBase}/${o.id}`} className="flex h-full flex-col gap-3 rounded-2xl border border-slate-200 p-4 transition hover:border-teal-300 hover:shadow-sm">
                <span className="flex items-center gap-3">
                  <Avatar name={o.name} src={o.logoUrl} />
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-slate-900">{o.name}</span>
                    <span className="block truncate text-xs text-slate-500">{humanize(o.type)} · {o.address?.city}</span>
                  </span>
                </span>
                {o.tagline && <span className="line-clamp-2 text-sm text-slate-600">{o.tagline}</span>}
                <span className="mt-auto flex flex-wrap gap-1">
                  {o.isAcceptingJoinRequests ? <Badge tone="green">Accepting doctors</Badge> : <Badge>Not accepting</Badge>}
                  {o.hasEmergencyServices && <Badge tone="red">Emergency</Badge>}
                  {o.isOpen24x7 && <Badge tone="blue">24×7</Badge>}
                  <Badge tone="neutral">{o.activeDoctors} doctors</Badge>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {data && <Pagination pagination={data.pagination} onPageChange={setPage} disabled={isFetching} />}
    </Card>
  );
}
