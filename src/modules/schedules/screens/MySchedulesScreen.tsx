"use client";

import { QueryState } from "@/shared/ui/data";
import { Empty, PageHeading, Panel } from "@/shared/ui/ui";
import { useGetMySchedulesQuery } from "../api";
import { ScheduleCard } from "../ScheduleCard";

export function MySchedulesScreen() {
  return (
    <>
      <PageHeading eyebrow="Consultations" title="My schedules" description="Your bookable hours. The creator of each organization manages them; for your own organization, edit them on its page." />
      <Panel>
        <QueryState query={useGetMySchedulesQuery()}>
          {(list) => list.length ? (
            <ul className="grid gap-4 lg:grid-cols-2">{list.map((s) => <ScheduleCard key={s.id} schedule={s} title={s.organization?.name ?? "Organization"} />)}</ul>
          ) : <Empty title="No schedules yet" description="Join a verified organization, then its creator can add your hours." />}
        </QueryState>
      </Panel>
    </>
  );
}
