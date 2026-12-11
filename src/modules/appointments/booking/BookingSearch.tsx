"use client";

import { useState } from "react";
import { localToday } from "@/core/format";
import { options } from "@/core/options";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { Card } from "@/components/ui/Card";
import { Checkbox, Input, Select } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Spinner";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { BOOKING_MODES } from "../constants";
import { useSearchDoctorsQuery, type DoctorSearchResult } from "../api";
import { DoctorSearchCard } from "./DoctorSearchCard";
import { QuickBookModal } from "./QuickBookModal";

/** Patient: find a doctor with free time and book. */
export function BookingSearch() {
  const [specialization, setSpecialization] = useState("");
  const [city, setCity] = useState("");
  const [mode, setMode] = useState("");
  const [date, setDate] = useState("");
  const [availableOnly, setAvailableOnly] = useState(true);
  const [page, setPage] = useState(1);
  const [quick, setQuick] = useState<DoctorSearchResult | null>(null);
  const spec = useDebouncedValue(specialization.trim());
  const town = useDebouncedValue(city.trim());
  const { data, isLoading, isFetching, isError, error, refetch } = useSearchDoctorsQuery({ page, limit: 10, specialization: spec, city: town, mode, date, availableOnly: availableOnly ? "true" : "false" });
  const reset = () => setPage(1);

  return (
    <>
      <PageHeader title="Book an appointment" description="Search verified doctors, see their next free time and book in a minute." />
      <Card className="mb-6 grid gap-3 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-5">
        <Input type="search" className="lg:col-span-2" value={specialization} onChange={(e) => { setSpecialization(e.target.value); reset(); }} placeholder="Specialisation, e.g. Dermatology" aria-label="Specialisation" />
        <Input value={city} onChange={(e) => { setCity(e.target.value); reset(); }} placeholder="City" aria-label="City" />
        <Select value={mode} onChange={(e) => { setMode(e.target.value); reset(); }} aria-label="Consultation mode" placeholder="Any consultation" options={options(BOOKING_MODES)} />
        <Input type="date" min={localToday()} value={date} onChange={(e) => { setDate(e.target.value); reset(); }} aria-label="From date" />
        <Checkbox className="sm:col-span-2 lg:col-span-5" label="Only doctors with free slots" checked={availableOnly} onChange={(e) => { setAvailableOnly(e.target.checked); reset(); }} />
      </Card>
      {isLoading ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-32" />)}</div>
      ) : isError || !data ? (
        <Card><ErrorState error={error} onRetry={refetch} /></Card>
      ) : data.items.length === 0 ? (
        <Card><EmptyState icon="🔎" title="No doctors found" description={availableOnly ? "Try another date or include doctors without free slots." : "Try a broader search."} /></Card>
      ) : (
        <div className={isFetching ? "space-y-3 opacity-60" : "space-y-3"}>
          {data.items.map((d) => <DoctorSearchCard key={d.id} doctor={d} mode={mode} onQuickBook={() => setQuick(d)} />)}
          {data.pagination.totalPages > 1 && <Card><Pagination pagination={data.pagination} onPageChange={setPage} disabled={isFetching} /></Card>}
        </div>
      )}
      <QuickBookModal doctor={quick} onClose={() => setQuick(null)} />
    </>
  );
}
