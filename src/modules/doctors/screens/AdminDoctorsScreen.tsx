"use client";

import { ACCOUNT_STATUSES, VERIFICATION_STATUSES } from "@/shared/lib/options";
import { ListScreen } from "@/shared/ui/data";
import { label, SmallLink, StatusBadge } from "@/shared/ui/ui";
import { useListDoctorsQuery } from "../api";
import type { DoctorSummary } from "../types";

export function AdminDoctorsScreen() {
  return (
    <ListScreen<DoctorSummary>
      eyebrow="Verification"
      title="Doctors"
      description="Review credentials, then verify, reject or suspend. Only verified doctors can join organizations."
      panelTitle="Doctor profiles"
      useList={useListDoctorsQuery}
      search="Search name, code or phone"
      filters={[
        { name: "verificationStatus", all: "Any verification", options: VERIFICATION_STATUSES },
        { name: "status", all: "Any status", options: ACCOUNT_STATUSES },
      ]}
      head={["Doctor", "Specialization", "City", "Verification", "Status", ""]}
      empty="No doctors found"
      row={(d) => ({
        key: d.id,
        cells: [
          <span key="n"><span className="dd-text block font-bold">{d.displayName}</span><span className="dd-muted text-xs">{d.doctorCode} · {d.user.email}</span></span>,
          label(d.primarySpecialization),
          d.city ?? "—",
          <StatusBadge key="v" value={d.verificationStatus} />,
          <StatusBadge key="s" value={d.status} />,
          <SmallLink key="m" href={`/admin/doctors/${d.id}`}>Review</SmallLink>,
        ],
      })}
    />
  );
}
