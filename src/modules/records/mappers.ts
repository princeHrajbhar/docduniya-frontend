import { pick } from "@/shared/lib/forms";

const lines = (form: FormData, key: string) => String(form.get(key) ?? "").split("\n").map((line) => line.trim()).filter(Boolean);

/** One medicine per line: "name, dose, frequency, days". */
const medications = (form: FormData) =>
  lines(form, "medicationLines").map((line) => {
    const [name, dose, frequency, days] = line.split(",").map((part) => part.trim());
    return { name, ...(dose ? { dose } : {}), ...(frequency ? { frequency } : {}), ...(Number(days) > 0 ? { durationDays: Number(days) } : {}) };
  });

const diagnoses = (form: FormData) => lines(form, "diagnosisLines").map((name) => ({ name }));

function vitals(form: FormData) {
  const values = Object.fromEntries(
    ["temperatureC", "pulseBpm", "systolicBp", "diastolicBp", "spo2", "weightKg"].filter((key) => form.get(key)).map((key) => [key, Number(form.get(key))]),
  );
  return Object.keys(values).length ? { vitals: values } : {};
}

function clinical(form: FormData) {
  return {
    ...pick(form, ["chiefComplaint", "advice"]),
    ...(diagnoses(form).length ? { diagnoses: diagnoses(form) } : {}),
    ...(medications(form).length ? { medications: medications(form) } : {}),
  };
}

/** A record the patient adds about care received elsewhere. */
export function ownRecordBody(form: FormData) {
  const facility = String(form.get("facilityName") ?? "").trim();
  return { ...pick(form, ["recordType", "visitDate", "doctorName"]), ...(facility ? { facility: { name: facility } } : {}), ...clinical(form) };
}

/** The doctor's record for an appointment. */
export function visitRecordBody(appointmentId: string, form: FormData) {
  const tests = lines(form, "testLines").map((testName) => ({ testName }));
  return { appointmentId, ...clinical(form), ...vitals(form), ...(tests.length ? { labTests: tests } : {}), ...pick(form, ["privateNotes"]) };
}
