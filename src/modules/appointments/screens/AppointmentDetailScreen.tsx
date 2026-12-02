"use client";

import { useParams } from "next/navigation";
import { ReviewForm } from "@/modules/reviews/ReviewForm";
import { pick } from "@/shared/lib/forms";
import { QueryState } from "@/shared/ui/data";
import { ActionButton, ActionForm, Input, Select, TextArea } from "@/shared/ui/forms";
import { Details, ExternalFile, label, Notice, PageHeading, Panel, SmallLink, StatusBadge } from "@/shared/ui/ui";
import { useCancelAppointmentMutation, useGetAppointmentQuery, useGetSlotsQuery, useMoveAppointmentMutation, useRescheduleAppointmentMutation, useSaveNotesMutation } from "../api";
import { whenLabel } from "../format";
import type { Appointment, AppointmentSide } from "../types";

const BACK: Record<AppointmentSide, string> = { patient: "/patient/appointments", doctor: "/doctor/appointments", organization: "/doctor/front-desk", admin: "/admin/appointments" };
const STEP_LABEL: Record<string, string> = { "check-in": "Check in", start: "Start consultation", complete: "Complete", "no-show": "Mark no-show" };
const NOTE_FIELDS: Record<AppointmentSide, Array<[keyof Appointment & string, string]>> = {
  patient: [],
  doctor: [["patientInstructions", "Instructions for the patient"], ["doctorNotes", "Private doctor notes"]],
  organization: [["patientInstructions", "Instructions for the patient"], ["internalNotes", "Front-desk notes"]],
  admin: [["patientInstructions", "Instructions for the patient"], ["doctorNotes", "Doctor notes"], ["internalNotes", "Internal notes"]],
};

export function AppointmentDetailScreen({ side }: { side: AppointmentSide }) {
  const { id } = useParams<{ id: string }>();
  return <QueryState query={useGetAppointmentQuery({ side, id })}>{(a) => <Detail appointment={a} side={side} id={id} />}</QueryState>;
}

function Detail({ appointment: a, side, id }: { appointment: Appointment; side: AppointmentSide; id: string }) {
  const [move] = useMoveAppointmentMutation();
  const [cancel] = useCancelAppointmentMutation();
  const [saveNotes] = useSaveNotesMutation();
  const recordable = side === "doctor" && ["checked_in", "in_progress", "completed"].includes(a.status);
  const caredFor = side === "doctor" && ["confirmed", "checked_in", "in_progress", "completed"].includes(a.status);
  const notes = NOTE_FIELDS[side];

  return (
    <div className="space-y-6">
      <PageHeading eyebrow={a.appointmentNumber} title={whenLabel(a.scheduledStart, a.timezone)} description={`${a.doctorSnapshot.displayName} · ${a.doctorSnapshot.primarySpecialization}`} action={<SmallLink href={BACK[side]}>Back</SmallLink>} />
      {a.availabilityIssue && <Notice>The doctor is no longer available at this time: {a.availabilityIssue.reason}. Please reschedule or cancel.</Notice>}

      <Panel title="Visit" action={<StatusBadge value={a.status} />}>
        <Details items={[
          ["Patient", `${a.patientSnapshot.fullName}${a.patientSnapshot.ageYears !== undefined ? ` · ${a.patientSnapshot.ageYears} yrs` : ""}`],
          ["Phone", a.patientSnapshot.phone],
          ["Mode", label(a.consultationMode)],
          ["Type", label(a.appointmentType)],
          ["Place", a.locationSnapshot && [a.locationSnapshot.name, a.locationSnapshot.address?.line1, a.locationSnapshot.address?.city].filter(Boolean).join(", ")],
          ["Token", a.tokenNumber],
          ["Reason", a.reasonForVisit],
          ["Instructions", a.patientInstructions],
          ["Cancellation", a.cancellation && `${label(a.cancellation.category)}${a.cancellation.reason ? `: ${a.cancellation.reason}` : ""}`],
        ]} />
        {a.teleconsultation?.joinUrl && <p className="mt-4"><ExternalFile url={a.teleconsultation.joinUrl}>Join online consultation</ExternalFile></p>}
        <div className="mt-5 flex flex-wrap items-start gap-3">
          {a.actions.statusActions.map((step) => (
            <ActionButton key={step} tone={step === "no-show" ? "secondary" : "primary"} confirm={step === "no-show" ? "Confirm no-show" : undefined} action={() => move({ side, id, step }).unwrap()}>{STEP_LABEL[step] ?? label(step)}</ActionButton>
          ))}
          {recordable && <SmallLink href={`/doctor/appointments/${id}/record`} primary>Write visit record</SmallLink>}
          {caredFor && <SmallLink href={`/doctor/patients/${a.patientId}`}>Patient history</SmallLink>}
        </div>
      </Panel>

      {a.actions.canReschedule && <Reschedule appointment={a} side={side} id={id} />}

      {notes.length > 0 && (
        <Panel title="Notes">
          <ActionForm submit="Save notes" success="Notes saved." className="max-w-3xl" onSubmit={(form) => saveNotes({ side, id, body: pick(form, notes.map(([key]) => key), true) }).unwrap()}>
            {notes.map(([key, title]) => <TextArea key={key} name={key} title={title} defaultValue={a[key] as string | undefined} maxLength={2000} />)}
          </ActionForm>
        </Panel>
      )}

      {side === "patient" && a.status === "completed" && (
        <Panel title="Rate your doctor">
          <ReviewForm doctorId={a.doctorId} consultationMode={a.consultationMode} visitDate={a.scheduledStart} />
        </Panel>
      )}

      {a.actions.canCancel && (
        <Panel title="Cancel appointment">
          <ActionForm submit="Cancel this appointment" tone="danger" className="max-w-xl" onSubmit={(form) => cancel({ side, id, reason: String(form.get("reason") ?? "").trim() || undefined }).unwrap()}>
            <Input name="reason" title="Reason" maxLength={1000} />
          </ActionForm>
        </Panel>
      )}
    </div>
  );
}

function Reschedule({ appointment: a, side, id }: { appointment: Appointment; side: AppointmentSide; id: string }) {
  const slots = useGetSlotsQuery({ doctorId: a.doctorId, params: { mode: a.consultationMode, organizationId: a.organizationId } });
  const [reschedule] = useRescheduleAppointmentMutation();
  const options = (slots.data?.days ?? []).flatMap((day) => day.slots.map((s): [string, string] => [s.start, whenLabel(s.start, s.timezone)]));
  return (
    <Panel title="Reschedule">
      {options.length ? (
        <ActionForm submit="Move appointment" success="Appointment rescheduled." tone="secondary" className="max-w-xl" onSubmit={(form) => reschedule({ side, id, start: String(form.get("start")) }).unwrap()}>
          <Select name="start" title="New time (next 7 days)" required options={options} />
        </ActionForm>
      ) : <p className="dd-muted text-sm">{slots.isLoading ? "Looking for free slots…" : "No free slots in the next 7 days."}</p>}
    </Panel>
  );
}
