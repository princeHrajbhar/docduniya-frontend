import { CONSULTATION_MODES, GENDERS } from "@/shared/lib/options";
import { AddressFields } from "@/shared/ui/AddressFields";
import { Checkbox, Grid, Input, Select, TextArea } from "@/shared/ui/forms";
import { label } from "@/shared/ui/ui";
import { DOCTOR_SALUTATIONS, QUALIFICATION_LEVELS, REGISTRATION_TYPES, SYSTEMS_OF_MEDICINE } from "./options";
import type { DoctorProfile } from "./types";

/** Doctor form sections, shared by registration and the profile page. */

export function PersonalFields({ doctor, email }: { doctor?: DoctorProfile; email?: string }) {
  return (
    <>
      <Grid>
        <Select name="salutation" title="Title" options={DOCTOR_SALUTATIONS} defaultValue={doctor?.salutation ?? "dr"} />
        <Input name="firstName" title="First name" required maxLength={100} defaultValue={doctor?.firstName} />
        <Input name="middleName" title="Middle name" maxLength={100} defaultValue={doctor?.middleName} />
        <Input name="lastName" title="Last name" maxLength={100} defaultValue={doctor?.lastName} />
        <Select name="gender" title="Gender" required options={GENDERS} defaultValue={doctor?.gender} />
        <Input name="dateOfBirth" title="Date of birth" type="date" defaultValue={doctor?.dateOfBirth?.slice(0, 10)} />
        <Input name="phone" title="Mobile number" required type="tel" placeholder="+91 98765 43210" defaultValue={doctor?.phone} />
        <Input name="alternatePhone" title="Alternate number" type="tel" defaultValue={doctor?.alternatePhone} />
        <Input name="email" title="Contact email" type="email" defaultValue={doctor?.email ?? email} />
        <Input name="languagesSpoken" title="Languages spoken" hint="Separate with commas" defaultValue={doctor?.languagesSpoken?.join(", ")} />
      </Grid>
      <AddressFields value={doctor?.address} />
      <Grid>
        <Input name="headline" title="Headline" maxLength={200} wide defaultValue={doctor?.headline} />
        <TextArea name="bio" title="About you" maxLength={3000} defaultValue={doctor?.bio} />
      </Grid>
    </>
  );
}

export function ProfessionalFields({ doctor }: { doctor?: DoctorProfile }) {
  const modes = doctor?.consultationModes ?? ["in_person"];
  return (
    <>
      <Grid>
        <Input name="primarySpecialization" title="Primary specialization" required maxLength={200} placeholder="Cardiology" defaultValue={doctor?.primarySpecialization} />
        <Select name="systemOfMedicine" title="System of medicine" options={SYSTEMS_OF_MEDICINE} defaultValue={doctor?.systemOfMedicine ?? "allopathy"} />
        <Input name="additionalSpecializations" title="Other specializations" hint="Separate with commas" defaultValue={doctor?.additionalSpecializations?.join(", ")} />
        <Input name="servicesOffered" title="Services offered" hint="Separate with commas" defaultValue={doctor?.servicesOffered?.join(", ")} />
        <Input name="practiceStartYear" title="Practising since (year)" type="number" min={1900} max={2100} defaultValue={doctor?.practiceStartYear} />
        <Input name="averageConsultationMinutes" title="Minutes per consultation" type="number" min={5} max={240} defaultValue={doctor?.averageConsultationMinutes} />
        <Input name="inPersonFee" title="In-person fee (₹)" type="number" min={0} defaultValue={doctor?.consultationFees?.find((f) => f.mode === "in_person")?.amount} />
      </Grid>
      <fieldset>
        <legend className="dd-muted mb-3 text-[11px] font-bold tracking-wider uppercase">Consultation modes</legend>
        <div className="flex flex-wrap gap-4">
          {CONSULTATION_MODES.map((mode) => <Checkbox key={mode} name="consultationModes" value={mode} title={label(mode)} defaultChecked={modes.includes(mode)} />)}
        </div>
      </fieldset>
    </>
  );
}

export function RegistrationFields() {
  return (
    <Grid>
      <Input name="council" title="Medical council" required maxLength={200} placeholder="Delhi Medical Council" />
      <Input name="registrationNumber" title="Registration number" required minLength={2} maxLength={50} />
      <Select name="registrationType" title="Registration type" options={REGISTRATION_TYPES} defaultValue="permanent" />
      <Input name="registrationYear" title="Registration year" type="number" min={1900} max={2100} />
    </Grid>
  );
}

export function QualificationFields() {
  return (
    <Grid>
      <Input name="degree" title="Degree" required maxLength={100} placeholder="MBBS" />
      <Select name="level" title="Level" required options={QUALIFICATION_LEVELS} />
      <Input name="institution" title="Institution" required maxLength={200} />
      <Input name="yearOfCompletion" title="Year completed" required type="number" min={1900} max={2100} />
    </Grid>
  );
}

export function AgreementFields({ doctor }: { doctor?: DoctorProfile }) {
  const accepted = doctor?.agreements;
  return (
    <div className="space-y-3">
      {!accepted?.termsAcceptedAt && <Checkbox name="acceptTerms" title="I accept the DocDuniya terms of service." required={!doctor} />}
      {!accepted?.privacyPolicyAcceptedAt && <Checkbox name="acceptPrivacyPolicy" title="I accept the privacy policy." required={!doctor} />}
      {!accepted?.telemedicineGuidelinesAcceptedAt && <Checkbox name="acceptTelemedicineGuidelines" title="I will follow the Telemedicine Practice Guidelines for online consultations." />}
    </div>
  );
}
