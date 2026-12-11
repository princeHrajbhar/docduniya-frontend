"use client";

import { useMemo, useState } from "react";
import { doctors, type Doctor } from "../data/doctors";
import { specialityName } from "../data/specialities";
import { buttonClass } from "../ui/button";
import { Container } from "../ui/Container";
import { DoctorCard } from "../ui/DoctorCard";
import { DoctorFilters } from "./DoctorFilters";
import { defaultFilters, type FinderFilters, type SortOption } from "./types";

const sortOptions: { value: SortOption; label: string }[] = [
  { value: "relevance", label: "Relevance" },
  { value: "rating", label: "Highest rated" },
  { value: "experience", label: "Most experienced" },
  { value: "fee-low", label: "Fee: low to high" },
  { value: "fee-high", label: "Fee: high to low" },
];

function matches(doctor: Doctor, f: FinderFilters) {
  const q = f.query.trim().toLowerCase();
  if (q) {
    const haystack = [doctor.name, specialityName(doctor.speciality), doctor.clinic, doctor.city, doctor.qualifications]
      .join(" ")
      .toLowerCase();
    if (!haystack.includes(q)) return false;
  }
  if (f.speciality && doctor.speciality !== f.speciality) return false;
  if (f.city && doctor.city !== f.city) return false;
  if (f.mode !== "all" && !doctor.modes.includes(f.mode)) return false;
  if (f.availableToday && !doctor.availableToday) return false;
  return true;
}

function sortDoctors(list: Doctor[], sort: SortOption) {
  const sorted = [...list];
  if (sort === "rating") sorted.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
  if (sort === "experience") sorted.sort((a, b) => b.experience - a.experience);
  if (sort === "fee-low") sorted.sort((a, b) => a.fee - b.fee);
  if (sort === "fee-high") sorted.sort((a, b) => b.fee - a.fee);
  return sorted;
}

/** 3. Search, filter and sort the (dummy) doctor directory. */
export function DoctorFinder({ initial }: { initial: Partial<FinderFilters> }) {
  const [filters, setFilters] = useState<FinderFilters>({ ...defaultFilters, ...initial });
  const [showFilters, setShowFilters] = useState(false);

  const results = useMemo(() => sortDoctors(doctors.filter((d) => matches(d, filters)), filters.sort), [filters]);
  const update = (patch: Partial<FinderFilters>) => setFilters((f) => ({ ...f, ...patch }));
  const reset = () => setFilters(defaultFilters);

  const activeCount = [filters.speciality, filters.city, filters.mode !== "all", filters.availableToday].filter(Boolean).length;

  return (
    <section id="results" aria-label="Doctor search" className="scroll-mt-16 bg-slate-50 py-10 sm:py-14">
      <Container>
        <div className="flex flex-col gap-3 sm:flex-row">
          <label htmlFor="finder-q" className="sr-only">Search doctors</label>
          <input
            id="finder-q"
            type="search"
            value={filters.query}
            onChange={(e) => update({ query: e.target.value })}
            placeholder="Search by doctor, speciality, clinic or city…"
            className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
          />
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setShowFilters((s) => !s)}
              aria-expanded={showFilters}
              aria-controls="doctor-filters"
              className={buttonClass("secondary", "flex-1 lg:hidden")}
            >
              Filters{activeCount > 0 && ` (${activeCount})`}
            </button>
            <label htmlFor="finder-sort" className="sr-only">Sort by</label>
            <select
              id="finder-sort"
              value={filters.sort}
              onChange={(e) => update({ sort: e.target.value as SortOption })}
              className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-teal-500 sm:flex-none"
            >
              {sortOptions.map((o) => (
                <option key={o.value} value={o.value}>Sort: {o.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr]">
          <aside id="doctor-filters" className={`${showFilters ? "block" : "hidden"} lg:block`}>
            <div className="lg:sticky lg:top-24">
              <DoctorFilters filters={filters} onChange={update} onReset={reset} />
            </div>
          </aside>

          <div>
            <p className="text-sm text-slate-600" aria-live="polite">
              Showing <span className="font-semibold text-slate-900">{results.length}</span>{" "}
              {results.length === 1 ? "doctor" : "doctors"}
              {filters.speciality && <> in <span className="font-semibold text-slate-900">{specialityName(filters.speciality)}</span></>}
              {filters.city && <> in <span className="font-semibold text-slate-900">{filters.city}</span></>}
            </p>

            {results.length > 0 ? (
              <div className="mt-4 grid gap-5 sm:grid-cols-2">
                {results.map((d) => (
                  <DoctorCard key={d.id} doctor={d} />
                ))}
              </div>
            ) : (
              <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
                <span aria-hidden="true" className="text-4xl">🔍</span>
                <h3 className="mt-3 text-lg font-semibold text-slate-900">No doctors match your filters</h3>
                <p className="mt-1 text-slate-600">Try a different speciality or city, or clear the filters.</p>
                <button type="button" onClick={reset} className={buttonClass("primary", "mt-6")}>
                  Clear filters
                </button>
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
