"use client";

import { useState } from "react";
import { changedFields } from "@/core/forms";
import { compact, nest, toFormValues, toPayload, validate, type FieldDef, type FormValues } from "@/core/fieldDefs";
import { localToday } from "@/core/format";
import { useApiAction } from "@/core/notifications/useApiAction";
import { useNotify } from "@/core/notifications/useNotify";
import { FieldGrid } from "@/components/forms/FieldGrid";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Field, Textarea } from "@/components/ui/Field";
import { LIMITS, type DiagnosisPerspective } from "../constants";
import {
  EXAMINATION_FIELDS, HOSPITALIZATION_FIELDS, LIST_SECTIONS, ORIGIN_FIELDS, PLAN_FIELDS, PRIVATE_FIELDS, RESULT_FIELDS, SUMMARY_FIELDS, VITAL_FIELDS,
  type ListSectionKey,
} from "../fields";
import { useCreateDiagnosisRecordMutation, useUpdateDiagnosisRecordMutation, type DiagnosisRecord } from "../api";
import { newRowKey, RowsEditor, type Row } from "./RowsEditor";

type Lists = Record<ListSectionKey, Row[]>;
type State = { singles: FormValues; lists: Lists };
type Item = Record<string, unknown> & { _id?: string };

const LIST_KEYS = Object.keys(LIST_SECTIONS) as ListSectionKey[];
const DATA_LISTS = LIST_KEYS.filter((k) => k !== "examinationSystems");

type Props = {
  perspective: DiagnosisPerspective;
  /** Edit this record; omit to create. */
  record?: DiagnosisRecord;
  /** Doctors write a record for an appointment; admins for a patient. */
  appointmentId?: string;
  patientId?: string;
  onSaved: (record: DiagnosisRecord) => void;
  onCancel: () => void;
  /** The visit already has a record (409 with details.recordId): open that one instead. */
  onDuplicate?: (recordId: string) => void;
};

function singleFieldsFor(perspective: DiagnosisPerspective, editing: boolean): FieldDef[] {
  const origin =
    perspective === "doctor"
      ? ORIGIN_FIELDS.filter((f) => f.name === "visitType").map((f) => ({ ...f, hint: "Defaults to the appointment's mode." }))
      : editing
        ? ORIGIN_FIELDS.filter((f) => f.name !== "recordType")
        : [...ORIGIN_FIELDS];
  return [...origin, ...SUMMARY_FIELDS, ...VITAL_FIELDS, ...EXAMINATION_FIELDS, ...HOSPITALIZATION_FIELDS, ...PLAN_FIELDS, ...(perspective === "patient" ? [] : PRIVATE_FIELDS)];
}

/** Record → the shape the field paths read from. */
function sourceOf(perspective: DiagnosisPerspective, record?: DiagnosisRecord): Record<string, unknown> {
  // Doctors leave the visit type empty so the backend takes it from the appointment.
  if (!record) return perspective === "doctor" ? {} : { recordType: "self_reported", visitDate: localToday(), visitType: "opd" };
  return {
    ...record,
    visitDate: record.visit.visitDate,
    visitType: record.visit.visitType,
    facility: record.facilitySnapshot,
    doctorName: record.recordType === "visit" ? undefined : record.doctorSnapshot?.displayName,
  };
}

function rowsOf(items: Item[] | undefined, key: ListSectionKey): Row[] {
  const fields = LIST_SECTIONS[key].fields;
  return (items ?? []).map((item) => ({
    key: newRowKey(),
    values: toFormValues(fields, item),
    keep: { _id: item._id },
    ...(key === "labTests" ? { results: ((item.results as Item[] | undefined) ?? []).map((r) => ({ key: newRowKey(), values: toFormValues(RESULT_FIELDS, r), keep: { _id: r._id } })) } : {}),
  }));
}

function initialState(perspective: DiagnosisPerspective, record?: DiagnosisRecord): State {
  const fields = singleFieldsFor(perspective, Boolean(record));
  return {
    singles: toFormValues(fields, sourceOf(perspective, record)),
    lists: Object.fromEntries(LIST_KEYS.map((k) => [k, k === "examinationSystems" ? rowsOf(record?.examination?.systems, k) : rowsOf(record?.[k] as Item[] | undefined, k)])) as Lists,
  };
}

function rowPayload(row: Row, fields: readonly FieldDef[]) {
  return { ...(row.keep._id ? { _id: row.keep._id } : {}), ...compact(toPayload(fields, row.values)) };
}

/** Form state → API body (full sections; the caller diffs for updates). */
function buildPayload(state: State, fields: FieldDef[], record?: DiagnosisRecord): Record<string, unknown> {
  const body = nest(toPayload(fields, state.singles));
  const followUp = body.followUp as { isRequired?: boolean; date?: string; notes?: string } | null;
  if (followUp && !followUp.isRequired && !followUp.date && !followUp.notes) body.followUp = null;
  else if (followUp) body.followUp = { isRequired: Boolean(followUp.isRequired), ...compact({ date: followUp.date, notes: followUp.notes }) };
  if (body.vitals && record?.vitals?.recordedAt) body.vitals = { recordedAt: record.vitals.recordedAt, ...(body.vitals as object) };
  const systems = state.lists.examinationSystems.map((r) => rowPayload(r, LIST_SECTIONS.examinationSystems.fields));
  const exam = (body.examination as Record<string, unknown> | null) ?? {};
  body.examination = Object.keys(exam).length || systems.length ? { ...exam, systems } : null;
  for (const key of DATA_LISTS) {
    body[key] = state.lists[key].map((row) => ({
      ...rowPayload(row, LIST_SECTIONS[key].fields),
      ...(key === "labTests" ? { results: (row.results ?? []).map((r) => rowPayload(r, RESULT_FIELDS)) } : {}),
    }));
  }
  return body;
}

function validateState(state: State, fields: FieldDef[], needsContent: boolean) {
  const singles: Record<string, string> = validate(fields, state.singles);
  const v = state.singles;
  const n = (k: string) => (String(v[k] ?? "").trim() === "" ? undefined : Number(v[k]));
  if (n("vitals.systolicBp") !== undefined && n("vitals.diastolicBp") !== undefined && n("vitals.diastolicBp")! >= n("vitals.systolicBp")!) singles["vitals.diastolicBp"] = "Must be lower than systolic";
  if (n("vitals.bloodSugarMgDl") !== undefined && !v["vitals.bloodSugarType"]) singles["vitals.bloodSugarType"] = "Say which test it was";
  const hospital = HOSPITALIZATION_FIELDS.some((f) => String(v[f.name] ?? "").trim());
  if (hospital && !v["hospitalization.admittedAt"]) singles["hospitalization.admittedAt"] = "Required for a hospital stay";
  if (v["hospitalization.dischargedAt"] && v["hospitalization.admittedAt"] && String(v["hospitalization.dischargedAt"]) < String(v["hospitalization.admittedAt"])) singles["hospitalization.dischargedAt"] = "Can't be before admission";

  const rows: Record<string, Record<string, string>> = {};
  for (const key of LIST_KEYS) {
    for (const row of state.lists[key]) {
      const e = validate(LIST_SECTIONS[key].fields, row.values);
      const r = row.values;
      if (key === "procedures" && r.status === "completed" && !r.performedAt) e.performedAt = "When was it performed?";
      if (key === "diagnoses" && r.onsetDate && r.resolvedDate && String(r.resolvedDate) < String(r.onsetDate)) e.resolvedDate = "Can't resolve before onset";
      if (key === "medications" && r.startDate && r.endDate && String(r.endDate) < String(r.startDate)) e.endDate = "Can't end before it starts";
      for (const result of row.results ?? []) {
        const re = validate(RESULT_FIELDS, result.values);
        if (Object.keys(re).length) e._results = "Fill in each result's parameter and value";
      }
      if (Object.keys(e).length) rows[row.key] = e;
    }
  }
  let content = "";
  if (needsContent) {
    const clinical = [...SUMMARY_FIELDS, ...VITAL_FIELDS, ...EXAMINATION_FIELDS, ...HOSPITALIZATION_FIELDS, ...PLAN_FIELDS].some((f) => (f.kind === "checkbox" ? Boolean(v[f.name]) : String(v[f.name] ?? "").trim()));
    const lists = LIST_KEYS.some((k) => state.lists[k].length > 0);
    if (!clinical && !lists && !String(v.doctorName ?? "").trim() && !String(v["facility.name"] ?? "").trim()) content = "Add at least one detail: a diagnosis, medicine, surgery, test…";
  }
  return { singles, rows, content };
}

export function RecordForm({ perspective, record, appointmentId, patientId, onSaved, onCancel, onDuplicate }: Props) {
  const editing = Boolean(record);
  const run = useApiAction();
  const notify = useNotify();
  const [create, creating] = useCreateDiagnosisRecordMutation();
  const [update, updating] = useUpdateDiagnosisRecordMutation();
  const fields = singleFieldsFor(perspective, editing);
  const [state, setState] = useState<State>(() => initialState(perspective, record));
  const [errors, setErrors] = useState<{ singles: Record<string, string>; rows: Record<string, Record<string, string>>; content: string }>({ singles: {}, rows: {}, content: "" });
  const [revisionReason, setRevisionReason] = useState("");
  const busy = creating.isLoading || updating.isLoading;

  const setSingle = (name: string, value: string | boolean) => setState((s) => ({ ...s, singles: { ...s.singles, [name]: value } }));
  const setList = (key: ListSectionKey, rows: Row[]) => setState((s) => ({ ...s, lists: { ...s.lists, [key]: rows } }));
  const pick = (names: readonly FieldDef[]) => fields.filter((f) => names.some((n) => n.name === f.name));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const found = validateState(state, fields, !editing && perspective !== "doctor");
    setErrors(found);
    if (Object.keys(found.singles).length || Object.keys(found.rows).length || found.content) {
      requestAnimationFrame(() => document.querySelector("[aria-invalid='true'], [data-form-error]")?.scrollIntoView({ behavior: "smooth", block: "center" }));
      return;
    }
    const payload = buildPayload(state, fields, record);
    let saved: DiagnosisRecord | undefined;
    if (!record) {
      const body = Object.fromEntries(Object.entries(payload).filter(([, v]) => v !== null && v !== undefined && !(Array.isArray(v) && v.length === 0)));
      const target = perspective === "doctor" ? { appointmentId } : perspective === "admin" ? { patientId } : {};
      try {
        saved = await create({ perspective, body: { ...target, ...body } }).unwrap();
        notify.success(perspective === "doctor" ? "Visit record saved" : "Record added");
      } catch (err) {
        const existing = (err as { details?: { recordId?: unknown } }).details?.recordId;
        if (typeof existing === "string" && onDuplicate) {
          notify.info("This visit already has a record", "Opening it so you can update it.");
          return onDuplicate(existing);
        }
        notify.error(err, "Couldn't save the record");
      }
    } else {
      if (perspective === "patient") return;
      const changes = changedFields(buildPayload(initialState(perspective, record), fields, record), payload) as Record<string, unknown>;
      if (Object.keys(changes).length === 0) return onCancel();
      if (revisionReason.trim()) changes.revisionReason = revisionReason.trim();
      saved = await run(() => update({ perspective, id: record.id, changes }).unwrap(), { success: "Record updated", errorTitle: "Couldn't update the record" });
    }
    if (saved) onSaved(saved);
  };

  const section = (key: ListSectionKey, extra?: Parameters<typeof RowsEditor>[0]["renderExtra"]) => {
    const cfg = LIST_SECTIONS[key];
    return <RowsEditor title={cfg.title} noun={cfg.noun} max={cfg.max} fields={cfg.fields} defaults={cfg.defaults} summary={cfg.summary} rows={state.lists[key]} onChange={(rows) => setList(key, rows)} errors={errors.rows} renderExtra={extra} />;
  };

  const originFields = pick(ORIGIN_FIELDS);

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      {errors.content && <p data-form-error className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{errors.content}</p>}
      {originFields.length > 0 && (
        <Card>
          <CardHeader title={perspective === "doctor" ? "Visit" : "Where and when"} />
          <CardBody><FieldGrid fields={originFields} values={state.singles} errors={errors.singles} onChange={setSingle} /></CardBody>
        </Card>
      )}
      <Card>
        <CardHeader title="Complaint & symptoms" />
        <CardBody className="space-y-6">
          <FieldGrid fields={pick(SUMMARY_FIELDS)} values={state.singles} errors={errors.singles} onChange={setSingle} />
          {section("symptoms")}
        </CardBody>
      </Card>
      <Card>
        <CardHeader title="Vitals" />
        <CardBody><FieldGrid fields={pick(VITAL_FIELDS)} values={state.singles} errors={errors.singles} onChange={setSingle} /></CardBody>
      </Card>
      <Card>
        <CardHeader title="Examination" />
        <CardBody className="space-y-6">
          <FieldGrid fields={pick(EXAMINATION_FIELDS)} values={state.singles} errors={errors.singles} onChange={setSingle} />
          {section("examinationSystems")}
        </CardBody>
      </Card>
      <Card>
        <CardHeader title="Diagnosis & allergies" />
        <CardBody className="space-y-6">
          {section("diagnoses")}
          {section("allergiesNoted")}
        </CardBody>
      </Card>
      <Card>
        <CardHeader title="Treatment" />
        <CardBody className="space-y-6">
          {section("medications")}
          {section("procedures")}
          {section("labTests", (row, updateRow) => (
            <RowsEditor
              compact
              title="Results"
              noun="result"
              max={LIMITS.testResults}
              fields={RESULT_FIELDS}
              summary={(v) => [v.parameter, v.value, v.unit, v.flag && v.flag !== "normal" ? `(${String(v.flag)})` : ""].filter(Boolean).join(" ")}
              rows={row.results ?? []}
              onChange={(results) => updateRow({ ...row, results })}
              errors={{}}
            />
          ))}
        </CardBody>
      </Card>
      <Card>
        <CardHeader title="Hospital stay" description="Only if the patient was admitted." />
        <CardBody><FieldGrid fields={pick(HOSPITALIZATION_FIELDS)} values={state.singles} errors={errors.singles} onChange={setSingle} /></CardBody>
      </Card>
      <Card>
        <CardHeader title="Plan" />
        <CardBody className="space-y-6">
          <FieldGrid fields={pick(PLAN_FIELDS)} values={state.singles} errors={errors.singles} onChange={setSingle} />
          {section("referrals")}
          {perspective !== "patient" && <FieldGrid fields={pick(PRIVATE_FIELDS)} values={state.singles} errors={errors.singles} onChange={setSingle} />}
        </CardBody>
      </Card>
      {editing && (
        <Card>
          <CardBody>
            <Field label="Reason for the change" hint="Kept in the record's revision history.">{(p) => <Textarea {...p} rows={2} maxLength={500} value={revisionReason} onChange={(e) => setRevisionReason(e.target.value)} />}</Field>
          </CardBody>
        </Card>
      )}
      <div className="sticky bottom-0 z-10 -mx-4 flex justify-end gap-2 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border">
        <Button variant="secondary" onClick={onCancel} disabled={busy}>Cancel</Button>
        <Button type="submit" loading={busy}>{editing ? "Save changes" : "Save record"}</Button>
      </div>
    </form>
  );
}
