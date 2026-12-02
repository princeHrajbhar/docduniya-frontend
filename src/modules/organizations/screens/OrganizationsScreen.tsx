"use client";

import { useGetMyDoctorQuery } from "@/modules/doctors/api";
import { useListDoctorMembershipsQuery, useRequestToJoinMutation } from "@/modules/memberships/api";
import { MembershipList } from "@/modules/memberships/MembershipList";
import { pick } from "@/shared/lib/forms";
import { cx } from "@/shared/components/ui/primitives";
import { QueryState, useUrlParams } from "@/shared/ui/data";
import { ActionForm, Input, TextArea } from "@/shared/ui/forms";
import { buttonBase, Empty, inputClass, label, Notice, PageHeading, Pager, Panel, SmallLink, StatusBadge, Table } from "@/shared/ui/ui";
import { useListMyOrganizationsQuery, useListOpenOrganizationsQuery } from "../api";
import { ORGANIZATION_TYPES } from "../options";

export function OrganizationsScreen() {
  const owned = useListMyOrganizationsQuery();
  const memberships = useListDoctorMembershipsQuery({ limit: 100 });
  return (
    <>
      <PageHeading
        eyebrow="Practice"
        title="Organizations"
        description="Joining works both ways: you can ask to join a verified organization, and organizations can invite you."
        action={<SmallLink href="/doctor/organizations/new" primary>Register organization</SmallLink>}
      />
      <div className="space-y-6">
        <Panel eyebrow="Run by you" title="My organizations">
          <QueryState query={owned}>
            {(list) => list.length ? (
              <Table
                head={["Name", "City", "Doctors", "Verification", "Status", ""]}
                rows={list.map((o) => ({
                  key: o.id,
                  cells: [<span key="n" className="dd-text font-bold">{o.name}</span>, o.city, o.activeDoctors, <StatusBadge key="v" value={o.verificationStatus} />, <StatusBadge key="s" value={o.status} />, <SmallLink key="m" href={`/doctor/organizations/${o.id}`}>Manage</SmallLink>],
                }))}
              />
            ) : <Empty title="You don't run an organization" description="Register your hospital or clinic to invite doctors once it is verified." />}
          </QueryState>
        </Panel>
        <Panel eyebrow="Your memberships" title="Memberships, requests and invitations">
          <QueryState query={memberships}>{({ items }) => <MembershipList memberships={items} side="doctor" empty="No memberships yet" />}</QueryState>
        </Panel>
        <Panel eyebrow="Directory" title="Find an organization to join">
          <Directory />
        </Panel>
      </div>
    </>
  );
}

function Directory() {
  const params = useUrlParams();
  const found = useListOpenOrganizationsQuery({ page: params.page, limit: 10, search: params.search, city: params.city, type: params.type });
  const verified = useGetMyDoctorQuery().data?.verificationStatus === "verified";
  const [requestToJoin] = useRequestToJoinMutation();
  return (
    <>
      <form key={JSON.stringify(params)} className="mb-5 grid gap-3 md:grid-cols-[1fr_200px_220px_auto]">
        <input name="search" defaultValue={params.search} minLength={2} placeholder="Name, specialty or service" aria-label="Search" className={inputClass} />
        <input name="city" defaultValue={params.city} placeholder="City" aria-label="City" className={inputClass} />
        <select name="type" defaultValue={params.type ?? ""} aria-label="Type" className={inputClass}>
          <option value="">All types</option>
          {ORGANIZATION_TYPES.map((t) => <option key={t} value={t}>{label(t)}</option>)}
        </select>
        <button type="submit" className={cx(buttonBase, "dd-button")}>Search</button>
      </form>
      {!verified && <div className="mb-4"><Notice>You can browse now. Sending a join request opens once an admin has verified your profile.</Notice></div>}
      <QueryState query={found}>
        {({ items, total }) => (
          <>
            {items.length ? (
              <ul className="grid gap-4 lg:grid-cols-2">
                {items.map((o) => (
                  <li key={o.id} className="dd-surface dd-shadow space-y-3 rounded-2xl border p-5">
                    <div>
                      <p className="dd-text font-black">{o.name}</p>
                      <p className="dd-muted mt-1 text-xs">{label(o.type)} · {o.address.city}, {o.address.state} · {o.activeDoctors} doctors</p>
                      {o.specialties.length > 0 && <p className="dd-text-secondary mt-1 text-xs">{o.specialties.slice(0, 5).join(", ")}</p>}
                    </div>
                    {!o.isAcceptingJoinRequests ? <StatusBadge value="paused">Not accepting requests</StatusBadge> : verified && (
                      <details>
                        <summary className="dd-accent cursor-pointer text-xs font-black">Request to join</summary>
                        <ActionForm submit="Send join request" success="Join request sent." resetOnSuccess className="mt-3" onSubmit={(form) => requestToJoin({ organizationId: o.id, ...pick(form, ["designation", "message"]) }).unwrap()}>
                          <Input name="designation" title="Role you're looking for" maxLength={200} placeholder="Consultant" />
                          <TextArea name="message" title="Message" maxLength={1000} />
                        </ActionForm>
                      </details>
                    )}
                  </li>
                ))}
              </ul>
            ) : <Empty title="No verified organizations found" description="Try a different search." />}
            <Pager page={Number(params.page)} total={total} limit={10} params={params} />
          </>
        )}
      </QueryState>
    </>
  );
}
