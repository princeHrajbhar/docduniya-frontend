"use client";

import { completeOnboarding } from "@/modules/auth/actions";
import { AuthHeading } from "@/modules/auth/components/AuthHeading";
import { PATIENT_STEPS, Steps } from "@/modules/auth/components/Steps";
import { ActionForm } from "@/shared/ui/forms";
import { useCreateMyPatientMutation } from "../api";
import { PatientFields } from "../fields";
import { patientBody } from "../mappers";

export function PatientOnboardingScreen({ email, inWorkspace = false }: { email: string; inWorkspace?: boolean }) {
  const [create] = useCreateMyPatientMutation();
  return (
    <div className="w-full">
      {!inWorkspace && <Steps steps={PATIENT_STEPS} current={2} />}
      <AuthHeading eyebrow={inWorkspace ? "Your profile" : "Patient registration"} title="Your health" accent="profile." description="The essentials now; add more from your profile whenever you like." />
      <ActionForm submit="Create my profile" className="mt-8" onSubmit={async (form) => { await create(patientBody(form, false)).unwrap(); await completeOnboarding("/patient/profile"); }}>
        <PatientFields email={email} />
      </ActionForm>
    </div>
  );
}
