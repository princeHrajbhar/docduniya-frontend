"use client";

import { GENDERS } from "@/shared/lib/options";
import { ListScreen } from "@/shared/ui/data";
import { label, SmallLink, StatusBadge } from "@/shared/ui/ui";
import { useListPatientsQuery } from "../api";
import { BLOOD_GROUPS } from "../options";
import type { PatientProfile } from "../types";

export function AdminPatientsScreen() {
  return (
    <ListScreen<PatientProfile>
      eyebrow="Patient management"
      title="Patients"
      description="Patient profiles registered on the platform."
      panelTitle="Patient profiles"
      useList={useListPatientsQuery}
      search="Search name, code, phone or email"
      filters={[
        { name: "gender", all: "Any gender", options: GENDERS },
        { name: "bloodGroup", all: "Any blood group", options: BLOOD_GROUPS.map((g): [string, string] => [g, g]) },
        { name: "status", all: "Any status", options: ["active", "inactive"] },
      ]}
      head={["Patient", "Gender / age", "Phone", "City", "Status", ""]}
      empty="No patients found"
      row={(p) => ({
        key: p.id,
        cells: [
          <span key="n"><span className="dd-text block font-bold">{p.fullName}</span><span className="dd-muted text-xs">{p.patientCode}</span></span>,
          `${label(p.gender)} · ${p.age ?? "—"}`,
          p.phone,
          p.address?.city ?? "—",
          <StatusBadge key="s" value={p.status ?? "active"} />,
          <SmallLink key="m" href={`/admin/patients/${p.id}`}>View</SmallLink>,
        ],
      })}
    />
  );
}
