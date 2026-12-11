"use client";

import Link from "next/link";
import { formatDate, humanize } from "@/core/format";
import { Avatar } from "@/components/ui/Avatar";
import { Table, Td, Th, Tr } from "@/components/ui/Table";
import type { OrganizationSummary } from "../api";
import { OrganizationBadges } from "./OrganizationBadges";

/** Organizations as a table on wide screens, cards on phones. */
export function OrganizationsTable({ items, hrefBase, showOwner }: { items: OrganizationSummary[]; hrefBase: string; showOwner?: boolean }) {
  return (
    <>
      <ul className="divide-y divide-slate-100 md:hidden">
        {items.map((o) => (
          <li key={o.id}>
            <Link href={`${hrefBase}/${o.id}`} className="flex items-center gap-3 px-5 py-3.5 hover:bg-slate-50">
              <Avatar name={o.name} src={o.logoUrl} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-slate-900">{o.name}</span>
                <span className="block truncate text-xs text-slate-500">{humanize(o.type)}{o.city ? ` · ${o.city}` : ""} · {o.activeDoctors} doctors</span>
                <span className="mt-1 block"><OrganizationBadges verificationStatus={o.verificationStatus} status={o.status} isListed={o.isListed} /></span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="hidden md:block">
        <Table>
          <thead>
            <tr><Th>Organization</Th><Th>Type</Th>{showOwner && <Th>Owner</Th>}<Th>Doctors</Th><Th>Status</Th><Th>Created</Th></tr>
          </thead>
          <tbody>
            {items.map((o) => (
              <Tr key={o.id}>
                <Td>
                  <Link href={`${hrefBase}/${o.id}`} className="flex items-center gap-3 font-medium text-slate-900 hover:text-teal-700">
                    <Avatar name={o.name} src={o.logoUrl} size="sm" />
                    <span>
                      <span className="block">{o.name}</span>
                      <span className="block font-mono text-xs font-normal text-slate-500">{o.organizationCode}{o.city ? ` · ${o.city}` : ""}</span>
                    </span>
                  </Link>
                </Td>
                <Td>{humanize(o.type)}</Td>
                {showOwner && <Td className="text-slate-600">{o.owner.email ?? "—"}</Td>}
                <Td>{o.activeDoctors}</Td>
                <Td><OrganizationBadges verificationStatus={o.verificationStatus} status={o.status} isListed={o.isListed} /></Td>
                <Td className="text-slate-500">{formatDate(o.createdAt)}</Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      </div>
    </>
  );
}
