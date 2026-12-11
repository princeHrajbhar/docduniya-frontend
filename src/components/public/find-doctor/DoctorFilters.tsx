"use client";

import { cities } from "../data/site";
import { specialities } from "../data/specialities";
import type { FinderFilters, ModeFilter } from "./types";

const fieldClass =
  "mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20";

const modes: { value: ModeFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "clinic", label: "In-clinic" },
  { value: "video", label: "Video" },
];

type Props = {
  filters: FinderFilters;
  onChange: (patch: Partial<FinderFilters>) => void;
  onReset: () => void;
};

export function DoctorFilters({ filters, onChange, onReset }: Props) {
  return (
    <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-slate-900">Filters</h2>
        <button type="button" onClick={onReset} className="text-sm font-medium text-teal-700 hover:underline">
          Clear all
        </button>
      </div>

      <div>
        <label htmlFor="f-speciality" className="text-sm font-medium text-slate-700">Speciality</label>
        <select id="f-speciality" value={filters.speciality} onChange={(e) => onChange({ speciality: e.target.value })} className={fieldClass}>
          <option value="">All specialities</option>
          {specialities.map((s) => (
            <option key={s.slug} value={s.slug}>{s.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="f-city" className="text-sm font-medium text-slate-700">City</label>
        <select id="f-city" value={filters.city} onChange={(e) => onChange({ city: e.target.value })} className={fieldClass}>
          <option value="">All cities</option>
          {cities.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <fieldset>
        <legend className="text-sm font-medium text-slate-700">Consultation type</legend>
        <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
          {modes.map((m) => (
            <label
              key={m.value}
              className={`cursor-pointer rounded-lg px-2 py-2 text-center text-sm font-medium transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-teal-500 ${
                filters.mode === m.value ? "bg-white text-teal-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <input
                type="radio"
                name="mode"
                value={m.value}
                checked={filters.mode === m.value}
                onChange={() => onChange({ mode: m.value })}
                className="sr-only"
              />
              {m.label}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="flex cursor-pointer items-center gap-3 text-sm text-slate-700">
        <input
          type="checkbox"
          checked={filters.availableToday}
          onChange={(e) => onChange({ availableToday: e.target.checked })}
          className="h-4 w-4 rounded border-slate-300 accent-teal-600"
        />
        Available today
      </label>
    </div>
  );
}
