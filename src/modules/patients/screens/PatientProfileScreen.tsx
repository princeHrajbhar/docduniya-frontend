"use client";

import { selectSession } from "@/modules/auth/session.slice";
import { pick } from "@/shared/lib/forms";
import { QueryState } from "@/shared/ui/data";
import { ActionForm, Grid, Input, Select } from "@/shared/ui/forms";
import { label, Metric, PageHeading, Panel, StatusBadge } from "@/shared/ui/ui";
import { useAppSelector } from "@/store/hooks";
import { keepEntries, useGetMyPatientQuery, useUpdateMyPatientMutation, useUploadMyPhotoMutation } from "../api";
import { PatientFields } from "../fields";
import { patientBody } from "../mappers";
import { ALLERGY_SEVERITIES, ALLERGY_TYPES } from "../options";
import type { PatientProfile } from "../types";

export function PatientProfileScreen() {
  const query = useGetMyPatientQuery();
  return (
    <>
      <PageHeading eyebrow="Patient workspace" title="My profile" description="Your personal and health details, kept private to you and the doctors you book." />
      <QueryState query={query}>{(patient) => <Profile patient={patient} />}</QueryState>
    </>
  );
}

function Profile({ patient }: { patient: PatientProfile }) {
  const email = useAppSelector(selectSession)?.email;
  const [update] = useUpdateMyPatientMutation();
  const [uploadPhoto] = useUploadMyPhotoMutation();
  const save = (body: object) => update(body).unwrap();

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Profile completion" value={`${patient.profileCompletion.percentage}%`} detail={patient.patientCode} />
        <Metric label="Age" value={patient.age ?? "—"} detail={label(patient.gender)} />
        <Metric label="Blood group" value={patient.bloodGroup && patient.bloodGroup !== "unknown" ? patient.bloodGroup : "—"} />
        <Metric label="BMI" value={patient.bmi ?? "—"} detail="From height and weight" />
      </div>

      <Panel eyebrow="Identity" title="Profile photo">
        <div className="flex flex-wrap items-center gap-6">
          {patient.profilePhoto?.url ? (
            // Signed, short-lived storage URL: not something the image optimizer should cache.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={patient.profilePhoto.url} alt={patient.fullName} className="dd-border h-20 w-20 rounded-full border object-cover" />
          ) : (
            <span className="dd-surface-muted dd-muted grid h-20 w-20 place-items-center rounded-full border text-xs">No photo</span>
          )}
          <ActionForm submit="Upload photo" success="Photo updated." tone="secondary" resetOnSuccess onSubmit={(form) => uploadPhoto(form).unwrap()}>
            <Input name="photo" title="Image (max 5 MB)" type="file" accept="image/*" required />
          </ActionForm>
        </div>
      </Panel>

      <Panel eyebrow="Details" title="Personal and contact information">
        <ActionForm submit="Save profile" success="Profile saved." onSubmit={(form) => save(patientBody(form, true))}>
          <PatientFields patient={patient} email={email} />
        </ActionForm>
      </Panel>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel eyebrow="Safety" title="Allergies">
          <ul className="mb-5 space-y-2">
            {(patient.allergies ?? []).map((a, i) => (
              <li key={i} className="dd-surface-muted flex items-center justify-between gap-3 rounded-xl border px-4 py-3">
                <span className="dd-text text-sm font-bold">{a.allergen} <span className="dd-muted font-normal">· {label(a.type)}</span></span>
                <StatusBadge value={a.severity} />
              </li>
            ))}
            {!patient.allergies?.length && <li className="dd-muted text-sm">None recorded.</li>}
          </ul>
          <ActionForm submit="Add allergy" success="Allergy added." tone="secondary" resetOnSuccess onSubmit={(form) => save({ allergies: [...keepEntries(patient.allergies, ["allergen", "type", "reaction", "severity", "notedOn", "notes"]), pick(form, ["allergen", "type", "severity"])] })}>
            <Grid>
              <Input name="allergen" title="Allergen" required maxLength={200} wide />
              <Select name="type" title="Type" required options={ALLERGY_TYPES} />
              <Select name="severity" title="Severity" required options={ALLERGY_SEVERITIES} />
            </Grid>
          </ActionForm>
        </Panel>
        <Panel eyebrow="Care network" title="Emergency contacts">
          <ul className="mb-5 space-y-2">
            {(patient.emergencyContacts ?? []).map((c, i) => (
              <li key={i} className="dd-surface-muted rounded-xl border px-4 py-3">
                <p className="dd-text text-sm font-bold">{c.name} <span className="dd-muted font-normal">· {c.relationship}</span></p>
                <p className="dd-muted text-xs">{c.phone}</p>
              </li>
            ))}
            {!patient.emergencyContacts?.length && <li className="dd-muted text-sm">None recorded.</li>}
          </ul>
          <ActionForm submit="Add contact" success="Contact added." tone="secondary" resetOnSuccess onSubmit={(form) => save({ emergencyContacts: [...keepEntries(patient.emergencyContacts, ["name", "relationship", "phone", "alternatePhone", "email", "isPrimary"]), pick(form, ["name", "relationship", "phone"])] })}>
            <Grid>
              <Input name="name" title="Name" required maxLength={200} />
              <Input name="relationship" title="Relationship" required maxLength={100} />
              <Input name="phone" title="Phone" required type="tel" />
            </Grid>
          </ActionForm>
        </Panel>
      </div>
    </div>
  );
}
