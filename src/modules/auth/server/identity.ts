import "server-only";

import { api, apiEnvelope, apiOrNull } from "@/shared/lib/api/server";
import { ApiError } from "@/shared/lib/api/errors";
import type { Me } from "@/modules/account/types";
import type { DoctorProfile } from "@/modules/doctors/types";
import type { PatientProfile } from "@/modules/patients/types";
import { readSetCookie, setSession, setTokens, type Role, type Session } from "@/shared/lib/session";

export type SignInOutcome = { session: Session; needsProfile: boolean; mustChangePassword: boolean };

type TokenResponse = { data: { accessToken: string }; headers: Headers };

/** Exchanges credentials for backend tokens and stores them as frontend cookies. */
export async function signIn(portal: Role, email: string, password: string): Promise<SignInOutcome> {
  return finishSignIn(await apiEnvelope<{ accessToken: string }>(`/auth/${portal}/login`, { method: "POST", auth: false, body: { email, password } }));
}

export async function signInWithGoogle(portal: Role, credential: string): Promise<SignInOutcome> {
  return finishSignIn(await apiEnvelope<{ accessToken: string }>(`/auth/${portal}/google`, { method: "POST", auth: false, body: { credential } }));
}

async function finishSignIn(res: TokenResponse): Promise<SignInOutcome> {
  const { accessToken } = res.data;
  const refreshToken = readSetCookie(res.headers, "refreshToken");
  if (!refreshToken) throw new ApiError(502, "NO_REFRESH_TOKEN", "Sign-in didn't complete. Please try again.");
  const outcome = await resolveSession(accessToken);
  await setTokens({ accessToken, refreshToken });
  await setSession(outcome.session);
  return outcome;
}

/**
 * Each backend account has one role. Patients and doctors get their own area (and need a
 * profile); every other role with platform permissions is staff and uses the admin area.
 */
export async function resolveSession(token?: string): Promise<SignInOutcome> {
  const me = await api<Me>("/auth/me", { token, redirectOn401: false });
  const role: Role = me.portal;
  if (role === "admin" && me.permissions.length === 0) {
    throw new ApiError(403, "NOT_ADMIN", "This account doesn't have access to a dashboard.");
  }

  const session: Session = {
    role,
    userId: me.userId,
    email: me.email,
    name: me.email.split("@")[0],
    accountRole: me.role,
    permissions: me.permissions,
  };
  const outcome = { session, needsProfile: false, mustChangePassword: me.mustChangePassword };
  if (role === "admin") return outcome;

  const options = { token, redirectOn401: false };
  if (role === "doctor") {
    const doctor = await apiOrNull<DoctorProfile>("/doctor/profile/me", options);
    if (!doctor) return { ...outcome, needsProfile: true };
    return { ...outcome, session: { ...session, doctorId: doctor.id, name: doctor.displayName } };
  }
  const patient = await apiOrNull<PatientProfile>("/patient/profile/me", options);
  if (!patient) return { ...outcome, needsProfile: true };
  return { ...outcome, session: { ...session, patientId: patient.id, name: patient.fullName } };
}
