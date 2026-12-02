import { address, numbers, pick } from "@/shared/lib/forms";

export function patientBody(form: FormData, clearable: boolean) {
  const home = address(form);
  return {
    ...pick(form, ["firstName", "gender", "dateOfBirth", "phone"]),
    ...pick(form, ["salutation", "middleName", "lastName", "email", "alternatePhone", "bloodGroup", "maritalStatus", "occupation", "preferredLanguage"], clearable),
    ...numbers(form, ["heightCm", "weightKg"], clearable),
    ...(home ? { address: home } : {}),
  };
}
