"use client";

import { useParams, useRouter } from "next/navigation";
import { BOOKABLE_MODES } from "@/shared/lib/options";
import { pick } from "@/shared/lib/forms";
import { cx } from "@/shared/components/ui/primitives";
import { QueryState, useUrlParams } from "@/shared/ui/data";
import { ActionForm, Checkbox, TextArea } from "@/shared/ui/forms";
import { buttonBase, Empty, formatDate, inputClass, label, PageHeading, Panel, SmallLink } from "@/shared/ui/ui";
import { useBookAppointmentMutation, useGetSlotsQuery } from "../api";
import { todayIn } from "../format";

export function BookDoctorScreen() {
  const { doctorId } = useParams<{ doctorId: string }>();
  const params = useUrlParams();
  const mode = params.mode ?? "in_person";
  const slots = useGetSlotsQuery({ doctorId, params: { mode, from: params.from } });
  const [book] = useBookAppointmentMutation();
  const router = useRouter();
  const online = mode !== "in_person";

  return (
    <>
      <PageHeading eyebrow="Care" title="Choose a time" description="Slots for seven days from the date you pick." action={<SmallLink href="/patient/find">Back to search</SmallLink>} />
      <Panel>
        <form key={JSON.stringify(params)} className="mb-6 flex flex-wrap gap-3">
          <select name="mode" defaultValue={mode} aria-label="Consultation mode" className={cx(inputClass, "w-48")}>
            {BOOKABLE_MODES.map((m) => <option key={m} value={m}>{label(m)}</option>)}
          </select>
          <input name="from" type="date" min={todayIn()} defaultValue={params.from} aria-label="From date" className={cx(inputClass, "w-48")} />
          <button type="submit" className={cx(buttonBase, "dd-button")}>Show slots</button>
        </form>
        <QueryState query={slots}>
          {(data) => data.totalSlots ? (
            <ActionForm
              submit="Book appointment"
              onSubmit={async (form) => {
                const chosen = String(form.get("slot") ?? "");
                if (!chosen) throw { message: "Pick a time first." };
                const [start, organizationId] = chosen.split("|");
                const appointment = await book({
                  doctorId, start, organizationId, consultationMode: mode,
                  ...pick(form, ["reasonForVisit"]),
                  ...(form.get("teleconsultationConsent") ? { teleconsultationConsent: true } : {}),
                  ...(form.get("recordsSharingConsent") ? { recordsSharingConsent: true } : {}),
                }).unwrap();
                router.push(`/patient/appointments/${appointment.id}`);
              }}
            >
              {data.days.map((day) => (
                <fieldset key={day.date}>
                  <legend className="dd-text mb-2 text-sm font-black">{formatDate(day.date)}</legend>
                  <div className="flex flex-wrap gap-2">
                    {day.slots.map((slot) => {
                      const place = data.organizations.find((o) => o.id === slot.organizationId);
                      return (
                        <label key={slot.start + slot.organizationId} className="dd-surface-muted dd-text flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold has-checked:border-brand-500">
                          <input type="radio" name="slot" value={`${slot.start}|${slot.organizationId}`} className="accent-brand-600" />
                          {slot.startTime} <span className="dd-muted font-normal">{place?.name}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              ))}
              <div className="max-w-2xl space-y-4">
                <TextArea name="reasonForVisit" title="Reason for visit" maxLength={1000} />
                {online && <Checkbox name="teleconsultationConsent" title="I consent to an online consultation." required />}
                <Checkbox name="recordsSharingConsent" title="Share my health records with this doctor." />
              </div>
            </ActionForm>
          ) : <Empty title="No free slots in this range" description="Choose a later date or another consultation mode." />}
        </QueryState>
      </Panel>
    </>
  );
}
