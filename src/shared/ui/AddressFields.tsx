import type { Address } from "@/shared/types/common";
import { Grid, Input } from "./forms";

/** The backend accepts an address only when line 1, city, state and PIN code are all present. */
export function AddressFields({ value, required }: { value?: Address; required?: boolean }) {
  return (
    <Grid>
      <Input name="line1" title="Address line 1" required={required} maxLength={200} defaultValue={value?.line1} />
      <Input name="line2" title="Address line 2" maxLength={200} defaultValue={value?.line2} />
      <Input name="city" title="City" required={required} maxLength={100} defaultValue={value?.city} />
      <Input name="state" title="State" required={required} maxLength={100} defaultValue={value?.state} />
      <Input name="postalCode" title="PIN code" required={required} maxLength={10} defaultValue={value?.postalCode} />
      <Input name="country" title="Country" maxLength={100} defaultValue={value?.country ?? "India"} />
    </Grid>
  );
}
