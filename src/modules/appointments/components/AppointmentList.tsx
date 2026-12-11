"use client";

import { formatDate, formatTime, humanize } from "@/core/format";
import { MODE_ICON, type Perspective } from "../constants";
import type { AppointmentSummary } from "../api";
import { AppointmentStatusBadge } from "./AppointmentStatusBadge";

/** Card list that works on phones and desktops (no horizontal scrolling). */
export function AppointmentList({ items, onSelect, perspective, showDate = true }: { items: AppointmentSummary[]; onSelect: (id: string) => void; perspective: Perspective; showDate?: boolean }) {
  // Patients care about the doctor; everyone else about the patient (admins see both).
  const showDoctor = perspective !== "doctor";
  const showPatient = perspective !== "patient";
  return (
    <ul className="divide-y divide-slate-100">
      {items.map((a) => (
        <li key={a.id}>
          <button type="button" onClick={() => onSelect(a.id)} className="flex w-full items-center gap-4 px-5 py-3.5 text-left hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none sm:px-6">
            <span className="w-16 shrink-0 text-center">
              <span className="block text-sm font-semibold text-slate-900">{formatTime(a.scheduledStart)}</span>
              {showDate && <span className="block text-xs text-slate-500">{formatDate(a.scheduledStart, { day: "numeric", month: "short" })}</span>}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-slate-900">
                {showPatient ? (a.patient.fullName ?? "Patient") : (a.doctor.displayName ?? "Doctor")}
                {showPatient && a.patient.ageYears != null && <span className="font-normal text-slate-500"> · {a.patient.ageYears} yrs</span>}
                {showPatient && showDoctor && a.doctor.displayName && <span className="font-normal text-slate-500"> with {a.doctor.displayName}</span>}
                {!showPatient && a.doctor.primarySpecialization && <span className="font-normal text-slate-500"> · {a.doctor.primarySpecialization}</span>}
              </span>
              <span className="block truncate text-xs text-slate-500">
                <span aria-hidden="true">{MODE_ICON[a.consultationMode]} </span>{humanize(a.consultationMode)}
                {a.organization?.name ? ` · ${a.organization.name}` : ""}
                {a.tokenNumber ? ` · Token ${a.tokenNumber}` : ""}
                {a.reasonForVisit ? ` · ${a.reasonForVisit}` : ""}
              </span>
              {a.availabilityIssue && <span className="mt-0.5 block text-xs font-medium text-amber-700">⚠ Doctor no longer available at this time</span>}
            </span>
            <AppointmentStatusBadge status={a.status} />
          </button>
        </li>
      ))}
    </ul>
  );
}
