import type { BadgeTone } from "@/components/ui/Badge";

/** Enums mirrored from health-backend organization membership. */
export const MEMBERSHIP_STATUSES = ["pending", "active", "rejected", "withdrawn", "expired", "left", "removed"] as const;
export type MembershipStatus = (typeof MEMBERSHIP_STATUSES)[number];
export const EMPLOYMENT_TYPES = ["full_time", "part_time", "visiting", "consultant", "resident", "intern", "other"] as const;

export const MEMBERSHIP_TONE: Record<MembershipStatus, BadgeTone> = {
  pending: "amber",
  active: "green",
  rejected: "red",
  withdrawn: "neutral",
  expired: "neutral",
  left: "neutral",
  removed: "red",
};

/** Which side of the membership the caller acts as (decides the endpoint and the actions). */
export type MembershipSide = "doctor" | "organization" | "admin";
export type MembershipAction = "accept" | "reject" | "withdraw" | "leave" | "remove";
