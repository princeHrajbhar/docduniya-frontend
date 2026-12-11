"use client";

import Link from "next/link";
import { useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { Tabs } from "@/components/ui/Tabs";
import { HealthHistory } from "./HealthHistory";
import { RecordList } from "./RecordList";

type Tab = "overview" | "records";
const TABS = [{ value: "overview", label: "Overview" }, { value: "records", label: "All records" }] as const;

/** Patient: their medical history at a glance, and every record. */
export function PatientHealthRecords() {
  const [tab, setTab] = useState<Tab>("overview");
  const add = <ButtonLink href="/patient/health-records/new"><Icon name="plus" className="h-4 w-4" />Add record</ButtonLink>;
  return (
    <>
      <PageHeader title="Health records" description="Diagnoses, prescriptions, test results and documents from your visits, plus anything you add yourself." actions={add} />
      <div className="mb-6"><Tabs label="Health records" items={TABS} value={tab} onChange={setTab} /></div>
      {tab === "overview" ? <HealthHistory perspective="patient" basePath="/patient/health-records" /> : <Card><RecordList perspective="patient" basePath="/patient/health-records" emptyAction={add} /></Card>}
    </>
  );
}

/** Doctor: one patient's history and records (the patient must have booked this doctor). */
export function DoctorPatientRecords({ patientId }: { patientId: string }) {
  const [tab, setTab] = useState<Tab>("overview");
  return (
    <>
      <PageHeader title="Patient history" description="What this patient has shared: past diagnoses, medicines, allergies, tests and visit records." />
      <div className="mb-6"><Tabs label="Patient history" items={TABS} value={tab} onChange={setTab} /></div>
      {tab === "overview" ? <HealthHistory perspective="doctor" patientId={patientId} basePath="/doctor/records" /> : <Card><RecordList perspective="doctor" patientId={patientId} basePath="/doctor/records" /></Card>}
    </>
  );
}

/** Admin: every record across patients. */
export function AdminRecordsPage({ patientId }: { patientId?: string }) {
  return (
    <>
      <PageHeader title="Health records" description="All diagnosis records. Filter by patient, doctor or type; restore or permanently delete." actions={<ButtonLink href={patientId ? `/admin/records/new?patientId=${patientId}` : "/admin/records/new"}><Icon name="plus" className="h-4 w-4" />New record</ButtonLink>} />
      {patientId && <p className="mb-3 text-sm text-slate-600">Showing one patient&apos;s records. <Link href="/admin/records" className="font-medium text-teal-700 hover:underline">Show all</Link></p>}
      <Card><RecordList key={patientId ?? "all"} perspective="admin" patientId={patientId} basePath="/admin/records" /></Card>
    </>
  );
}
