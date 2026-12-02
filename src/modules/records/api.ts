import { api, clean, unwrapData, unwrapPage, type Paged, type Params } from "@/shared/api/baseApi";
import type { History, MedicalRecord, RecordSide, RecordSummary } from "./types";

const ROOT = "patient/diagnosis";
const at = (side: RecordSide) => `${ROOT}/${side === "patient" ? "me" : side}`;
type One = { side: RecordSide; id: string };

export const recordsApi = api.injectEndpoints({
  endpoints: (build) => ({
    getHistory: build.query<History, { side: RecordSide; patientId?: string }>({
      query: ({ side, patientId }) => (side === "patient" ? `${ROOT}/me/history` : `${ROOT}/${side}/patients/${patientId}/history`),
      transformResponse: unwrapData<History>,
      providesTags: ["Record"],
    }),
    listAllRecords: build.query<Paged<RecordSummary>, Params>({ query: (params) => ({ url: `${ROOT}/admin`, params: clean(params) }), transformResponse: unwrapPage<RecordSummary>, providesTags: ["Record"] }),
    getRecord: build.query<MedicalRecord, One>({ query: ({ side, id }) => `${at(side)}/${id}`, transformResponse: unwrapData<MedicalRecord>, providesTags: ["Record"] }),
    createMyRecord: build.mutation<MedicalRecord, object>({ query: (body) => ({ url: `${ROOT}/me`, method: "POST", body }), transformResponse: unwrapData<MedicalRecord>, invalidatesTags: ["Record"] }),
    writeVisitRecord: build.mutation<MedicalRecord, object>({ query: (body) => ({ url: `${ROOT}/doctor`, method: "POST", body }), transformResponse: unwrapData<MedicalRecord>, invalidatesTags: ["Record"] }),
    updateRecord: build.mutation<unknown, One & { body: object }>({ query: ({ side, id, body }) => ({ url: `${at(side)}/${id}`, method: "PATCH", body }), invalidatesTags: ["Record"] }),
    deleteRecord: build.mutation<unknown, One>({ query: ({ side, id }) => ({ url: `${at(side)}/${id}`, method: "DELETE" }) }),
    restoreRecord: build.mutation<unknown, string>({ query: (id) => ({ url: `${ROOT}/admin/${id}/restore`, method: "POST" }), invalidatesTags: ["Record"] }),
    addRecordDocument: build.mutation<unknown, One & { form: FormData }>({ query: ({ side, id, form }) => ({ url: `${at(side)}/${id}/documents`, method: "POST", body: form }), invalidatesTags: ["Record"] }),
  }),
});

export const {
  useGetHistoryQuery, useListAllRecordsQuery, useGetRecordQuery, useCreateMyRecordMutation, useWriteVisitRecordMutation,
  useUpdateRecordMutation, useDeleteRecordMutation, useRestoreRecordMutation, useAddRecordDocumentMutation,
} = recordsApi;
