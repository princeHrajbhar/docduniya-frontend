"use client";

import Link from "next/link";
import { useState } from "react";
import { formatCalendarDate, humanize } from "@/core/format";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Info, InfoGrid } from "@/components/ui/InfoGrid";
import { Skeleton } from "@/components/ui/Spinner";
import { ErrorState } from "@/components/ui/States";
import { JoinRequestModal } from "@/modules/memberships/components/JoinRequestModal";
import { useOrganizationPublicQuery } from "../api";

/** Read-only page of another organization, with "Ask to join". */
export function OrganizationPublicView({ id, backHref, manageHref }: { id: string; backHref: string; manageHref: string }) {
  const { data: o, isLoading, isError, error, refetch } = useOrganizationPublicQuery(id);
  const [joining, setJoining] = useState(false);

  if (isLoading) return <Skeleton className="h-96" />;
  if (isError || !o) return <Card><ErrorState error={error} onRetry={refetch} /></Card>;

  return (
    <>
      <Link href={backHref} className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-slate-900">← Browse organizations</Link>
      <Card className="mb-6 overflow-hidden">
        {o.coverPhotoUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- signed storage URL
          <img src={o.coverPhotoUrl} alt="" className="h-40 w-full object-cover sm:h-56" />
        )}
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-center gap-4">
            <Avatar name={o.name} src={o.logoUrl} size="lg" />
            <div>
              <h1 className="text-xl font-semibold text-slate-900">{o.name}</h1>
              <p className="text-sm text-slate-500">{humanize(o.type)} · {o.address.city}, {o.address.state} · {o.activeDoctors} doctors</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {o.isVerified && <Badge tone="green">Verified</Badge>}
                {o.hasEmergencyServices && <Badge tone="red">Emergency</Badge>}
                {o.isOpen24x7 && <Badge tone="blue">24×7</Badge>}
              </div>
            </div>
          </div>
          {o.isOwnOrganization ? (
            <ButtonLink href={`${manageHref}/${o.id}`}>Manage</ButtonLink>
          ) : o.isAcceptingJoinRequests ? (
            <Button onClick={() => setJoining(true)}>Ask to join</Button>
          ) : (
            <Badge>Not accepting doctors right now</Badge>
          )}
        </div>
      </Card>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          {o.description && <Card><CardHeader title="About" /><CardBody><p className="text-sm whitespace-pre-line text-slate-700">{o.description}</p></CardBody></Card>}
          <Card>
            <CardHeader title="What they offer" />
            <CardBody>
              <InfoGrid>
                <Info label="Specialties" wide>{o.specialties.join(", ")}</Info>
                <Info label="Services" wide>{o.services.join(", ")}</Info>
                <Info label="Facilities" wide>{o.facilities.join(", ")}</Info>
                <Info label="Languages">{o.languagesSpoken.join(", ")}</Info>
                <Info label="Beds">{o.bedCount}</Info>
                <Info label="ICU beds">{o.icuBedCount}</Info>
              </InfoGrid>
            </CardBody>
          </Card>
          {o.departments.length > 0 && (
            <Card>
              <CardHeader title="Departments" />
              <ul className="divide-y divide-slate-100">
                {o.departments.map((d) => <li key={d.name} className="px-5 py-3 text-sm sm:px-6"><span className="font-medium text-slate-900">{d.name}</span>{d.floor ? <span className="text-slate-500"> · Floor {d.floor}</span> : null}{d.description ? <p className="text-slate-600">{d.description}</p> : null}</li>)}
              </ul>
            </Card>
          )}
          {o.photoUrls.filter(Boolean).length > 0 && (
            <Card>
              <CardHeader title="Photos" />
              <CardBody>
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {/* eslint-disable-next-line @next/next/no-img-element -- signed storage URLs */}
                  {o.photoUrls.filter(Boolean).map((url, i) => <li key={i}><img src={url!} alt={`Photo ${i + 1}`} className="aspect-square w-full rounded-xl object-cover" /></li>)}
                </ul>
              </CardBody>
            </Card>
          )}
        </div>
        <div className="space-y-6">
          <Card>
            <CardHeader title="Contact" />
            <CardBody>
              <InfoGrid className="lg:grid-cols-1 sm:grid-cols-1">
                <Info label="Address">{[o.address.line1, o.address.line2, o.address.city, o.address.state, o.address.postalCode].filter(Boolean).join(", ")}</Info>
                <Info label="Phone">{o.phone}</Info>
                <Info label="Emergency">{o.emergencyPhone}</Info>
                <Info label="Email">{o.email}</Info>
                <Info label="Website">{o.website ? <a href={o.website} target="_blank" rel="noopener noreferrer" className="text-teal-700 hover:underline">{o.website}</a> : null}</Info>
                <Info label="Directions">{o.directions}</Info>
              </InfoGrid>
            </CardBody>
          </Card>
          {o.operatingHours.length > 0 && (
            <Card>
              <CardHeader title="Opening hours" />
              <CardBody>
                <ul className="space-y-1 text-sm">{o.operatingHours.map((h, i) => <li key={i} className="flex justify-between"><span className="text-slate-600">{humanize(h.dayOfWeek)}</span><span className="text-slate-900">{h.openTime} – {h.closeTime}</span></li>)}</ul>
              </CardBody>
            </Card>
          )}
          {o.accreditations.length > 0 && (
            <Card>
              <CardHeader title="Accreditations" />
              <CardBody><ul className="space-y-1 text-sm">{o.accreditations.map((a, i) => <li key={i}>{a.body}{a.name ? ` · ${a.name}` : ""}{a.validUntil ? <span className="text-slate-500"> · until {formatCalendarDate(a.validUntil)}</span> : null}</li>)}</ul></CardBody>
            </Card>
          )}
        </div>
      </div>
      <JoinRequestModal organization={o} open={joining} onClose={() => setJoining(false)} />
    </>
  );
}
