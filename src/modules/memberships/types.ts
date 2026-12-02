export type Side = "doctor" | "organization" | "admin";

export type Membership = {
  id: string;
  status: "pending" | "active" | "rejected" | "withdrawn" | "expired" | "left" | "removed";
  initiatedBy: "doctor" | "organization";
  organization: { id: string; name?: string; city?: string };
  doctor: { id: string; name?: string; primarySpecialization?: string };
  designation: string | null;
  message: string | null;
  joinedAt: string | null;
  updatedAt: string;
  /** What the viewer may do next, decided by the backend. */
  actions: { canAccept: boolean; canReject: boolean; canWithdraw: boolean; canLeave: boolean; canRemove: boolean };
};

export type InvitableDoctor = {
  id: string;
  name: string;
  doctorCode: string;
  primarySpecialization: string;
  city: string | null;
  membership: { id: string; status: string } | null;
};
