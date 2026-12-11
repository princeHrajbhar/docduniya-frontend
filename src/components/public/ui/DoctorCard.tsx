import Link from "next/link";
import type { Doctor } from "../data/doctors";
import { specialityName } from "../data/specialities";
import { Avatar } from "./Avatar";
import { buttonClass } from "./button";

const modeLabels = { clinic: "🏥 In-clinic", video: "🎥 Video" } as const;

export function DoctorCard({ doctor }: { doctor: Doctor }) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="flex items-start gap-4">
        <Avatar name={doctor.name} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-lg font-semibold text-slate-900">{doctor.name}</h3>
          <p className="text-sm font-medium text-teal-700">{specialityName(doctor.speciality)}</p>
          <p className="mt-0.5 truncate text-xs text-slate-500">{doctor.qualifications}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600">
        <span className="font-semibold text-slate-900">
          <span className="text-amber-400" aria-hidden="true">★</span> {doctor.rating}
        </span>
        <span>({doctor.reviews.toLocaleString("en-IN")} reviews)</span>
        <span aria-hidden="true">·</span>
        <span>{doctor.experience} yrs exp.</span>
      </div>

      <p className="mt-2 text-sm text-slate-600">
        <span aria-hidden="true">📍 </span>
        {doctor.clinic}, {doctor.city}
      </p>
      <p className="mt-1 text-sm text-slate-600">
        <span aria-hidden="true">🗣️ </span>
        {doctor.languages.join(", ")}
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        {doctor.modes.map((m) => (
          <span key={m} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
            {modeLabels[m]}
          </span>
        ))}
        {doctor.availableToday && (
          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">Available today</span>
        )}
      </div>

      <div aria-hidden="true" className="min-h-4 flex-1" />
      <div className="flex flex-wrap items-end justify-between gap-3 border-t border-slate-100 pt-4">
        <div>
          <p className="text-xs text-slate-500">Consultation fee</p>
          <p className="text-lg font-bold text-slate-900">₹{doctor.fee.toLocaleString("en-IN")}</p>
          <p className="text-xs text-slate-500">Next: {doctor.nextSlot}</p>
        </div>
        <Link href="/contact" className={buttonClass("primary", "px-4 py-2.5 text-sm")}>
          Book now
        </Link>
      </div>
    </article>
  );
}
