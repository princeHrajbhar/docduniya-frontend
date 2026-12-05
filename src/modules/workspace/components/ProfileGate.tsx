"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { ProfileSteps } from "@/modules/doctors/screens/DoctorOnboardingScreen";
import { PatientOnboardingScreen } from "@/modules/patients/screens/PatientOnboardingScreen";
import type { Role } from "@/shared/types/auth";
import { Empty, PageHeading, SmallLink } from "@/shared/ui/ui";

/**
 * What a doctor or patient sees before they have a profile. Account settings work as usual,
 * the profile page creates the profile, and other pages point there because they need it.
 */
export function ProfileGate({ role, email, children }: { role: Role; email: string; children: ReactNode }) {
  const pathname = usePathname();
  const profilePage = `/${role}/profile`;

  if (pathname === `/${role}/settings`) return children;
  if (pathname === profilePage) {
    return role === "doctor" ? <ProfileSteps email={email} inWorkspace /> : <PatientOnboardingScreen email={email} inWorkspace />;
  }
  return (
    <div className="space-y-6">
      <PageHeading eyebrow={`${role === "doctor" ? "Doctor" : "Patient"} workspace`} title="Welcome to DocDuniya" description={`Signed in as ${email}.`} />
      <Empty
        title="Complete your profile"
        description="This page becomes available once your profile is created."
        action={<SmallLink href={profilePage} primary>Complete profile</SmallLink>}
      />
    </div>
  );
}
