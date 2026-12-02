"use client";

import { useState } from "react";
import { selectSession } from "@/modules/auth/session.slice";
import { pick } from "@/shared/lib/forms";
import { cx } from "@/shared/components/ui/primitives";
import { QueryState } from "@/shared/ui/data";
import { ActionForm, Input } from "@/shared/ui/forms";
import { buttonBase, Empty, inputClass, StatusBadge } from "@/shared/ui/ui";
import { useAppSelector } from "@/store/hooks";
import { useFindDoctorsToInviteQuery, useInviteDoctorMutation } from "./api";

/** Organization side: search verified doctors and invite them. */
export function InviteDoctors({ organizationId }: { organizationId: string }) {
  const [search, setSearch] = useState("");
  const ownId = useAppSelector(selectSession)?.doctorId;
  const query = useFindDoctorsToInviteQuery({ organizationId, search, limit: 20 });
  const [invite] = useInviteDoctorMutation();

  return (
    <>
      <form className="mb-5 flex flex-wrap gap-3" onSubmit={(event) => { event.preventDefault(); setSearch(String(new FormData(event.currentTarget).get("q")).trim()); }}>
        <input name="q" placeholder="Name, specialization or doctor code" aria-label="Search doctors" className={cx(inputClass, "max-w-md flex-1")} />
        <button type="submit" className={cx(buttonBase, "dd-button")}>Search doctors</button>
      </form>
      <QueryState query={query}>
        {(all) => {
          const doctors = all.filter((d) => d.id !== ownId);
          if (!doctors.length) return <Empty title="No doctors to invite" description="Only doctors verified by an admin appear here." />;
          return (
            <ul className="grid gap-4 lg:grid-cols-2">
              {doctors.map((d) => (
                <li key={d.id} className="dd-surface dd-shadow rounded-2xl border p-5">
                  <p className="dd-text font-black">{d.name}</p>
                  <p className="dd-muted mt-1 text-xs">{d.primarySpecialization} · {d.city ?? "City not set"} · {d.doctorCode}</p>
                  {d.membership ? <div className="mt-3"><StatusBadge value={d.membership.status} /></div> : (
                    <details className="mt-3">
                      <summary className="dd-accent cursor-pointer text-xs font-black">Invite</summary>
                      <ActionForm submit="Send invitation" success="Invitation sent." className="mt-3" onSubmit={(form) => invite({ organizationId, doctorId: d.id, ...pick(form, ["designation", "message"]) }).unwrap()}>
                        <Input name="designation" title="Designation" maxLength={200} />
                        <Input name="message" title="Message" maxLength={1000} />
                      </ActionForm>
                    </details>
                  )}
                </li>
              ))}
            </ul>
          );
        }}
      </QueryState>
    </>
  );
}
