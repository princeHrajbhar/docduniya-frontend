"use client";

import { selectSession } from "@/modules/auth/session.slice";
import { QueryState } from "@/shared/ui/data";
import { ActionButton, ActionForm, Input } from "@/shared/ui/forms";
import { ExternalFile, label, Metric, Notice, PageHeading, Panel, StatusBadge } from "@/shared/ui/ui";
import type { StoredFile, VerificationStatus } from "@/shared/types/common";
import { useAppSelector } from "@/store/hooks";
import { useGetMyDoctorQuery, useSubmitMyVerificationMutation, useUpdateMyDoctorMutation, useUploadMyDoctorFileMutation } from "../api";
import { AgreementFields, PersonalFields, ProfessionalFields, QualificationFields, RegistrationFields } from "../fields";
import { agreementsBody, keepQualification, keepRegistration, personalBody, professionalBody, qualificationBody, registrationBody } from "../mappers";
import type { DoctorProfile } from "../types";

export function DoctorProfileScreen() {
  const query = useGetMyDoctorQuery();
  return (
    <>
      <PageHeading eyebrow="Practice" title="Profile & verification" description="Complete your details, upload your certificates and submit them for admin verification." />
      <QueryState query={query}>{(doctor) => <Profile doctor={doctor} />}</QueryState>
    </>
  );
}

type Section = "registrations" | "qualifications";

function Credential({ title, detail, status, file, onRemove, onUpload }: {
  title: string; detail: string; status?: VerificationStatus; file?: StoredFile;
  onRemove: () => Promise<unknown>; onUpload: (form: FormData) => Promise<unknown>;
}) {
  return (
    <li className="dd-surface-muted space-y-3 rounded-2xl border p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="dd-text text-sm font-bold">{title}</p>
          <p className="dd-muted mt-1 text-xs">{detail}</p>
          <p className="mt-1"><ExternalFile url={file?.url}>View certificate</ExternalFile></p>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge value={status ?? "pending"} />
          <ActionButton action={onRemove} confirm="Confirm remove">Remove</ActionButton>
        </div>
      </div>
      <ActionForm submit={file ? "Replace certificate" : "Upload certificate"} success="Certificate uploaded." tone="secondary" resetOnSuccess onSubmit={onUpload}>
        <Input name="file" title="Image or PDF (max 10 MB)" type="file" accept="image/*,application/pdf" required />
      </ActionForm>
    </li>
  );
}

function Profile({ doctor }: { doctor: DoctorProfile }) {
  const email = useAppSelector(selectSession)?.email;
  const [update] = useUpdateMyDoctorMutation();
  const [upload] = useUploadMyDoctorFileMutation();
  const [submit] = useSubmitMyVerificationMutation();
  const agreements = doctor.agreements;
  const pendingAgreements = !agreements?.termsAcceptedAt || !agreements.privacyPolicyAcceptedAt || !agreements.telemedicineGuidelinesAcceptedAt;
  const canSubmit = doctor.verificationStatus === "pending" || doctor.verificationStatus === "rejected";
  const save = (body: object) => update(body).unwrap();

  /** The backend replaces whole lists. */
  const saveList = (section: Section, change: (items: Array<Record<string, unknown>>) => unknown[]) =>
    save({ [section]: change(section === "registrations" ? doctor.registrations.map(keepRegistration) : doctor.qualifications.map(keepQualification)) });
  const actions = (section: Section, id: string) => ({
    onRemove: () => saveList(section, (items) => items.filter((item) => item._id !== id)),
    onUpload: (form: FormData) => upload({ path: `${section}/${id}/document`, form }).unwrap(),
  });

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Metric label="Verification" value={label(doctor.verificationStatus)} />
        <Metric label="Profile completion" value={`${doctor.profileCompletion.percentage}%`} detail={doctor.profileCompletion.missingFields.slice(0, 4).join(", ")} />
        <Metric label="Visibility" value={doctor.isProfilePublic ? "Public" : "Hidden"} />
      </div>

      {doctor.verificationNotes && <Notice tone={doctor.verificationStatus === "rejected" ? "danger" : "warning"}>Admin note: {doctor.verificationNotes}</Notice>}

      <Panel eyebrow="Verification" title="Admin verification">
        <p className="dd-muted mb-4 text-sm">You need a registration with its certificate uploaded, a qualification, and the terms and privacy policy accepted.</p>
        <div className="flex flex-wrap items-start gap-3">
          {canSubmit && <ActionButton tone="primary" action={() => submit().unwrap()}>Submit for verification</ActionButton>}
          {doctor.verificationStatus === "verified" && (
            <ActionButton action={() => save({ isProfilePublic: !doctor.isProfilePublic })}>{doctor.isProfilePublic ? "Hide my profile" : "Make my profile public"}</ActionButton>
          )}
          {doctor.verificationStatus === "under_review" && <StatusBadge value="under_review" />}
        </div>
        {pendingAgreements && (
          <ActionForm submit="Record my acceptance" success="Agreements recorded." tone="secondary" className="mt-5" onSubmit={(form) => save(agreementsBody(form))}>
            <AgreementFields doctor={doctor} />
          </ActionForm>
        )}
      </Panel>

      <Panel eyebrow="Step 1" title="Personal details">
        <ActionForm submit="Save personal details" success="Personal details saved." onSubmit={(form) => save(personalBody(form, true))}>
          <PersonalFields doctor={doctor} email={email} />
        </ActionForm>
        <div className="mt-6 flex flex-wrap items-center gap-5">
          {doctor.profilePhoto?.url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={doctor.profilePhoto.url} alt={doctor.displayName} className="dd-border h-20 w-20 rounded-full border object-cover" />
          )}
          <ActionForm submit="Upload photo" success="Photo updated." tone="secondary" resetOnSuccess onSubmit={(form) => upload({ path: "files/profile-photo", form }).unwrap()}>
            <Input name="file" title="Profile photo (max 5 MB)" type="file" accept="image/*" required />
          </ActionForm>
        </div>
      </Panel>

      <Panel eyebrow="Step 2" title="Professional details">
        <ActionForm submit="Save professional details" success="Professional details saved." onSubmit={(form) => save(professionalBody(form, true, doctor))}>
          <ProfessionalFields doctor={doctor} />
        </ActionForm>
      </Panel>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel eyebrow="Step 3" title="Medical council registrations">
          <ul className="mb-5 space-y-3">
            {doctor.registrations.map((r) => (
              <Credential key={r._id} title={r.registrationNumber} detail={`${r.council}${r.registrationYear ? ` · ${r.registrationYear}` : ""}`} status={r.verificationStatus} file={r.certificate} {...actions("registrations", r._id)} />
            ))}
          </ul>
          <ActionForm submit="Add registration" success="Registration added." tone="secondary" resetOnSuccess onSubmit={(form) => saveList("registrations", (items) => [...items, registrationBody(form)])}>
            <RegistrationFields />
          </ActionForm>
        </Panel>
        <Panel eyebrow="Step 4" title="Qualifications">
          <ul className="mb-5 space-y-3">
            {doctor.qualifications.map((q) => (
              <Credential key={q._id} title={`${q.degree} · ${label(q.level)}`} detail={`${q.institution} · ${q.yearOfCompletion}`} status={q.verificationStatus} file={q.certificate} {...actions("qualifications", q._id)} />
            ))}
          </ul>
          <ActionForm submit="Add qualification" success="Qualification added." tone="secondary" resetOnSuccess onSubmit={(form) => saveList("qualifications", (items) => [...items, qualificationBody(form)])}>
            <QualificationFields />
          </ActionForm>
        </Panel>
      </div>
    </div>
  );
}
