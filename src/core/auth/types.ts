import type { Portal } from "./portals";

/** Permission keys defined by health-backend access-control (permission.constants.ts). */
export const PERMISSIONS = {
  DASHBOARD_VIEW: "dashboard.view",
  USERS_MANAGE: "users.manage",
  FILES_MANAGE: "files.manage",
  ASSETS_MANAGE: "assets.manage",
  ROLES_MANAGE: "roles.manage",
  SECURITY_MANAGE: "security.manage",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const SYSTEM_ROLES = { PATIENT: "patient", DOCTOR: "doctor", ADMIN: "admin", SUPER_ADMIN: "super-admin" } as const;

/**
 * Roles the backend lets into clinical admin endpoints (organizations, appointments, records,
 * doctor / patient profiles, reviews). These are exact role checks there, not permissions.
 */
export const CLINICAL_ADMIN_ROLES: readonly string[] = [SYSTEM_ROLES.ADMIN, SYSTEM_ROLES.SUPER_ADMIN];

/** GET /auth/me */
export type CurrentUser = {
  userId: string;
  email: string;
  role: string;
  portal: Portal;
  isVerified: boolean;
  mustChangePassword: boolean;
  permissions: Permission[];
};

/** Super-admins implicitly hold every permission (same rule as the backend). */
export function can(user: Pick<CurrentUser, "role" | "permissions"> | null | undefined, permission: Permission): boolean {
  if (!user) return false;
  return user.role === SYSTEM_ROLES.SUPER_ADMIN || user.permissions.includes(permission);
}
