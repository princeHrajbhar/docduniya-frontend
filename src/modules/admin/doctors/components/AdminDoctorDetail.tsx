"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useApiAction } from "@/core/notifications/useApiAction";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Icon } from "@/components/ui/Icon";
import { Skeleton } from "@/components/ui/Spinner";
import { ErrorState } from "@/components/ui/States";
import { Tabs } from "@/components/ui/Tabs";
import { AppointmentsBoard } from "@/modules/appointments/components/AppointmentsBoard";
import { ScheduleList } from "@/modules/availability/components/ScheduleList";
import type { DoctorProfile } from "@/modules/doctor/profile/api";
import { AgreementsCard } from "@/modules/doctor/profile/components/AgreementsCard";
import { BasicInfoForm } from "@/modules/doctor/profile/components/BasicInfoForm";
import { CredentialsSection } from "@/modules/doctor/profile/components/CredentialsSection";
import { PracticeForm } from "@/modules/doctor/profile/components/PracticeForm";
import { ProfileSummaryCard } from "@/modules/doctor/profile/components/ProfileSummaryCard";
import { DoctorProfileTargetProvider, type DoctorProfileTarget } from "@/modules/doctor/profile/components/ProfileTarget";
import { MembershipList } from "@/modules/memberships/components/MembershipList";
import { AdminReviews } from "@/modules/reviews/components/AdminReviews";
import {
  useAdminDeleteDoctorMutation,
  useAdminDoctorQuery,
  useAdminRemoveDoctorAssetMutation,
  useAdminSetDoctorAssetMutation,
  useAdminSetDoctorItemDocumentMutation,
  useAdminUpdateDoctorMutation,
  useVerifyDoctorItemMutation,
} from "../api";
import { DoctorAdminControls } from "./DoctorAdminControls";

type Tab = "admin" | "profile" | "credentials" | "organizations" | "schedules" | "appointments" | "reviews";
const TABS = [
  { value: "admin", label: "Verification & status" },
  { value: "profile", label: "Profile" },
  { value: "credentials", label: "Credentials" },
  { value: "organizations", label: "Organizations" },
  { value: "schedules", label: "Schedules" },
  { value: "appointments", label: "Appointments" },
  { value: "reviews", label: "Reviews" },
] as const;

export function AdminDoctorDetail({ id }: { id: string }) {
  const { data, isLoading, isError, error, refetch } = useAdminDoctorQuery(id);
  if (isLoading) return <div className="space-y-4"><Skeleton className="h-40" /><Skeleton className="h-96" /></div>;
  if (isError || !data) return <><BackLink /><Card><ErrorState error={error} onRetry={refetch} /></Card></>;
  return <Loaded profile={data} />;
}

const BackLink = () => <Link href="/admin/doctors" className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-slate-900">← Doctors</Link>;

function Loaded({ profile }: { profile: DoctorProfile }) {
  const router = useRouter();
  const run = useApiAction();
  const [tab, setTab] = useState<Tab>("admin");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [update, updating] = useAdminUpdateDoctorMutation();
  const [setAsset, uploading] = useAdminSetDoctorAssetMutation();
  const [removeAsset, removing] = useAdminRemoveDoctorAssetMutation();
  const [setDoc] = useAdminSetDoctorItemDocumentMutation();
  const [verifyItem, verifying] = useVerifyDoctorItemMutation();
  const [remove, removingProfile] = useAdminDeleteDoctorMutation();
  const id = profile.id;

  const target = useMemo<DoctorProfileTarget>(() => ({
    scope: "admin",
    update: (changes) => update({ id, changes }).unwrap(),
    updating: updating.isLoading,
    setAsset: (slot, file) => setAsset({ id, slot, file }).unwrap(),
    removeAsset: (slot) => removeAsset({ id, slot }).unwrap(),
    assetBusy: uploading.isLoading || removing.isLoading,
    setItemDocument: (arg) => setDoc({ id, ...arg }).unwrap(),
    verifyItem: (arg) => verifyItem({ id, ...arg }).unwrap(),
    verifyingItem: verifying.isLoading,
  }), [id, update, updating.isLoading, setAsset, removeAsset, uploading.isLoading, removing.isLoading, setDoc, verifyItem, verifying.isLoading]);

  return (
    <DoctorProfileTargetProvider value={target}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <BackLink />
        <Button variant="danger-outline" size="sm" icon={<Icon name="trash" className="h-4 w-4" />} onClick={() => setConfirmDelete(true)}>Delete profile</Button>
      </div>
      <div className="space-y-6">
        <ProfileSummaryCard profile={profile} />
        <Tabs label="Doctor sections" items={TABS} value={tab} onChange={setTab} />
        {tab === "admin" && <DoctorAdminControls profile={profile} />}
        {tab === "profile" && (
          <div className="space-y-6">
            <BasicInfoForm profile={profile} />
            <PracticeForm profile={profile} />
            <AgreementsCard profile={profile} />
          </div>
        )}
        {tab === "credentials" && (
          <div className="space-y-6">
            <CredentialsSection profile={profile} section="registrations" />
            <CredentialsSection profile={profile} section="qualifications" />
          </div>
        )}
        {tab === "organizations" && <Card><MembershipList side="admin" doctorId={id} /></Card>}
        {tab === "schedules" && <Card><ScheduleList side="admin" doctorId={id} /></Card>}
        {tab === "appointments" && <AppointmentsBoard perspective="admin" scope={{ doctorId: id }} defaultView="all" />}
        {tab === "reviews" && <AdminReviews doctorId={id} />}
      </div>
      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title={`Delete ${profile.displayName}'s profile?`}
        description="Removes the doctor profile and its files. The login account stays; the doctor can create a new profile. This can't be undone."
        confirmLabel="Delete profile"
        confirmText={profile.doctorCode ?? profile.firstName}
        loading={removingProfile.isLoading}
        onConfirm={async () => {
          const ok = await run(() => remove(id).unwrap(), { success: "Doctor profile deleted" });
          if (ok !== undefined) router.replace("/admin/doctors");
        }}
      />
    </DoctorProfileTargetProvider>
  );
}
