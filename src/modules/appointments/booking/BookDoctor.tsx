"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { formatCalendarDate, formatTime, humanize } from "@/core/format";
import { newIdempotencyKey } from "@/core/options";
import { useNotify } from "@/core/notifications/useNotify";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { cn } from "@/components/ui/cn";
import { SlotPicker } from "@/modules/availability/components/SlotPicker";
import { DoctorReviewsPanel } from "@/modules/reviews/components/DoctorReviewsPanel";
import { BOOKING_MODES, BOOKING_RULES } from "../constants";
import { suggestedSlotsOf, useConfirmHoldMutation, useHoldAppointmentMutation, useReleaseHoldMutation, type AppointmentDetail, type SuggestedSlot } from "../api";
import { HoldCountdown } from "../components/HoldCountdown";
import { EMPTY_INTAKE, IntakeForm, intakeError, toIntake } from "./IntakeForm";
import { SuggestedSlots } from "./SuggestedSlots";

type Picked = { start: string; organizationId?: string; label: string };

/**
 * Patient booking for one doctor: pick a time → hold it (10 min) → tell the doctor why → confirm.
 * `?parent=<appointmentId>` books a follow-up; `?mode=` preselects the consultation mode.
 */
export type BookDoctorQuery = { parent?: string; name?: string; specialization?: string; mode?: string };

export function BookDoctor({ doctorId, query }: { doctorId: string; query: BookDoctorQuery }) {
  const notify = useNotify();
  const parent = query.parent;
  const name = query.name || "the doctor";
  const [mode, setMode] = useState<string>(BOOKING_MODES.includes(query.mode as never) ? query.mode! : "in_person");
  const [picked, setPicked] = useState<Picked | null>(null);
  const [hold, setHold] = useState<AppointmentDetail | null>(null);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [expired, setExpired] = useState(false);
  const [intake, setIntake] = useState(EMPTY_INTAKE);
  const [intakeProblem, setIntakeProblem] = useState<string | null>(null);
  const [suggested, setSuggested] = useState<SuggestedSlot[]>([]);
  const [booked, setBooked] = useState<AppointmentDetail | null>(null);
  const [holdNow, holding] = useHoldAppointmentMutation();
  const [confirm, confirming] = useConfirmHoldMutation();
  const [release, releasing] = useReleaseHoldMutation();

  // Let go of an unconfirmed hold if the patient leaves the page.
  const heldId = useRef<string | null>(null);
  useEffect(() => {
    heldId.current = hold && !booked ? hold.id : null;
  }, [hold, booked]);
  useEffect(() => () => {
    if (heldId.current) release(heldId.current);
  }, [release]);

  const placeHold = async (slot: Picked) => {
    setPicked(slot);
    setSuggested([]);
    setExpired(false);
    try {
      const h = await holdNow({ doctorId, start: slot.start, organizationId: slot.organizationId, consultationMode: mode, parentAppointmentId: parent, idempotencyKey: newIdempotencyKey() }).unwrap();
      setHold(h);
      setExpiresAt(h.expiresAt ?? new Date(Date.now() + (h.holdSecondsLeft ?? BOOKING_RULES.HOLD_MINUTES * 60) * 1000).toISOString());
    } catch (err) {
      setPicked(null);
      setSuggested(suggestedSlotsOf(err));
      notify.error(err, "Couldn't hold this time");
    }
  };

  const changeTime = async () => {
    if (hold && !expired) await release(hold.id).unwrap().catch(() => undefined);
    setHold(null);
    setPicked(null);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!hold) return;
    const problem = intakeError(intake, mode);
    setIntakeProblem(problem);
    if (problem) return;
    try {
      const done = await confirm({ id: hold.id, ...toIntake(intake) }).unwrap();
      setBooked(done);
      notify.success("Appointment confirmed");
    } catch (err) {
      notify.error(err, "Couldn't confirm");
    }
  };

  const onExpire = useCallback(() => setExpired(true), []);

  if (booked) {
    return (
      <Card className="mx-auto max-w-xl p-6 text-center sm:p-8">
        <p className="text-4xl" aria-hidden="true">✅</p>
        <h1 className="mt-3 text-xl font-semibold text-slate-900">You&apos;re booked</h1>
        <p className="mt-1 text-slate-600">{booked.doctorSnapshot.displayName} · {formatCalendarDate(booked.localDate, { weekday: "long", day: "numeric", month: "long" })} at {formatTime(booked.scheduledStart)}</p>
        <p className="mt-1 text-sm text-slate-500">{humanize(booked.consultationMode)} · #{booked.appointmentNumber}{booked.tokenNumber ? ` · token ${booked.tokenNumber}` : ""}</p>
        {booked.locationSnapshot?.name && <p className="mt-1 text-sm text-slate-500">{booked.locationSnapshot.name}{booked.locationSnapshot.address?.city ? `, ${booked.locationSnapshot.address.city}` : ""}</p>}
        <div className="mt-6 flex justify-center gap-2">
          <ButtonLink href="/patient/appointments">My appointments</ButtonLink>
          <ButtonLink href="/patient/book" variant="secondary">Book another</ButtonLink>
        </div>
      </Card>
    );
  }

  return (
    <>
      <Link href="/patient/book" className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-slate-900">← Find a doctor</Link>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">{parent ? "Book a follow-up with" : "Book"} {name}</h1>
        {query.specialization && <p className="text-slate-600">{query.specialization}</p>}
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          {!hold ? (
            <Card>
              <CardHeader title="1. Pick a time" description="Times are shown in your local time zone." />
              <CardBody className="space-y-4">
                <div role="radiogroup" aria-label="Consultation mode" className="flex flex-wrap gap-2">
                  {BOOKING_MODES.map((m) => (
                    <button key={m} type="button" role="radio" aria-checked={mode === m} onClick={() => { setMode(m); setPicked(null); }} className={cn("rounded-full border px-3.5 py-1.5 text-sm font-medium transition", mode === m ? "border-teal-600 bg-teal-50 text-teal-800" : "border-slate-200 text-slate-600 hover:border-slate-300")}>
                      {humanize(m)}
                    </button>
                  ))}
                </div>
                <SuggestedSlots slots={suggested} busy={holding.isLoading} onPick={(s) => placeHold({ start: s.start, organizationId: s.organizationId, label: `${formatCalendarDate(s.date, { weekday: "short", day: "numeric", month: "short" })}, ${formatTime(s.start)}` })} />
                <SlotPicker
                  doctorId={doctorId}
                  mode={mode}
                  selected={picked?.start ?? null}
                  onSelect={(slot, orgName) => placeHold({ start: slot.start, organizationId: slot.organizationId, label: `${formatTime(slot.start)}${orgName ? ` · ${orgName}` : ""}` })}
                />
                {holding.isLoading && <p className="text-sm text-slate-500" role="status">Holding this time for you…</p>}
              </CardBody>
            </Card>
          ) : (
            <Card>
              <CardHeader
                title="2. Tell the doctor why you're coming"
                description={`${formatCalendarDate(hold.localDate, { weekday: "long", day: "numeric", month: "long" })} at ${formatTime(hold.scheduledStart)} · ${humanize(hold.consultationMode)}${hold.locationSnapshot?.name ? ` · ${hold.locationSnapshot.name}` : ""}`}
                actions={<Button size="sm" variant="ghost" onClick={changeTime} disabled={releasing.isLoading || confirming.isLoading}>Change time</Button>}
              />
              <CardBody>
                <form onSubmit={submit} className="space-y-5">
                  {expiresAt && <HoldCountdown expiresAt={expiresAt} onExpire={onExpire} />}
                  <IntakeForm value={intake} onChange={setIntake} mode={hold.consultationMode} error={intakeProblem} />
                  <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                    {expired ? <Button onClick={changeTime}>Pick another time</Button> : <Button type="submit" loading={confirming.isLoading}>Confirm appointment</Button>}
                  </div>
                </form>
              </CardBody>
            </Card>
          )}
        </div>
        <aside><DoctorReviewsPanel doctorId={doctorId} /></aside>
      </div>
    </>
  );
}
