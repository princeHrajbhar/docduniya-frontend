"use client";

import { isNotFound } from "@/core/api/errors";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Spinner";
import { ErrorState } from "@/components/ui/States";
import { useMyDoctorProfileQuery } from "../api";
import { AgreementsCard } from "./AgreementsCard";
import { BasicInfoForm } from "./BasicInfoForm";
import { CreateDoctorProfile } from "./CreateDoctorProfile";
import { CredentialsSection } from "./CredentialsSection";
import { PracticeForm } from "./PracticeForm";
import { ProfileSummaryCard } from "./ProfileSummaryCard";

export function DoctorProfilePage() {
  const { data, isLoading, isError, error, refetch } = useMyDoctorProfileQuery();

  return (
    <>
      <PageHeader title="My profile" description="Keep your details accurate. Patients see what you add here once you're verified." />
      {isLoading ? (
        <div className="space-y-4"><Skeleton className="h-40" /><Skeleton className="h-96" /></div>
      ) : isError && isNotFound(error) ? (
        <CreateDoctorProfile />
      ) : isError || !data ? (
        <Card><ErrorState error={error} onRetry={refetch} /></Card>
      ) : (
        <div className="space-y-6">
          <ProfileSummaryCard profile={data} />
          <BasicInfoForm profile={data} />
          <PracticeForm profile={data} />
          <CredentialsSection profile={data} section="registrations" />
          <CredentialsSection profile={data} section="qualifications" />
          <AgreementsCard profile={data} />
        </div>
      )}
    </>
  );
}
