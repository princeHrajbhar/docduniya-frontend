"use client";

import { useParams } from "next/navigation";
import { QueryState } from "@/shared/ui/data";
import { ActionButton } from "@/shared/ui/forms";
import { Details, formatDate, label, PageHeading, Panel, SmallLink, StatusBadge } from "@/shared/ui/ui";
import { useGetPatientQuery, useUpdatePatientMutation } from "../api";

export function AdminPatientDetailScreen() {
  const { id } = useParams<{ id: string }>();
  const [update] = useUpdatePatientMutation();
  return (
    <QueryState query={useGetPatientQuery(id)}>
      {(p) => {
        const active = (p.status ?? "active") === "active";
        return (
          <div className="space-y-6">
            <PageHeading eyebrow={p.patientCode} title={p.fullName} action={<><SmallLink href={`/admin/patients/${p.id}/history`} primary>Medical history</SmallLink><SmallLink href="/admin/patients">All patients</SmallLink></>} />
            <Panel title="Profile" action={<StatusBadge value={p.status ?? "active"} />}>
              <Details items={[
                ["Gender", label(p.gender)],
                ["Date of birth", formatDate(p.dateOfBirth)],
                ["Age", p.age],
                ["Blood group", p.bloodGroup],
                ["Phone", p.phone],
                ["Email", p.email],
                ["City", p.address?.city],
                ["Allergies", p.allergies?.map((a) => a.allergen).join(", ")],
                ["Emergency contact", p.emergencyContacts?.[0] && `${p.emergencyContacts[0].name} · ${p.emergencyContacts[0].phone}`],
                ["Registered", formatDate(p.createdAt)],
              ]} />
              <div className="mt-5">
                <ActionButton tone={active ? "danger" : "primary"} confirm={active ? "Confirm deactivate" : undefined} action={() => update({ id: p.id, body: { status: active ? "inactive" : "active" } }).unwrap()}>
                  {active ? "Deactivate profile" : "Activate profile"}
                </ActionButton>
              </div>
            </Panel>
          </div>
        );
      }}
    </QueryState>
  );
}
