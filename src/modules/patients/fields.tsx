import { GENDERS } from "@/shared/lib/options";
import { AddressFields } from "@/shared/ui/AddressFields";
import { Grid, Input, Select } from "@/shared/ui/forms";
import { BLOOD_GROUPS, MARITAL_STATUSES, PATIENT_SALUTATIONS } from "./options";
import type { PatientProfile } from "./types";

export function PatientFields({ patient, email }: { patient?: PatientProfile; email?: string }) {
  return (
    <>
      <Grid>
        <Select name="salutation" title="Title" options={PATIENT_SALUTATIONS} defaultValue={patient?.salutation} />
        <Input name="firstName" title="First name" required maxLength={100} defaultValue={patient?.firstName} />
        <Input name="middleName" title="Middle name" maxLength={100} defaultValue={patient?.middleName} />
        <Input name="lastName" title="Last name" maxLength={100} defaultValue={patient?.lastName} />
        <Select name="gender" title="Gender" required options={GENDERS} defaultValue={patient?.gender} />
        <Input name="dateOfBirth" title="Date of birth" required type="date" defaultValue={patient?.dateOfBirth?.slice(0, 10)} />
        <Input name="phone" title="Mobile number" required type="tel" placeholder="+91 98765 43210" defaultValue={patient?.phone} />
        <Input name="alternatePhone" title="Alternate number" type="tel" defaultValue={patient?.alternatePhone} />
        <Input name="email" title="Contact email" type="email" defaultValue={patient?.email ?? email} />
        <Select name="bloodGroup" title="Blood group" options={BLOOD_GROUPS.map((g): [string, string] => [g, g === "unknown" ? "Unknown" : g])} defaultValue={patient?.bloodGroup} />
        <Select name="maritalStatus" title="Marital status" options={MARITAL_STATUSES} defaultValue={patient?.maritalStatus} />
        <Input name="occupation" title="Occupation" maxLength={200} defaultValue={patient?.occupation} />
        <Input name="preferredLanguage" title="Preferred language" maxLength={50} defaultValue={patient?.preferredLanguage} />
        <Input name="heightCm" title="Height (cm)" type="number" min={20} max={300} step="any" defaultValue={patient?.heightCm} />
        <Input name="weightKg" title="Weight (kg)" type="number" min={0.5} max={700} step="any" defaultValue={patient?.weightKg} />
      </Grid>
      <AddressFields value={patient?.address} />
    </>
  );
}
