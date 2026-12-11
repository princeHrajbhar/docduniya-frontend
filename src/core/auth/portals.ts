/**
 * Each kind of account signs in through its own portal (mirrors health-backend auth.portals.ts).
 * Admin, super-admin and custom staff roles all use the admin portal.
 */
export const PORTALS = ["patient", "doctor", "admin"] as const;
export type Portal = (typeof PORTALS)[number];

/** Portals that allow public self sign-up. */
export const SIGNUP_PORTALS = ["patient", "doctor"] as const satisfies readonly Portal[];
export type SignupPortal = (typeof SIGNUP_PORTALS)[number];

export const PORTAL_LABELS: Record<Portal, string> = {
  patient: "Patient",
  doctor: "Doctor",
  admin: "Administrator",
};

export const PORTAL_HOME: Record<Portal, string> = {
  admin: "/admin",
  doctor: "/doctor",
  patient: "/patient",
};

export function isPortal(value: unknown): value is Portal {
  return typeof value === "string" && (PORTALS as readonly string[]).includes(value);
}

export function isSignupPortal(value: unknown): value is SignupPortal {
  return typeof value === "string" && (SIGNUP_PORTALS as readonly string[]).includes(value);
}

/** The portal a protected path belongs to, if any. */
export function portalOfPath(pathname: string): Portal | null {
  const segment = pathname.split("/")[1];
  return isPortal(segment) ? segment : null;
}

export const routes = {
  login: (portal: Portal, params: { next?: string; email?: string } = {}) => {
    const query = new URLSearchParams(Object.entries(params).filter((entry): entry is [string, string] => Boolean(entry[1])));
    return `/login/${portal}${query.size ? `?${query}` : ""}`;
  },
  register: (portal: SignupPortal) => `/register/${portal}`,
  /** `sent`: a code was just emailed (after sign-up), so resending waits for the cooldown. */
  verifyEmail: (email: string, portal: Portal, options: { sent?: boolean } = {}) =>
    `/verify-email?email=${encodeURIComponent(email)}&portal=${portal}${options.sent ? "&sent=1" : ""}`,
  forgotPassword: (portal?: Portal) => `/forgot-password${portal ? `?portal=${portal}` : ""}`,
  resetPassword: "/reset-password",
  changePassword: "/account/change-password",
} as const;
