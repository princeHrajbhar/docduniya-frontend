"use client";

import { ListScreen } from "@/shared/ui/data";
import { formatDate, label, SmallLink, StatusBadge } from "@/shared/ui/ui";
import { useListAllRecordsQuery } from "../api";
import type { RecordSummary } from "../types";

export function AdminRecordsScreen() {
  return (
    <ListScreen<RecordSummary>
      eyebrow="Patient management"
      title="Medical records"
      description="Diagnosis records across the platform, including deleted ones when requested."
      panelTitle="Records"
      useList={useListAllRecordsQuery}
      search="Search diagnoses, complaints or medicines"
      filters={[
        { name: "recordType", all: "Any type", options: ["visit", "self_reported", "external_record"] },
        { name: "includeDeleted", all: "Hide deleted", options: [["true", "Include deleted"]] },
      ]}
      head={["Record", "Date", "Doctor", "Diagnoses", "State", ""]}
      empty="No records found"
      row={(r) => ({
        key: r.id,
        cells: [
          <span key="n"><span className="dd-text block font-bold">{r.recordNumber}</span><span className="dd-muted text-xs">{label(r.recordType)}</span></span>,
          formatDate(r.visitDate),
          r.doctor ?? "—",
          r.diagnoses.map((d) => d.name).join(", ") || "—",
          <StatusBadge key="s" value={r.isDeleted ? "removed" : "active"}>{r.isDeleted ? "Deleted" : "Active"}</StatusBadge>,
          <SmallLink key="o" href={`/admin/records/${r.id}`}>Open</SmallLink>,
        ],
      })}
    />
  );
}
