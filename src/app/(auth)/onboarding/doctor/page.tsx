import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthFallback } from "@/modules/auth/components/LoginPage";
import { DoctorOnboardingScreen } from "@/modules/doctors/screens/DoctorOnboardingScreen";
import { requireSession } from "@/shared/lib/session";
import { StoreProvider } from "@/store/StoreProvider";

export const metadata = { title: "Complete your registration – DocDuniya" };

export default function DoctorOnboardingPage({ searchParams }: PageProps<"/onboarding/doctor">) {
  return (
    <Suspense fallback={<AuthFallback />}>
      <Onboarding searchParams={searchParams} />
    </Suspense>
  );
}

async function Onboarding({ searchParams }: { searchParams: PageProps<"/onboarding/doctor">["searchParams"] }) {
  const session = await requireSession("doctor");
  const { step } = await searchParams;
  if (session.doctorId && step !== "organization") redirect("/doctor/dashboard");
  return (
    <StoreProvider session={session}>
      <DoctorOnboardingScreen email={session.email} hasProfile={Boolean(session.doctorId)} />
    </StoreProvider>
  );
}
