"use server";

import { redirect } from "next/navigation";
import { api } from "@/shared/lib/api/server";
import { ApiError, friendlyMessage } from "@/shared/lib/api/errors";
import { clearAuth, getRefreshToken, safeNext, setSession, type Role } from "@/shared/lib/session";
import { ROLES } from "@/shared/types/auth";
import { fail, run, str, type ActionResult } from "@/shared/lib/actions";
import { resolveSession, signIn, signInWithGoogle, type SignInOutcome } from "@/modules/auth/server/identity";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Mirrors the backend's password policy so people see problems before submitting. */
function passwordProblem(password: string) {
  if (password.length < 8) return "Use at least 8 characters.";
  if (!/[A-Z]/.test(password)) return "Add an uppercase letter.";
  if (!/[a-z]/.test(password)) return "Add a lowercase letter.";
  if (!/[0-9]/.test(password)) return "Add a number.";
  if (!/[^A-Za-z0-9]/.test(password)) return "Add a symbol such as ! or @.";
  return undefined;
}

/** Everyone goes straight to their dashboard; a missing profile is filled in from there. */
function landing({ session, mustChangePassword }: SignInOutcome, next?: string) {
  if (mustChangePassword) return `/${session.role}/settings`;
  return safeNext(next, session.role);
}

// ── Sign in ────────────────────────────────────────────────────────────────

export type LoginState = { error?: string; email?: string };

/** The backend has one login per account type. */
const portalOf = (value: unknown): Role | undefined => ROLES.find((role) => role === value);

export async function login(next: string | undefined, _prev: LoginState, form: FormData): Promise<LoginState> {
  const email = str(form, "email").toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!EMAIL_RE.test(email)) return { error: "Enter a valid email address.", email };
  if (!password) return { error: "Enter your password.", email };
  const portal = portalOf(form.get("portal"));
  if (!portal) return { error: "Choose your account type.", email };

  let destination: string;
  try {
    destination = landing(await signIn(portal, email, password), next);
  } catch (error) {
    if (!(error instanceof ApiError) || error.status >= 500) console.error("[login]", error);
    return { error: friendlyMessage(error), email };
  }
  redirect(destination);
}

export async function googleLogin(next: string | undefined, portal: Role, credential: string): Promise<LoginState> {
  if (!portalOf(portal)) return { error: "Choose your account type." };
  let destination: string;
  try {
    destination = landing(await signInWithGoogle(portal, credential), next);
  } catch (error) {
    return { error: friendlyMessage(error) };
  }
  redirect(destination);
}

export async function logout() {
  const refreshToken = await getRefreshToken();
  if (refreshToken) {
    // Revoke the backend session too, not just this browser's cookies.
    await api("/auth/logout", {
      method: "POST",
      auth: false,
      headers: { Cookie: `refreshToken=${encodeURIComponent(refreshToken)}` },
    }).catch(() => undefined);
  }
  await clearAuth();
  redirect("/login");
}

// ── Sign up: account + email code, then straight to the dashboard ──────────

export type SignupKind = "patient" | "doctor";

export async function registerAccount(kind: SignupKind, email: string, password: string): Promise<ActionResult<undefined>> {
  const address = email.trim().toLowerCase();
  if (!EMAIL_RE.test(address)) return fail("Enter a valid email address.");
  const weak = passwordProblem(password);
  if (weak) return fail(weak);
  return run(async () => {
    await api(`/auth/${kind === "doctor" ? "doctor" : "patient"}/register`, { method: "POST", auth: false, body: { email: address, password } });
    return undefined;
  });
}

export async function resendCode(email: string) {
  return run(async () => {
    await api("/auth/resend-otp", { method: "POST", auth: false, body: { email: email.trim().toLowerCase(), type: "REGISTER" } });
    return undefined;
  }, "We've sent a new code.");
}

export async function verifyAccount(kind: SignupKind, email: string, password: string, otp: string): Promise<ActionResult<undefined>> {
  const address = email.trim().toLowerCase();
  if (!/^\d{6}$/.test(otp)) return fail("Enter the 6-digit code from your email.");
  const verified = await run(async () => {
    await api("/auth/verify-otp", { method: "POST", auth: false, body: { email: address, otp } });
    return undefined;
  });
  if (!verified.ok) return verified;

  let destination: string;
  try {
    destination = landing(await signIn(kind, address, password));
  } catch (error) {
    return fail(friendlyMessage(error, "Your email is verified, but we couldn't sign you in. Please sign in."));
  }
  redirect(destination);
}

// ── Passwords ──────────────────────────────────────────────────────────────

export async function forgotPassword(_prev: ActionResult<undefined> | null, form: FormData) {
  const email = str(form, "email").toLowerCase();
  if (!EMAIL_RE.test(email)) return fail("Enter a valid email address.");
  const result = await run(() => api<undefined>("/auth/forgot-password", { method: "POST", auth: false, body: { email } }));
  // The backend answers the same way whether or not the account exists; so do we.
  return result.ok
    ? { ok: true as const, data: undefined, message: `If an account exists for ${email}, a reset link is on its way.` }
    : result;
}

export async function resetPassword(_prev: ActionResult<undefined> | null, form: FormData) {
  const token = str(form, "token");
  const email = str(form, "email").toLowerCase();
  const newPassword = String(form.get("password") ?? "");
  const confirm = String(form.get("confirmPassword") ?? "");
  const weak = passwordProblem(newPassword);
  if (weak) return fail(weak, { password: weak });
  if (newPassword !== confirm) return fail("Passwords don't match.", { confirmPassword: "Passwords don't match." });

  const result = await run(() =>
    api<undefined>("/auth/reset-password", { method: "POST", auth: false, body: { token, email, newPassword } }),
  );
  if (!result.ok) return result;
  await clearAuth();
  redirect("/login?reset=1");
}

// ── After a profile is created ─────────────────────────────────────────────

/** Re-reads the account so the session cookie learns about the new profile, then moves on. */
export async function completeOnboarding(destination: string) {
  const { session } = await resolveSession();
  await setSession(session);
  redirect(destination.startsWith("/") && !destination.startsWith("//") ? destination : "/login");
}
