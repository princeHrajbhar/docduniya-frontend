"use client";

import { useParams } from "next/navigation";
import { QueryState } from "@/shared/ui/data";
import { Empty, formatDate, label, Metric, PageHeading, Panel, SmallLink, StatusBadge } from "@/shared/ui/ui";
import { useGetHistoryQuery } from "../api";
import type { History, RecordSide } from "../types";

const RECORD_BASE: Record<RecordSide, string> = { patient: "/patient/history", doctor: "/doctor/records", admin: "/admin/records" };

/** A patient's medical history: their own, or (doctor / admin) the one in the URL. */
export function HistoryScreen({ side }: { side: RecordSide }) {
  const patientId = useParams<{ id?: string; patientId?: string }>();
  const query = useGetHistoryQuery({ side, patientId: patientId.patientId ?? patientId.id });
  return (
    <>
      <PageHeading
        eyebrow="Medical records"
        title={side === "patient" ? "My medical history" : "Patient history"}
        description="Conditions, medicines, tests and visits collected from every record."
        action={side === "patient" && <SmallLink href="/patient/history/add" primary>Add a record</SmallLink>}
      />
      <QueryState query={query}>{(history) => <Summary history={history} base={RECORD_BASE[side]} />}</QueryState>
    </>
  );
}

function Items({ items }: { items: Array<{ key: string; title: string; detail?: string | null; status?: string | null }> }) {
  if (!items.length) return <p className="dd-muted text-sm">Nothing recorded.</p>;
  return (
    <ul className="space-y-2">
      {items.map((i) => (
        <li key={i.key} className="dd-surface-muted flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3">
          <span className="dd-text text-sm font-bold">{i.title} {i.detail && <span className="dd-muted font-normal">· {i.detail}</span>}</span>
          {i.status && <StatusBadge value={i.status} />}
        </li>
      ))}
    </ul>
  );
}

function Summary({ history: h, base }: { history: History; base: string }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Metric label="Records" value={h.totals.records} />
        <Metric label="Visits" value={h.totals.visits} />
        <Metric label="Documents" value={h.totals.documents} />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Active conditions"><Items items={h.activeConditions.map((c) => ({ key: c.name, title: c.name, status: c.status }))} /></Panel>
        <Panel title="Current medicines"><Items items={h.currentMedications.map((m) => ({ key: m.name, title: m.name, detail: [m.dose, m.frequency].filter(Boolean).join(" · ") }))} /></Panel>
        <Panel title="Allergies"><Items items={h.allergies.map((a) => ({ key: a.allergen, title: a.allergen, status: a.severity }))} /></Panel>
        <Panel title="Surgeries and tests">
          <Items items={[
            ...h.surgeries.map((s, i) => ({ key: `s${i}`, title: s.name, detail: formatDate(s.performedAt) })),
            ...h.labTests.map((t, i) => ({ key: `t${i}`, title: t.testName, detail: formatDate(t.recorded.visitDate), status: t.status })),
          ]} />
        </Panel>
      </div>
      <Panel title="Visits and records">
        {h.visits.length ? (
          <ul className="space-y-2">
            {h.visits.map((v) => (
              <li key={v.recordId} className="dd-surface-muted flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3">
                <div>
                  <p className="dd-text text-sm font-bold">{formatDate(v.visitDate)} · {v.diagnoses.map(label).join(", ") || v.chiefComplaint || v.recordNumber}</p>
                  <p className="dd-muted text-xs">{v.doctor ?? "Self reported"} · {v.recordNumber}</p>
                </div>
                <SmallLink href={`${base}/${v.recordId}`}>Open</SmallLink>
              </li>
            ))}
          </ul>
        ) : <Empty title="No records yet" />}
      </Panel>
    </div>
  );
}
