"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { humanize } from "@/core/format";
import { useApiAction } from "@/core/notifications/useApiAction";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Icon } from "@/components/ui/Icon";
import { Skeleton } from "@/components/ui/Spinner";
import { ErrorState } from "@/components/ui/States";
import { Tabs } from "@/components/ui/Tabs";
import { AppointmentsBoard } from "@/modules/appointments/components/AppointmentsBoard";
import { HealthHistory } from "@/modules/diagnosis/components/HealthHistory";
import { RecordList } from "@/modules/diagnosis/components/RecordList";
import { PatientProfileSections } from "@/modules/patient/components/PatientProfilePage";
import { ProfileSaverProvider, type ProfileSaver } from "@/modules/patient/components/ProfileSaver";
import { accountEmailOf, useAdminDeletePatientMutation, useAdminPatientQuery, useAdminRemovePatientPhotoMutation, useAdminSetPatientPhotoMutation, useAdminUpdatePatientMutation, type AdminPatient } from "../api";

type Tab = "profile" | "history" | "records" | "appointments";
const TABS = [
  { value: "profile", label: "Profile" },
  { value: "history", label: "Health history" },
  { value: "records", label: "Records" },
  { value: "appointments", label: "Appointments" },
] as const;

const BackLink = () => <Link href="/admin/patients" className="inline-flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-slate-900">← Patients</Link>;

export function AdminPatientDetail({ id }: { id: string }) {
  const { data, isLoading, isError, error, refetch } = useAdminPatientQuery(id);
  if (isLoading) return <div className="space-y-4"><Skeleton className="h-40" /><Skeleton className="h-96" /></div>;
  if (isError || !data) return <><div className="mb-4"><BackLink /></div><Card><ErrorState error={error} onRetry={refetch} /></Card></>;
  return <Loaded patient={data} />;
}

function Loaded({ patient: p }: { patient: AdminPatient }) {
  const router = useRouter();
  const run = useApiAction();
  const [tab, setTab] = useState<Tab>("profile");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmStatus, setConfirmStatus] = useState(false);
  const [update, updating] = useAdminUpdatePatientMutation();
  const [setPhoto, uploading] = useAdminSetPatientPhotoMutation();
  const [removePhoto, removing] = useAdminRemovePatientPhotoMutation();
  const [remove, removingProfile] = useAdminDeletePatientMutation();
  const inactive = p.status === "inactive";
  const email = accountEmailOf(p);

  const saver = useMemo<ProfileSaver>(() => ({
    save: (changes) => update({ id: p.id, changes }).unwrap(),
    saving: updating.isLoading,
    setPhoto: (file) => setPhoto({ id: p.id, file }).unwrap(),
    removePhoto: () => removePhoto(p.id).unwrap(),
    photoBusy: uploading.isLoading || removing.isLoading,
  }), [p.id, update, updating.isLoading, setPhoto, removePhoto, uploading.isLoading, removing.isLoading]);

  return (
    <ProfileSaverProvider value={saver}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <BackLink />
        <div className="flex flex-wrap items-center gap-2">
          {email && <span className="text-sm text-slate-500">{email}</span>}
          <Badge tone={inactive ? "red" : "green"}>{humanize(p.status ?? "active")}</Badge>
          <Button size="sm" variant={inactive ? "primary" : "secondary"} onClick={() => setConfirmStatus(true)}>{inactive ? "Reactivate" : "Deactivate"}</Button>
          <Button variant="danger-outline" size="sm" icon={<Icon name="trash" className="h-4 w-4" />} onClick={() => setConfirmDelete(true)}>Delete</Button>
        </div>
      </div>
      <div className="mb-6"><Tabs label="Patient sections" items={TABS} value={tab} onChange={setTab} /></div>
      {tab === "profile" && <PatientProfileSections profile={p} />}
      {tab === "history" && <HealthHistory perspective="admin" patientId={p.id} basePath="/admin/records" />}
      {tab === "records" && (
        <Card>
          <RecordList perspective="admin" patientId={p.id} basePath="/admin/records" toolbar={<ButtonLink size="sm" href={`/admin/records/new?patientId=${p.id}`}>New record</ButtonLink>} />
        </Card>
      )}
      {tab === "appointments" && <AppointmentsBoard perspective="admin" scope={{ patientId: p.id }} defaultView="all" />}

      <ConfirmDialog
        open={confirmStatus}
        onClose={() => setConfirmStatus(false)}
        tone={inactive ? "primary" : "danger"}
        title={inactive ? `Reactivate ${p.fullName}?` : `Deactivate ${p.fullName}?`}
        description={inactive ? "The patient can book appointments again." : "Inactive patients can't book new appointments. Their records are kept."}
        confirmLabel={inactive ? "Reactivate" : "Deactivate"}
        loading={updating.isLoading}
        onConfirm={async () => {
          const ok = await run(() => update({ id: p.id, changes: { status: inactive ? "active" : "inactive" } }).unwrap(), { success: inactive ? "Patient reactivated" : "Patient deactivated" });
          if (ok !== undefined) setConfirmStatus(false);
        }}
      />
      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title={`Delete ${p.fullName}'s profile?`}
        description="Removes the health profile and photo. The login account stays. This can't be undone."
        confirmLabel="Delete profile"
        confirmText={p.patientCode ?? p.firstName}
        loading={removingProfile.isLoading}
        onConfirm={async () => {
          const ok = await run(() => remove(p.id).unwrap(), { success: "Patient profile deleted" });
          if (ok !== undefined) router.replace("/admin/patients");
        }}
      />
    </ProfileSaverProvider>
  );
}
