import { AddressFields } from "@/shared/ui/AddressFields";
import { Grid, Input, Select, TextArea } from "@/shared/ui/forms";
import { ORGANIZATION_TYPES } from "./options";
import type { Organization } from "./types";

export function OrganizationFields({ organization }: { organization?: Organization }) {
  return (
    <>
      <Grid>
        <Input name="name" title="Organization name" required maxLength={200} defaultValue={organization?.name} />
        <Select name="type" title="Type" required options={ORGANIZATION_TYPES} defaultValue={organization?.type} />
        <Input name="phone" title="Phone" required type="tel" defaultValue={organization?.phone} />
        <Input name="email" title="Email" type="email" defaultValue={organization?.email} />
        <Input name="website" title="Website" type="url" placeholder="https://" defaultValue={organization?.website} />
        <Input name="specialties" title="Specialties" hint="Separate with commas" defaultValue={organization?.specialties?.join(", ")} />
        <Input name="establishmentRegistrationNumber" title="Establishment registration number" hint="Needed for admin verification" maxLength={100} defaultValue={organization?.registration?.establishmentRegistrationNumber} />
        <Input name="registrationAuthority" title="Registration authority" maxLength={200} defaultValue={organization?.registration?.registrationAuthority} />
      </Grid>
      <AddressFields value={organization?.address} required />
      <TextArea name="description" title="Description" maxLength={5000} defaultValue={organization?.description} />
    </>
  );
}
