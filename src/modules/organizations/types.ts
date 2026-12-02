import type { AccountStatus, Address, Completion, StoredFile, VerificationStatus } from "@/shared/types/common";

export type OrganizationSummary = {
  id: string;
  organizationCode: string;
  name: string;
  type: string;
  city: string | null;
  owner: { id: string; email?: string };
  activeDoctors: number;
  verificationStatus: VerificationStatus;
  status: AccountStatus;
};

export type OrganizationCard = {
  id: string;
  name: string;
  type: string;
  address: Address;
  specialties: string[];
  isAcceptingJoinRequests: boolean;
  activeDoctors: number;
};

export type Organization = {
  id: string;
  organizationCode: string;
  name: string;
  type: string;
  description?: string;
  phone: string;
  email?: string;
  website?: string;
  address: Address;
  specialties: string[];
  registration?: { establishmentRegistrationNumber?: string; registrationAuthority?: string; certificate?: StoredFile };
  isAcceptingJoinRequests: boolean;
  isListed: boolean;
  verificationStatus: VerificationStatus;
  verificationNotes?: string;
  status: AccountStatus;
  statusReason?: string;
  profileCompletion: Completion;
};
