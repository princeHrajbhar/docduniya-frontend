import { address, list, pick } from "@/shared/lib/forms";

export function organizationBody(form: FormData, clearable: boolean) {
  const registration = pick(form, ["establishmentRegistrationNumber", "registrationAuthority"]);
  const where = address(form);
  return {
    ...pick(form, ["name", "type", "phone"]),
    ...pick(form, ["email", "website", "description"], clearable),
    ...(form.has("specialties") ? { specialties: list(form, "specialties") } : {}),
    ...(where ? { address: where } : {}),
    ...(Object.keys(registration).length ? { registration } : {}),
  };
}
