"use client";

import { useState } from "react";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { Card, CardBody } from "@/components/ui/Card";
import { Field, Input } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { useAdminOrganizationsQuery } from "@/modules/organizations/api";
import { ScheduleList } from "./ScheduleList";

/** Admin: every doctor schedule; pick an organization to narrow the list and create new ones. */
export function AdminSchedulesPage() {
  const [org, setOrg] = useState<{ id: string; name: string } | null>(null);
  const [search, setSearch] = useState("");
  const q = useDebouncedValue(search.trim());
  const { data, isFetching } = useAdminOrganizationsQuery({ page: 1, limit: 8, search: q, status: "active" }, { skip: Boolean(org) || q.length < 2 });

  return (
    <>
      <PageHeader title="Doctor schedules" description="Weekly hours, breaks, time off and booking windows for every doctor at every organization." />
      <Card className="mb-6">
        <CardBody>
          <Field label="Organization" hint="Pick one to filter and to add a schedule. Leave empty to see all.">
            {(a) =>
              org ? (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm">
                  <span className="font-medium text-slate-900">{org.name}</span>
                  <button type="button" onClick={() => setOrg(null)} className="text-xs font-medium text-teal-700 hover:underline">Clear</button>
                </div>
              ) : (
                <div className="relative">
                  <Input {...a} type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search organizations by name" autoComplete="off" />
                  {q.length >= 2 && (
                    <ul className="absolute z-20 mt-1 max-h-64 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
                      {data?.items.length ? data.items.map((o) => (
                        <li key={o.id}>
                          <button type="button" onClick={() => { setOrg({ id: o.id, name: o.name }); setSearch(""); }} className="block w-full px-3 py-2 text-left text-sm hover:bg-slate-50">
                            <span className="font-medium text-slate-900">{o.name}</span> <span className="text-xs text-slate-500">{o.organizationCode}{o.city ? ` · ${o.city}` : ""}</span>
                          </button>
                        </li>
                      )) : <li className="px-3 py-2 text-sm text-slate-500">{isFetching ? "Searching…" : "No active organizations match"}</li>}
                    </ul>
                  )}
                </div>
              )
            }
          </Field>
        </CardBody>
      </Card>
      <Card><ScheduleList key={org?.id ?? "all"} side="admin" organizationId={org?.id} canCreate={Boolean(org)} /></Card>
    </>
  );
}
