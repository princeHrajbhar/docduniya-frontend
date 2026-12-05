"use client";

import { useSearchParams } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { completeOnboarding } from "@/modules/auth/actions";
import { AuthHeading } from "@/modules/auth/components/AuthHeading";
import { DOCTOR_STEPS, Steps } from "@/modules/auth/components/Steps";
import { goToStep, selectDoctorStep, type DoctorStep } from "@/modules/auth/registration.slice";
import { useListOpenOrganizationsQuery, useCreateOrganizationMutation } from "@/modules/organizations/api";
import { OrganizationFields } from "@/modules/organizations/fields";
import { organizationBody } from "@/modules/organizations/mappers";
import { errorText } from "@/shared/api/baseApi";
import { Spinner, cx } from "@/shared/components/ui/primitives";
import { ActionForm } from "@/shared/ui/forms";
import { buttonBase, label, Notice } from "@/shared/ui/ui";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useCreateMyDoctorMutation } from "../api";
import { AgreementFields, PersonalFields, ProfessionalFields, QualificationFields, RegistrationFields } from "../fields";
import { newDoctorBody } from "../mappers";

const ORGANIZATION_STEP = "/onboarding/doctor?step=organization";

/** Doctor registration after the email code: personal, professional, then organization. */
export function DoctorOnboardingScreen({ email, hasProfile }: { email: string; hasProfile: boolean }) {
  const params = useSearchParams();
  return hasProfile && params.get("step") === "organization" ? <OrganizationStep /> : <ProfileSteps email={email} />;
}

/** Steps 3 and 4 share one form, so going back keeps what was typed. */
export function ProfileSteps({ email, inWorkspace = false }: { email: string; inWorkspace?: boolean }) {
  const step = useAppSelector(selectDoctorStep);
  const dispatch = useAppDispatch();
  const [createDoctor] = useCreateMyDoctorMutation();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const personal = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);

  const go = (to: DoctorStep) => {
    dispatch(goToStep(to));
    setError("");
    top.current?.scrollIntoView();
  };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === "personal") {
      const fields = personal.current?.querySelectorAll<HTMLInputElement>("input, select, textarea");
      if (Array.from(fields ?? []).every((field) => field.reportValidity())) go("professional");
      return;
    }
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    try {
      await createDoctor(newDoctorBody(form)).unwrap();
      await completeOnboarding(inWorkspace ? "/doctor/profile" : ORGANIZATION_STEP);
    } catch (failure) {
      setError(errorText(failure));
      setPending(false);
    }
  }

  const heading = "dd-text mt-2 text-sm font-black tracking-wider uppercase";
  return (
    <div ref={top} className="w-full">
      {!inWorkspace && <Steps steps={DOCTOR_STEPS} current={step === "personal" ? 2 : 3} />}
      <AuthHeading
        eyebrow={inWorkspace ? "Your profile" : "Doctor registration"}
        title={step === "personal" ? "Your personal" : "Your professional"}
        accent="details."
        description={step === "personal" ? "Who you are and how patients and organizations can reach you." : "Your specialization, council registration and degree. An admin verifies these."}
      />
      <form onSubmit={submit} noValidate={step === "personal"} className="mt-8 space-y-5">
        <div ref={personal} className={cx("space-y-5", step !== "personal" && "hidden")}>
          <PersonalFields email={email} />
        </div>
        <div className={cx("space-y-5", step !== "professional" && "hidden")}>
          <ProfessionalFields />
          <h2 className={heading}>Medical council registration</h2>
          <RegistrationFields />
          <h2 className={heading}>Primary qualification</h2>
          <QualificationFields />
          <AgreementFields />
        </div>
        {error && <Notice tone="danger">{error}</Notice>}
        <div className="flex flex-wrap justify-between gap-3">
          {step === "professional" ? <button type="button" onClick={() => go("personal")} className={cx(buttonBase, "dd-button-secondary")}>Back</button> : <span />}
          <button type="submit" disabled={pending} aria-busy={pending} className={cx(buttonBase, "dd-button min-w-40")}>
            {pending && <Spinner />}
            {step === "personal" ? "Continue" : "Create doctor profile"}
          </button>
        </div>
      </form>
    </div>
  );
}

function OrganizationStep() {
  const { data } = useListOpenOrganizationsQuery({ limit: 6, acceptingJoinRequests: true });
  const [createOrganization] = useCreateOrganizationMutation();
  return (
    <div className="w-full">
      <Steps steps={DOCTOR_STEPS} current={4} />
      <AuthHeading eyebrow="Doctor registration" title="Your" accent="organization." description="Register the hospital or clinic you run, or join an existing one once an admin has verified your profile. This step is optional." />
      <div className="mt-8 space-y-6">
        <Notice>Joining works both ways: after verification you can send a join request, and verified organizations can invite you. You become a member when both sides accept.</Notice>
        {data && data.items.length > 0 && (
          <div>
            <h2 className="dd-text text-sm font-black tracking-wider uppercase">Verified organizations you can join later</h2>
            <ul className="mt-3 space-y-2">
              {data.items.map((o) => (
                <li key={o.id} className="dd-surface-muted rounded-xl border px-4 py-3">
                  <p className="dd-text text-sm font-bold">{o.name}</p>
                  <p className="dd-muted text-xs">{label(o.type)} · {o.address.city}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
        <details className="dd-border rounded-2xl border p-4">
          <summary className="dd-text cursor-pointer text-sm font-bold">I run an organization — register it now</summary>
          <ActionForm submit="Register organization" className="mt-5" onSubmit={async (form) => { await createOrganization(organizationBody(form, false)).unwrap(); await completeOnboarding("/doctor/dashboard"); }}>
            <OrganizationFields />
          </ActionForm>
        </details>
        {/* A full navigation, so the server reads the updated session. */}
        <button type="button" onClick={() => void completeOnboarding("/doctor/dashboard")} className={cx(buttonBase, "dd-button w-full")}>Go to my dashboard</button>
      </div>
    </div>
  );
}
