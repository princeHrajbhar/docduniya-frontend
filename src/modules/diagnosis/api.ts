import { baseApi } from "@/core/api/baseApi";
import { cleanParams, toPagination, type ApiEnvelope, type Paginated, type Pagination } from "@/core/api/types";
import type { DiagnosisPerspective } from "./constants";

type Asset = { url?: string | null; originalName?: string; mimeType?: string; size?: number };
type Item = Record<string, unknown> & { _id?: string };

export type RecordActions = { canEdit: boolean; canDelete: boolean; canAddDocuments: boolean };

export type DiagnosisSummary = {
  id: string;
  recordNumber: string;
  recordType: string;
  source: string;
  visitDate: string;
  visitType: string;
  consultationStartedAt: string | null;
  consultationEndedAt: string | null;
  doctor: string | null;
  facility: string | null;
  appointmentId: string | null;
  chiefComplaint: string | null;
  diagnoses: { name: string; icdCode: string | null; status: string }[];
  counts: { medications: number; procedures: number; labTests: number; documents: number };
  isDeleted?: boolean;
  deletedAt?: string | null;
  lastUpdatedAt: string;
  actions: RecordActions;
};

export type MedicalDocument = { _id: string; title: string; type: string; file?: Asset; documentDate?: string; notes?: string; uploadedAt: string; uploadedByRole?: string };

export type DiagnosisRecord = {
  id: string;
  recordNumber: string;
  recordType: string;
  source: string;
  patientId: string;
  doctorId?: string;
  appointmentId?: string;
  visit: { visitDate: string; visitType: string; consultationStartedAt?: string; consultationEndedAt?: string };
  doctorSnapshot?: { displayName?: string; primarySpecialization?: string; registrationNumber?: string };
  facilitySnapshot?: { name?: string; city?: string; phone?: string };
  chiefComplaint?: string;
  historyOfPresentIllness?: string;
  symptoms: Item[];
  vitals?: Item;
  examination?: { general?: string; systems?: Item[]; notes?: string };
  diagnoses: Item[];
  allergiesNoted: Item[];
  medications: Item[];
  procedures: Item[];
  labTests: (Item & { results?: Item[]; report?: Asset })[];
  hospitalization?: Item;
  advice?: string;
  dietAdvice?: string;
  referrals: Item[];
  followUp?: { isRequired: boolean; date?: string; notes?: string };
  privateNotes?: string;
  documents: MedicalDocument[];
  revisions?: { revisedAt: string; revisedByRole?: string; action: string; reason?: string; fields?: string[] }[];
  isDeleted?: boolean;
  deletedAt?: string;
  actions: RecordActions;
  createdAt: string;
  updatedAt: string;
};

type Source = { recordId: string; recordNumber: string; source: string; doctor: string | null; facility: string | null; visitDate: string };
export type PatientHistory = {
  patientId: string;
  generatedAt: string;
  totals: { records: number; visits: number; documents: number };
  lastVisitAt: string | null;
  activeConditions: { name: string; icdCode: string | null; status: string; severity: string | null; firstRecordedAt: string | null; lastRecordedAt: string; timesRecorded: number; latest: Source }[];
  pastConditions: { name: string; icdCode: string | null; status: string; resolvedDate: string | null; latest: Source }[];
  currentMedications: { name: string; genericName: string | null; strength: string | null; dose: string | null; frequency: string | null; timing: string | null; startDate: string; endDate: string | null; isLongTerm: boolean; status: string; instructions: string | null; prescribed: Source }[];
  pastMedications: { name: string; strength: string | null; status: string; endDate: string | null; prescribed: Source }[];
  surgeries: { name: string; type: string; performedAt: string | null; hospital: string | null; surgeon: string | null; outcome: string | null; recorded: Source }[];
  plannedProcedures: { name: string; type: string; status: string; scheduledFor: string | null; recorded: Source }[];
  labTests: { testId: string; testName: string; category: string; status: string; resultAt: string | null; orderedAt: string | null; labName: string | null; impression: string | null; abnormalResults: { parameter: string; value: string; unit: string | null; referenceRange: string | null; flag: string }[]; hasReport: boolean; recorded: Source }[];
  allergies: { allergen: string; reaction: string | null; severity: string | null; recorded: Source }[];
  latestVitals: (Record<string, unknown> & { recorded: Source }) | null;
  hospitalizations: (Record<string, unknown> & { recorded: Source })[];
  visits: (Source & { recordType: string; visitType: string; chiefComplaint: string | null; diagnoses: string[]; medicines: number; tests: number; documents: number })[];
};

export type RecordListParams = { page?: number; limit?: number; recordType?: string; from?: string; to?: string; doctorId?: string; search?: string; patientId?: string; includeDeleted?: "true"; onlyDeleted?: "true" };
export type DocumentMeta = { title: string; type?: string; documentDate?: string; notes?: string };

const ROOT: Record<DiagnosisPerspective, string> = { patient: "/patient/diagnosis/me", doctor: "/patient/diagnosis/doctor", admin: "/patient/diagnosis/admin" };
const item = (p: DiagnosisPerspective, id: string) => `${ROOT[p]}/${encodeURIComponent(id)}`;
const listTag = { type: "Diagnosis" as const, id: "LIST" };
const changed = (id: string) => [listTag, { type: "Diagnosis" as const, id }, "DiagnosisHistory" as const];
type ListResponse<T> = { data: T[]; pagination: Partial<Pagination> };

function listUrl(perspective: DiagnosisPerspective, patientId?: string) {
  if (perspective === "doctor") return `${ROOT.doctor}/patients/${encodeURIComponent(patientId ?? "")}`;
  return ROOT[perspective];
}
function historyUrl(perspective: DiagnosisPerspective, patientId?: string) {
  return perspective === "patient" ? `${ROOT.patient}/history` : `${ROOT[perspective]}/patients/${encodeURIComponent(patientId ?? "")}/history`;
}

/**
 * Patient diagnosis / medical history (health-backend /api/patient/diagnosis). Patients see their
 * own; doctors only patients who booked with them; admins every record.
 */
export const diagnosisApi = baseApi.injectEndpoints({
  // Dev hot reload re-runs this file; let the new definitions replace the old ones.
  overrideExisting: process.env.NODE_ENV === "development",
  endpoints: (build) => ({
    diagnosisRecords: build.query<Paginated<DiagnosisSummary>, { perspective: DiagnosisPerspective; patientId?: string; params: RecordListParams }>({
      query: ({ perspective, patientId, params }) => ({ url: listUrl(perspective, patientId), params: cleanParams(params) }),
      transformResponse: (res: ListResponse<DiagnosisSummary>, _m, arg) => ({ items: res.data, pagination: toPagination(res.pagination, arg.params.limit ?? 20) }),
      providesTags: (r) => [listTag, ...(r?.items.map((x) => ({ type: "Diagnosis" as const, id: x.id })) ?? [])],
    }),
    patientHistory: build.query<PatientHistory, { perspective: DiagnosisPerspective; patientId?: string }>({
      query: ({ perspective, patientId }) => historyUrl(perspective, patientId),
      transformResponse: (res: ApiEnvelope<PatientHistory>) => res.data,
      providesTags: ["DiagnosisHistory"],
    }),
    diagnosisRecord: build.query<DiagnosisRecord, { perspective: DiagnosisPerspective; id: string }>({
      query: ({ perspective, id }) => item(perspective, id),
      transformResponse: (res: ApiEnvelope<DiagnosisRecord>) => res.data,
      providesTags: (_r, _e, { id }) => [{ type: "Diagnosis", id }],
    }),
    createDiagnosisRecord: build.mutation<DiagnosisRecord, { perspective: DiagnosisPerspective; body: Record<string, unknown> }>({
      query: ({ perspective, body }) => ({ url: ROOT[perspective], method: "POST", body }),
      transformResponse: (res: ApiEnvelope<DiagnosisRecord>) => res.data,
      invalidatesTags: [listTag, "DiagnosisHistory"],
    }),
    updateDiagnosisRecord: build.mutation<DiagnosisRecord, { perspective: "doctor" | "admin"; id: string; changes: Record<string, unknown> }>({
      query: ({ perspective, id, changes }) => ({ url: item(perspective, id), method: "PATCH", body: changes }),
      transformResponse: (res: ApiEnvelope<DiagnosisRecord>) => res.data,
      invalidatesTags: (_r, _e, { id }) => changed(id),
    }),
    /** Patients remove a record from their history; admins delete it permanently. */
    deleteDiagnosisRecord: build.mutation<unknown, { perspective: "patient" | "admin"; id: string }>({
      query: ({ perspective, id }) => ({ url: item(perspective, id), method: "DELETE" }),
      invalidatesTags: (_r, _e, { id }) => changed(id),
    }),
    restoreDiagnosisRecord: build.mutation<DiagnosisRecord, string>({
      query: (id) => ({ url: `${item("admin", id)}/restore`, method: "POST" }),
      transformResponse: (res: ApiEnvelope<DiagnosisRecord>) => res.data,
      invalidatesTags: (_r, _e, id) => changed(id),
    }),
    addDiagnosisDocument: build.mutation<DiagnosisRecord, { perspective: DiagnosisPerspective; id: string; file: File; meta: DocumentMeta }>({
      query: ({ perspective, id, file, meta }) => {
        const body = new FormData();
        for (const [key, value] of Object.entries(meta)) if (value) body.append(key, value);
        body.append("file", file);
        return { url: `${item(perspective, id)}/documents`, method: "POST", body };
      },
      transformResponse: (res: ApiEnvelope<DiagnosisRecord>) => res.data,
      invalidatesTags: (_r, _e, { id }) => changed(id),
    }),
    removeDiagnosisDocument: build.mutation<DiagnosisRecord, { perspective: DiagnosisPerspective; id: string; documentId: string }>({
      query: ({ perspective, id, documentId }) => ({ url: `${item(perspective, id)}/documents/${encodeURIComponent(documentId)}`, method: "DELETE" }),
      transformResponse: (res: ApiEnvelope<DiagnosisRecord>) => res.data,
      invalidatesTags: (_r, _e, { id }) => changed(id),
    }),
    setLabReport: build.mutation<DiagnosisRecord, { perspective: DiagnosisPerspective; id: string; itemId: string; file: File }>({
      query: ({ perspective, id, itemId, file }) => {
        const body = new FormData();
        body.append("file", file);
        return { url: `${item(perspective, id)}/lab-tests/${encodeURIComponent(itemId)}/report`, method: "PUT", body };
      },
      transformResponse: (res: ApiEnvelope<DiagnosisRecord>) => res.data,
      invalidatesTags: (_r, _e, { id }) => changed(id),
    }),
  }),
});

export const {
  useDiagnosisRecordsQuery,
  usePatientHistoryQuery,
  useDiagnosisRecordQuery,
  useCreateDiagnosisRecordMutation,
  useUpdateDiagnosisRecordMutation,
  useDeleteDiagnosisRecordMutation,
  useRestoreDiagnosisRecordMutation,
  useAddDiagnosisDocumentMutation,
  useRemoveDiagnosisDocumentMutation,
  useSetLabReportMutation,
} = diagnosisApi;
