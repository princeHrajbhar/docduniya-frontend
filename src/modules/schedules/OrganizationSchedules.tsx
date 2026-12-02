"use client";

import { todayIn } from "@/modules/appointments/format";
import { selectSession } from "@/modules/auth/session.slice";
import type { Membership } from "@/modules/memberships/types";
import { pick } from "@/shared/lib/forms";
import { BOOKABLE_MODES, DAYS_OF_WEEK } from "@/shared/lib/options";
import { QueryState } from "@/shared/ui/data";
import { ActionButton, ActionForm, Checkbox, Grid, Input, Select } from "@/shared/ui/forms";
import { Empty, label, Panel } from "@/shared/ui/ui";
import { useAppSelector } from "@/store/hooks";
import { useAddTimeOffMutation, useCreateScheduleMutation, useDeleteScheduleMutation, useListSchedulesQuery, useUpdateScheduleMutation } from "./api";
import { ScheduleCard } from "./ScheduleCard";
import { scheduleBody } from "./mappers";

/** Doctors' bookable hours at one organization. Pass `members` to allow adding schedules. */
export function OrganizationSchedules({ organizationId, members }: { organizationId: string; members?: Membership[] }) {
  const schedules = useListSchedulesQuery({ organizationId, limit: 100 });
  const ownDoctorId = useAppSelector(selectSession)?.doctorId;
  const [create] = useCreateScheduleMutation();
  const [update] = useUpdateScheduleMutation();
  const [remove] = useDeleteScheduleMutation();
  const [timeOff] = useAddTimeOffMutation();
  const doctors: Array<[string, string]> = [
    ...(ownDoctorId ? [[ownDoctorId, "Me (organization creator)"] as [string, string]] : []),
    ...(members ?? []).map((m): [string, string] => [m.doctor.id, m.doctor.name ?? m.doctor.id]),
  ];

  return (
    <Panel eyebrow="Availability" title="Doctor schedules">
      <QueryState query={schedules}>
        {(list) => list.length ? (
          <ul className="mb-6 grid gap-4 lg:grid-cols-2">
            {list.map((s) => (
              <ScheduleCard key={s.id} schedule={s} title={s.doctor?.name ?? "Doctor"}>
                <div className="flex flex-wrap gap-2">
                  <ActionButton action={() => update({ id: s.id, body: { status: s.status === "active" ? "paused" : "active" } }).unwrap()}>{s.status === "active" ? "Pause" : "Resume"}</ActionButton>
                  <ActionButton action={() => remove(s.id).unwrap()} confirm="Confirm delete">Delete</ActionButton>
                </div>
                <details>
                  <summary className="dd-accent cursor-pointer text-xs font-black">Add time off</summary>
                  <ActionForm submit="Save time off" success="Time off added." resetOnSuccess className="mt-3" onSubmit={(form) => timeOff({ id: s.id, body: pick(form, ["startDate", "endDate", "reason"]) }).unwrap()}>
                    <Grid>
                      <Input name="startDate" title="From" type="date" required />
                      <Input name="endDate" title="To" type="date" required />
                      <Input name="reason" title="Reason" wide maxLength={500} />
                    </Grid>
                  </ActionForm>
                </details>
              </ScheduleCard>
            ))}
          </ul>
        ) : <div className="mb-6"><Empty title="No schedules yet" description="Patients can book once a verified doctor has hours at a verified organization." /></div>}
      </QueryState>

      {members && (
        <details className="dd-border rounded-2xl border p-4">
          <summary className="dd-text cursor-pointer text-sm font-bold">Add a schedule</summary>
          <ActionForm submit="Create schedule" success="Schedule created." resetOnSuccess className="mt-4 max-w-3xl" onSubmit={(form) => create({ organizationId, ...scheduleBody(form) }).unwrap()}>
            <Grid>
              <Select name="doctorId" title="Doctor" required options={doctors} />
              <Input name="effectiveFrom" title="Starts on" type="date" required defaultValue={todayIn()} />
              <Input name="startTime" title="Opens" type="time" required defaultValue="09:00" />
              <Input name="endTime" title="Closes" type="time" required defaultValue="13:00" />
              <Input name="slotDurationMinutes" title="Minutes per slot" type="number" min={5} max={480} defaultValue={15} />
              <Input name="maxPatientsPerSlot" title="Patients per slot" type="number" min={1} max={100} defaultValue={1} />
            </Grid>
            <fieldset className="flex flex-wrap gap-4"><legend className="dd-muted mb-2 text-[11px] font-bold uppercase">Days</legend>
              {DAYS_OF_WEEK.map((d) => <Checkbox key={d} name="days" value={d} title={label(d)} defaultChecked={d !== "sunday"} />)}
            </fieldset>
            <fieldset className="flex flex-wrap gap-4"><legend className="dd-muted mb-2 text-[11px] font-bold uppercase">Consultation modes</legend>
              {BOOKABLE_MODES.map((m) => <Checkbox key={m} name="consultationModes" value={m} title={label(m)} defaultChecked={m === "in_person"} />)}
            </fieldset>
          </ActionForm>
        </details>
      )}
    </Panel>
  );
}
