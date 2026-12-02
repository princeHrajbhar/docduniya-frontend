"use client";

import { useParams } from "next/navigation";
import { DecisionPanels } from "@/modules/admin/DecisionPanels";
import type { StoredFile, VerificationStatus } from "@/shared/types/common";
import { QueryState } from "@/shared/ui/data";
import { ActionButton } from "@/shared/ui/forms";
import { Details, Empty, ExternalFile, formatDate, label, Notice, PageHeading, Panel, SmallLink, StatusBadge } from "@/shared/ui/ui";
import { useChangeDoctorStatusMutation, useDecideDoctorMutation, useGetDoctorQuery, useVerifyCredentialMutation } from "../api";
import type { DoctorProfile } from "../types";

export function AdminDoctorDetailScreen() {
  const { id } = useParams<{ id: string }>();
  return <QueryState query={useGetDoctorQuery(id)}>{(doctor) => <Review doctor={doctor} />}</QueryState>;
}

type Entry = { _id: string; title: string; detail: string; status?: VerificationStatus; file?: StoredFile };

function Credentials({ doctorId, section, title, entries }: { doctorId: string; section: "registrations" | "qualifications"; title: string; entries: Entry[] }) {
  const [verify] = useVerifyCredentialMutation();
  const decide = (itemId: string, status: string) => () => verify({ id: doctorId, section, itemId, status }).unwrap();
  return (
    <Panel eyebrow="Credentials" title={title}>
      {entries.length ? (
        <ul className="space-y-3">
          {entries.map((e) => (
            <li key={e._id} className="dd-surface-muted flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4">
              <div>
                <p className="dd-text text-sm font-bold">{e.title}</p>
                <p className="dd-muted mt-1 text-xs">{e.detail}</p>
                <p className="mt-1"><ExternalFile url={e.file?.url}>View certificate</ExternalFile></p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge value={e.status ?? "pending"} />
                <ActionButton tone="primary" action={decide(e._id, "verified")}>Verify</ActionButton>
                <ActionButton action={decide(e._id, "rejected")} confirm="Confirm reject">Reject</ActionButton>
              </div>
            </li>
          ))}
        </ul>
      ) : <Empty title="Nothing submitted" />}
    </Panel>
  );
}

function Review({ doctor: d }: { doctor: DoctorProfile }) {
  const [decide] = useDecideDoctorMutation();
  const [changeStatus] = useChangeDoctorStatusMutation();
  const email = typeof d.userId === "object" ? d.userId.email : undefined;
  return (
    <div className="space-y-6">
      <PageHeading eyebrow={d.doctorCode} title={d.displayName} description={d.primarySpecialization} action={<SmallLink href="/admin/doctors">All doctors</SmallLink>} />
      {d.statusReason && <Notice tone="danger">{d.statusReason}</Notice>}
      <Panel title="Personal details">
        <Details items={[
          ["Account", email],
          ["Phone", d.phone],
          ["Gender", label(d.gender)],
          ["Date of birth", formatDate(d.dateOfBirth)],
          ["City", d.address?.city],
          ["Languages", d.languagesSpoken?.join(", ")],
        ]} />
      </Panel>
      <Panel title="Professional details">
        <Details items={[
          ["System of medicine", d.systemOfMedicine && label(d.systemOfMedicine)],
          ["Experience", d.yearsOfExperience !== null ? `${d.yearsOfExperience} years` : null],
          ["Other specializations", d.additionalSpecializations?.join(", ")],
          ["Consultation modes", d.consultationModes?.map(label).join(", ")],
          ["Profile completion", `${d.profileCompletion.percentage}%`],
          ["Terms accepted", formatDate(d.agreements?.termsAcceptedAt)],
        ]} />
        {d.bio && <p className="dd-text-secondary mt-5 text-sm leading-6">{d.bio}</p>}
      </Panel>
      <div className="grid gap-6 xl:grid-cols-2">
        <Credentials doctorId={d.id} section="registrations" title="Council registrations" entries={d.registrations.map((r) => ({ _id: r._id, title: r.registrationNumber, detail: `${r.council}${r.registrationYear ? ` · ${r.registrationYear}` : ""}`, status: r.verificationStatus, file: r.certificate }))} />
        <Credentials doctorId={d.id} section="qualifications" title="Qualifications" entries={d.qualifications.map((q) => ({ _id: q._id, title: `${q.degree} · ${label(q.level)}`, detail: `${q.institution} · ${q.yearOfCompletion}`, status: q.verificationStatus, file: q.certificate }))} />
      </div>
      <DecisionPanels verification={d.verificationStatus} status={d.status} decide={(body) => decide({ id: d.id, body }).unwrap()} changeStatus={(body) => changeStatus({ id: d.id, body }).unwrap()} />
    </div>
  );
}
