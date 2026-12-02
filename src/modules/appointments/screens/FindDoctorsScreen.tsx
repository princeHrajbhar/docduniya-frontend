"use client";

import { BOOKABLE_MODES } from "@/shared/lib/options";
import { cx } from "@/shared/components/ui/primitives";
import { QueryState, useUrlParams } from "@/shared/ui/data";
import { buttonBase, Empty, inputClass, label, PageHeading, Pager, Panel, SmallLink } from "@/shared/ui/ui";
import { useSearchDoctorsQuery } from "../api";
import { whenLabel } from "../format";

export function FindDoctorsScreen() {
  const params = useUrlParams();
  const query = useSearchDoctorsQuery({ page: params.page, limit: 10, specialization: params.specialization, city: params.city, mode: params.mode, date: params.date, availableOnly: params.availableOnly });
  return (
    <>
      <PageHeading eyebrow="Care" title="Find a doctor" description="Admin-verified doctors with open schedules at verified hospitals and clinics." />
      <Panel>
        <form key={JSON.stringify(params)} className="mb-6 grid gap-3 md:grid-cols-3 xl:grid-cols-[1fr_180px_180px_170px_auto_auto]">
          <input name="specialization" defaultValue={params.specialization} placeholder="Speciality, e.g. Cardiology" aria-label="Speciality" className={inputClass} />
          <input name="city" defaultValue={params.city} placeholder="City" aria-label="City" className={inputClass} />
          <select name="mode" defaultValue={params.mode ?? ""} aria-label="Consultation mode" className={inputClass}>
            <option value="">Any mode</option>
            {BOOKABLE_MODES.map((m) => <option key={m} value={m}>{label(m)}</option>)}
          </select>
          <input name="date" type="date" defaultValue={params.date} aria-label="From date" className={inputClass} />
          <label className="dd-text-secondary flex items-center gap-2 text-sm"><input type="checkbox" name="availableOnly" value="true" defaultChecked={params.availableOnly === "true"} className="accent-brand-600" />With free slots</label>
          <button type="submit" className={cx(buttonBase, "dd-button")}>Search</button>
        </form>
        <QueryState query={query}>
          {({ items, total }) => (
            <>
              {items.length ? (
                <ul className="grid gap-4 lg:grid-cols-2">
                  {items.map((d) => (
                    <li key={d.id} className="dd-surface dd-shadow flex flex-wrap items-start justify-between gap-4 rounded-2xl border p-5">
                      <div className="min-w-0">
                        <p className="dd-text font-black">{d.displayName}</p>
                        <p className="dd-muted mt-1 text-xs">{d.primarySpecialization}{d.yearsOfExperience !== null && ` · ${d.yearsOfExperience} yrs`}{d.totalReviews > 0 && ` · ★ ${d.averageRating.toFixed(1)} (${d.totalReviews})`}</p>
                        <p className="dd-text-secondary mt-1 text-xs">{d.organizations.map((o) => `${o.name}, ${o.city}`).join(" · ")}</p>
                        <p className="dd-accent mt-2 text-xs font-bold">{d.nextAvailableSlot ? `Next: ${whenLabel(d.nextAvailableSlot.start, d.nextAvailableSlot.timezone)}` : "No free slot in the next 7 days"}</p>
                      </div>
                      <div className="text-right">
                        {d.consultationFee && <p className="dd-text mb-2 text-sm font-black">₹{d.consultationFee.amount}</p>}
                        <SmallLink href={`/patient/find/${d.id}${params.mode ? `?mode=${params.mode}` : ""}`} primary>See slots</SmallLink>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : <Empty title="No doctors found" description="Try another speciality, city or date." />}
              <Pager page={Number(params.page)} total={total} limit={10} params={params} />
            </>
          )}
        </QueryState>
      </Panel>
    </>
  );
}
