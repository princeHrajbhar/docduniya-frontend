"use client";

import Link from "next/link";
import { useState, useTransition, type FormEvent } from "react";
import { Notice, buttonBase, inputClass } from "@/shared/ui/ui";
import { Spinner, cx } from "@/shared/components/ui/primitives";
import { registerAccount, resendCode, verifyAccount, type SignupKind } from "@/modules/auth/actions";
import { AuthHeading } from "./AuthHeading";
import { GoogleButton } from "./LoginForm";
import { SIGNUP_STEPS, Steps } from "./Steps";

/** Registration: Google, or email and password confirmed by a code. Both end on the dashboard. */
export function SignupForm({ kind }: { kind: SignupKind }) {
  const [account, setAccount] = useState<{ email: string; password: string } | null>(null);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [pending, start] = useTransition();

  function submitAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    if (password !== form.get("confirmPassword")) return setError("Passwords don't match.");
    setError("");
    start(async () => {
      const result = await registerAccount(kind, email, password);
      if (result.ok) setAccount({ email, password });
      else setError(result.error);
    });
  }

  function submitCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const otp = String(new FormData(event.currentTarget).get("otp")).trim();
    setError("");
    setInfo("");
    start(async () => {
      const result = await verifyAccount(kind, account!.email, account!.password, otp);
      // On success the action redirects to the dashboard.
      if (result && !result.ok) setError(result.error);
    });
  }

  const field = cx(inputClass, "h-12");
  const submit = (text: string) => (
    <button type="submit" disabled={pending} aria-busy={pending} className={cx(buttonBase, "dd-button h-12 w-full")}>
      {pending && <Spinner />}
      {text}
    </button>
  );

  return (
    <div className="w-full max-w-lg">
      <Steps steps={SIGNUP_STEPS} current={account ? 1 : 0} />
      <AuthHeading
        eyebrow={kind === "doctor" ? "Doctor registration" : "Patient registration"}
        title={account ? "Check your" : "Create your"}
        accent={account ? "email." : `${kind} account.`}
        description={account ? `Enter the 6-digit code we sent to ${account.email}. It expires in 5 minutes.` : "You'll go straight to your dashboard, where you can complete your profile."}
      />
      <div className="mt-8 space-y-4">
        {error && <Notice tone="danger">{error}</Notice>}
        {info && <Notice tone="success">{info}</Notice>}
        {!account && <GoogleButton portal={kind} onError={setError} />}
        {!account ? (
          <form onSubmit={submitAccount} className="space-y-4">
            <input name="email" type="email" required autoComplete="email" placeholder="Email address" aria-label="Email address" className={field} />
            <input name="password" type="password" required minLength={8} maxLength={128} autoComplete="new-password" placeholder="Password" aria-label="Password" className={field} />
            <input name="confirmPassword" type="password" required autoComplete="new-password" placeholder="Confirm password" aria-label="Confirm password" className={field} />
            <p className="dd-muted text-xs">8+ characters with upper and lower case, a number and a symbol.</p>
            {submit("Send verification code")}
          </form>
        ) : (
          <form onSubmit={submitCode} className="space-y-4">
            <input name="otp" required inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6} placeholder="123456" aria-label="Verification code" className={cx(field, "text-center font-mono tracking-[0.4em]")} />
            {submit("Verify and continue")}
            <button
              type="button"
              disabled={pending}
              className="dd-accent w-full text-xs font-semibold hover:underline"
              onClick={() => start(async () => {
                const result = await resendCode(account.email);
                setError(result.ok ? "" : result.error);
                setInfo(result.ok ? (result.message ?? "") : "");
              })}
            >
              Send a new code
            </button>
          </form>
        )}
      </div>
      <p className="dd-muted mt-7 text-center text-sm">
        Already registered? <Link href="/login" className="dd-accent font-semibold hover:underline">Sign in</Link>
      </p>
    </div>
  );
}
