"use client";

import { useState } from "react";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { Field, Input } from "@/components/ui/Field";
import { useAdminPatientsQuery } from "../api";

export type PickedPatient = { id: string; name: string; code?: string; phone?: string };

/** Search patient profiles by name, code, phone or email (admin forms that need a patientId). */
export function PatientPicker({ label = "Patient", value, onChange, error }: { label?: string; value: PickedPatient | null; onChange: (p: PickedPatient | null) => void; error?: string }) {
  const [search, setSearch] = useState("");
  const q = useDebouncedValue(search.trim());
  const { data, isFetching } = useAdminPatientsQuery({ page: 1, limit: 8, search: q, status: "active" }, { skip: Boolean(value) || q.length < 2 });

  return (
    <Field label={label} error={error}>
      {(a) =>
        value ? (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm">
            <span className="truncate"><span className="font-medium text-slate-900">{value.name}</span>{value.code && <span className="ml-2 font-mono text-xs text-slate-500">{value.code}</span>}</span>
            <button type="button" onClick={() => onChange(null)} className="text-xs font-medium text-teal-700 hover:underline">Change</button>
          </div>
        ) : (
          <div className="relative">
            <Input {...a} type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name, patient code, phone or email" autoComplete="off" />
            {q.length >= 2 && (
              <ul className="absolute z-20 mt-1 max-h-64 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
                {isFetching && !data ? <li className="px-3 py-2 text-sm text-slate-500">Searching…</li> : data?.items.length ? (
                  data.items.map((p) => (
                    <li key={p.id}>
                      <button type="button" onClick={() => { onChange({ id: p.id, name: p.fullName, code: p.patientCode, phone: p.phone }); setSearch(""); }} className="flex w-full flex-col px-3 py-2 text-left text-sm hover:bg-slate-50">
                        <span className="font-medium text-slate-900">{p.fullName}</span>
                        <span className="text-xs text-slate-500">{[p.patientCode, p.phone, p.age != null ? `${p.age} yrs` : null].filter(Boolean).join(" · ")}</span>
                      </button>
                    </li>
                  ))
                ) : <li className="px-3 py-2 text-sm text-slate-500">No active patients match</li>}
              </ul>
            )}
          </div>
        )
      }
    </Field>
  );
}
