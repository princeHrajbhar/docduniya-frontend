export type RecordSide = "patient" | "doctor" | "admin";

export type RecordSummary = {
  id: string;
  recordNumber: string;
  recordType: string;
  visitDate: string;
  doctor: string | null;
  facility: string | null;
  chiefComplaint: string | null;
  diagnoses: Array<{ name: string; status: string }>;
  isDeleted?: boolean;
};

export type MedicalRecord = {
  id: string;
  recordNumber: string;
  recordType: string;
  patientId: string;
  visit: { visitDate: string; visitType: string };
  doctorSnapshot?: { displayName?: string };
  facilitySnapshot?: { name?: string };
  chiefComplaint?: string;
  diagnoses: Array<{ name: string; status: string; type: string }>;
  medications: Array<{ name: string; dose?: string; frequency?: string; durationDays?: number; status: string }>;
  labTests: Array<{ testName: string; status: string }>;
  procedures: Array<{ name: string; status: string }>;
  vitals?: Record<string, string | number>;
  advice?: string;
  privateNotes?: string;
  documents: Array<{ _id: string; title: string; type: string; file?: { url?: string } }>;
  isDeleted?: boolean;
  actions: { canEdit: boolean; canDelete: boolean; canAddDocuments: boolean };
};

type Source = { recordId: string; visitDate: string; doctor: string | null };

export type History = {
  totals: { records: number; visits: number; documents: number };
  activeConditions: Array<{ name: string; status: string }>;
  currentMedications: Array<{ name: string; dose: string | null; frequency: string | null }>;
  allergies: Array<{ allergen: string; severity: string | null }>;
  surgeries: Array<{ name: string; performedAt: string | null }>;
  labTests: Array<{ testName: string; status: string; recorded: Source }>;
  visits: Array<Source & { recordNumber: string; chiefComplaint: string | null; diagnoses: string[] }>;
};
