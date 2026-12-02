"use client";

import type { Params } from "@/shared/api/baseApi";
import { ListScreen } from "@/shared/ui/data";
import { label, SmallLink, StatusBadge } from "@/shared/ui/ui";
import { useListAppointmentsQuery } from "../api";
import { whenLabel } from "../format";
import type { AppointmentSide, AppointmentSummary } from "../types";

const STATUSES = ["held", "confirmed", "checked_in", "in_progress", "completed", "cancelled", "no_show", "expired"];

const COPY: Record<AppointmentSide, { base: string; eyebrow: string; title: string; description: string }> = {
  patient: { base: "/patient/appointments", eyebrow: "Care", title: "My appointments", description: "Your upcoming and past visits." },
  doctor: { base: "/doctor/appointments", eyebrow: "Consultations", title: "My appointments", description: "Visits booked with you." },
  organization: { base: "/doctor/front-desk", eyebrow: "Front desk", title: "Organization appointments", description: "Check patients in at the organizations you created." },
  admin: { base: "/admin/appointments", eyebrow: "Patient management", title: "Appointments", description: "Every booking on the platform." },
};

function listHook(side: AppointmentSide) {
  return function useSideAppointments(params: Params) {
    return useListAppointmentsQuery({ side, params });
  };
}

const LISTS = { patient: listHook("patient"), doctor: listHook("doctor"), organization: listHook("organization"), admin: listHook("admin") };

/** One list for all four sides; the side decides the endpoint and the columns. */
export function AppointmentsScreen({ side }: { side: AppointmentSide }) {
  const copy = COPY[side];
  return (
    <ListScreen<AppointmentSummary>
      eyebrow={copy.eyebrow}
      title={copy.title}
      description={copy.description}
      action={side === "patient" && <SmallLink href="/patient/find" primary>Book a visit</SmallLink>}
      panelTitle="Appointments"
      key={side}
      useList={LISTS[side]}
      search={side === "patient" ? undefined : "Search name or booking number"}
      filters={[
        { name: "when", all: "Any time", options: [["upcoming", "Upcoming"], ["past", "Past"]] },
        { name: "status", all: "Any status", options: STATUSES },
        ...(side === "admin" ? [{ name: "needsAttention", all: "All bookings", options: [["true", "Needs attention"]] as Array<[string, string]> }] : []),
      ]}
      head={["When", side === "patient" ? "Doctor" : "Patient", side === "doctor" ? "Place" : "Doctor / place", "Mode", "Status", ""]}
      empty="No appointments"
      row={(a) => ({
        key: a.id,
        cells: [
          <span key="w"><span className="dd-text block font-bold">{whenLabel(a.scheduledStart, a.timezone)}</span><span className="dd-muted text-xs">{a.appointmentNumber}{a.tokenNumber ? ` · token ${a.tokenNumber}` : ""}</span></span>,
          side === "patient" ? a.doctor.displayName : a.patient.fullName,
          side === "doctor" ? (a.organization?.name ?? "—") : side === "patient" ? (a.organization?.name ?? "—") : `${a.doctor.displayName} · ${a.organization?.name ?? "—"}`,
          label(a.consultationMode),
          <span key="s" className="flex flex-col gap-1"><StatusBadge value={a.status} />{a.availabilityIssue && <StatusBadge value="needs review">Doctor unavailable</StatusBadge>}</span>,
          <SmallLink key="o" href={`${copy.base}/${a.id}`}>Open</SmallLink>,
        ],
      })}
    />
  );
}
