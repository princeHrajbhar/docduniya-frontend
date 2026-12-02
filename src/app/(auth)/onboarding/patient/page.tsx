import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthFallback } from "@/modules/auth/components/LoginPage";
import { PatientOnboardingScreen } from "@/modules/patients/screens/PatientOnboardingScreen";
import { requireSession } from "@/shared/lib/session";
import { StoreProvider } from "@/store/StoreProvider";

export const metadata = { title: "Complete your registration – DocDuniya" };

export default function PatientOnboardingPage() {
  return (
    <Suspense fallback={<AuthFallback />}>
      <Onboarding  />
    </Suspense>
  );
}

async function Onboarding() {
  const session = await requireSession("patient");
  if (session.patientId) redirect("/patient/profile");
  return (
    <StoreProvider session={session}>
      <PatientOnboardingScreen email={session.email} />
    </StoreProvider>
  );
}
