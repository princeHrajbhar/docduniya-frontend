import type { FieldDef } from "@/core/fieldDefs";
import { LIMITS, ORGANIZATION_TYPES, OWNERSHIP_TYPES } from "./constants";

/** Field definitions for the organization editor sections (mirrors organization.validation). */
export const IDENTITY_FIELDS: readonly FieldDef[] = [
  { name: "name", label: "Name", required: true, maxLength: 200 },
  { name: "type", label: "Type", kind: "select", required: true, options: ORGANIZATION_TYPES },
  { name: "ownershipType", label: "Ownership", kind: "select", options: OWNERSHIP_TYPES },
  { name: "establishedYear", label: "Established (year)", kind: "number", min: 1800, max: new Date().getFullYear() },
  { name: "tagline", label: "Tagline", maxLength: 200, wide: true },
  { name: "description", label: "About", kind: "textarea", maxLength: 5000 },
];

export const CONTACT_FIELDS: readonly FieldDef[] = [
  { name: "phone", label: "Phone", kind: "tel", required: true },
  { name: "alternatePhone", label: "Alternate phone", kind: "tel" },
  { name: "emergencyPhone", label: "Emergency phone", kind: "tel" },
  { name: "email", label: "Email", kind: "email" },
  { name: "website", label: "Website", placeholder: "https://", wide: true },
];

export const ADDRESS_FIELDS: readonly FieldDef[] = [
  { name: "address.line1", label: "Address line 1", required: true, maxLength: 200, wide: true },
  { name: "address.line2", label: "Address line 2", maxLength: 200 },
  { name: "address.landmark", label: "Landmark", maxLength: 200 },
  { name: "address.city", label: "City", required: true, maxLength: 100 },
  { name: "address.district", label: "District", maxLength: 100 },
  { name: "address.state", label: "State", required: true, maxLength: 100 },
  { name: "address.postalCode", label: "Postal code", required: true, maxLength: 10 },
  { name: "address.country", label: "Country", required: true, maxLength: 100 },
  { name: "directions", label: "Directions for patients", kind: "textarea", maxLength: 1000 },
];

export const SERVICE_FIELDS: readonly FieldDef[] = [
  { name: "specialties", label: "Specialties", kind: "list", max: LIMITS.specialties, maxLength: 200 },
  { name: "services", label: "Services", kind: "list", max: LIMITS.services, maxLength: 200 },
  { name: "facilities", label: "Facilities", kind: "list", max: LIMITS.facilities, maxLength: 100, placeholder: "Pharmacy, Lab, Parking" },
  { name: "languagesSpoken", label: "Languages spoken", kind: "list", max: LIMITS.languages, maxLength: 50 },
  { name: "bedCount", label: "Beds", kind: "number", min: 0, max: 100000 },
  { name: "icuBedCount", label: "ICU beds", kind: "number", min: 0, max: 100000 },
  { name: "hasEmergencyServices", label: "Emergency services", kind: "checkbox" },
  { name: "isOpen24x7", label: "Open 24×7", kind: "checkbox" },
  { name: "timezone", label: "Time zone", placeholder: "Asia/Kolkata" },
];

export const REGISTRATION_FIELDS: readonly FieldDef[] = [
  { name: "registration.establishmentRegistrationNumber", label: "Registration number", maxLength: 100 },
  { name: "registration.registrationAuthority", label: "Registering authority", maxLength: 200 },
  { name: "registration.registeredOn", label: "Registered on", kind: "date", past: true },
  { name: "registration.validUntil", label: "Valid until", kind: "date" },
  { name: "registration.gstNumber", label: "GST number", maxLength: 15 },
  { name: "registration.panNumber", label: "PAN", maxLength: 10, placeholder: "ABCDE1234F" },
];

export const VISIBILITY_FIELDS: readonly FieldDef[] = [
  { name: "isAcceptingJoinRequests", label: "Accepting join requests from doctors", kind: "checkbox", wide: true },
  { name: "isListed", label: "Listed for doctors to find", kind: "checkbox", wide: true, hint: "Only once the organization is active and verified." },
];

export const POSTAL_CODE = /^[A-Za-z0-9][A-Za-z0-9 -]{2,9}$/;
