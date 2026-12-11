"use client";

import { useState } from "react";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { Field, Input } from "@/components/ui/Field";
import { cn } from "@/components/ui/cn";
import { useUsersQuery } from "../api";

type Props = {
  label: string;
  /** Only accounts with this role (e.g. "doctor" owners, "patient" profiles). */
  role: string;
  value: { id: string; email: string } | null;
  onChange: (user: { id: string; email: string } | null) => void;
  error?: string;
  hint?: string;
};

/** Search accounts by email and pick one (admin forms that need a userId). */
export function UserPicker({ label, role, value, onChange, error, hint }: Props) {
  const [search, setSearch] = useState("");
  const debounced = useDebouncedValue(search.trim());
  const { data, isFetching } = useUsersQuery({ page: 1, limit: 8, role, search: debounced }, { skip: Boolean(value) || debounced.length < 2 });

  if (value) {
    return (
      <Field label={label} error={error} hint={hint}>
        {() => (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm">
            <span className="truncate font-medium text-slate-900">{value.email}</span>
            <button type="button" onClick={() => onChange(null)} className="shrink-0 text-xs font-medium text-teal-700 hover:underline">Change</button>
          </div>
        )}
      </Field>
    );
  }

  return (
    <Field label={label} error={error} hint={hint ?? `Type at least 2 letters of a ${role} account's email.`}>
      {(p) => (
        <div className="relative">
          <Input {...p} type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by email" autoComplete="off" />
          {debounced.length >= 2 && (
            <ul className={cn("absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg", isFetching && "opacity-70")}>
              {(data?.items ?? []).length === 0 ? (
                <li className="px-3 py-2 text-sm text-slate-500">{isFetching ? "Searching…" : "No matching accounts"}</li>
              ) : (
                data!.items.map((u) => (
                  <li key={u.id}>
                    <button type="button" onClick={() => onChange({ id: u.id, email: u.email })} className="block w-full px-3 py-2 text-left text-sm hover:bg-slate-50">
                      {u.email}{!u.isVerified && <span className="text-xs text-amber-700"> · unverified</span>}
                    </button>
                  </li>
                ))
              )}
            </ul>
          )}
        </div>
      )}
    </Field>
  );
}
