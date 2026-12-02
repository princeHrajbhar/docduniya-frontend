/** Shapes shared by several backend modules. */

export type VerificationStatus = "pending" | "under_review" | "verified" | "rejected";
export type AccountStatus = "active" | "inactive" | "suspended";
export type StoredFile = { url?: string | null; originalName?: string };
export type Completion = { percentage: number; missingFields: string[] };

export type Address = {
  line1?: string;
  line2?: string;
  landmark?: string;
  city?: string;
  district?: string;
  state?: string;
  postalCode?: string;
  country?: string;
};
