import type { AccountStatus, Address, Completion, StoredFile, VerificationStatus } from "@/shared/types/common";

export type RatingSummary = { averageRating: number; totalReviews: number; fiveStar: number };

export type Registration = {
  _id: string;
  council: string;
  registrationNumber: string;
  registrationType?: string;
  registrationYear?: number;
  issuedOn?: string;
  state?: string;
  validUntil?: string;
  isPrimary?: boolean;
  verificationStatus?: VerificationStatus;
  certificate?: StoredFile;
};

export type Qualification = {
  _id: string;
  degree: string;
  level: string;
  specialization?: string;
  institution: string;
  university?: string;
  country?: string;
  yearOfCompletion: number;
  verificationStatus?: VerificationStatus;
  certificate?: StoredFile;
};

export type DoctorProfile = {
  id: string;
  doctorCode: string;
  userId: string | { _id: string; email?: string };
  displayName: string;
  salutation?: string;
  firstName: string;
  middleName?: string;
  lastName?: string;
  gender: string;
  dateOfBirth?: string;
  phone: string;
  alternatePhone?: string;
  email?: string;
  address?: Address;
  languagesSpoken?: string[];
  headline?: string;
  bio?: string;
  primarySpecialization: string;
  additionalSpecializations?: string[];
  systemOfMedicine?: string;
  practiceStartYear?: number;
  yearsOfExperience: number | null;
  servicesOffered?: string[];
  consultationModes?: string[];
  consultationFees?: Array<{ _id: string; mode: string; amount: number }>;
  averageConsultationMinutes?: number;
  isProfilePublic: boolean;
  registrations: Registration[];
  qualifications: Qualification[];
  profilePhoto?: StoredFile;
  agreements?: { termsAcceptedAt?: string; privacyPolicyAcceptedAt?: string; telemedicineGuidelinesAcceptedAt?: string };
  verificationStatus: VerificationStatus;
  verificationNotes?: string;
  status: AccountStatus;
  statusReason?: string;
  ratingSummary?: RatingSummary;
  profileCompletion: Completion;
};

export type DoctorSummary = {
  id: string;
  doctorCode: string;
  user: { id: string; email?: string };
  displayName: string;
  primarySpecialization: string;
  city: string | null;
  verificationStatus: VerificationStatus;
  status: AccountStatus;
};
