import { numbers, pick } from "@/shared/lib/forms";

/** The same opening hours on every ticked day. */
export function scheduleBody(form: FormData) {
  const startTime = String(form.get("startTime"));
  const endTime = String(form.get("endTime"));
  return {
    ...pick(form, ["doctorId", "effectiveFrom"]),
    ...numbers(form, ["slotDurationMinutes", "maxPatientsPerSlot"]),
    consultationModes: form.getAll("consultationModes").map(String),
    weeklyShifts: form.getAll("days").map((dayOfWeek) => ({ dayOfWeek, startTime, endTime })),
  };
}
