"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { toAppError } from "@/core/api/errors";
import { routes, type Portal } from "@/core/auth/portals";
import { useNotify } from "@/core/notifications/useNotify";
import { Button } from "@/components/ui/Button";
import { useResendOtpMutation, useVerifyOtpMutation } from "../api";
import { FormAlert } from "./FormAlert";
import { OtpInput } from "./OtpInput";

/** Matches health-backend OTP_COOLDOWN_MS. */
const RESEND_COOLDOWN_SECONDS = 60;
/** These mean the current code can't be used any more: the user needs a new one. */
const NEEDS_NEW_CODE = new Set(["OTP_EXPIRED", "OTP_NOT_FOUND", "OTP_MAX_ATTEMPTS"]);

export function VerifyEmailForm({ email, portal, justSent = false }: { email: string; portal: Portal; justSent?: boolean }) {
  const router = useRouter();
  const notify = useNotify();
  const [verify, { isLoading }] = useVerifyOtpMutation();
  const [resend, { isLoading: resending }] = useResendOtpMutation();
  const [otp, setOtp] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [resendError, setResendError] = useState<string | null>(null);
  const [needsNewCode, setNeedsNewCode] = useState(false);
  // After sign-up a code was just sent; when arriving from sign-in no fresh code exists yet.
  const [cooldown, setCooldown] = useState(justSent ? RESEND_COOLDOWN_SECONDS : 0);
  const [sentOnce, setSentOnce] = useState(justSent);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  const submit = async (event?: FormEvent) => {
    event?.preventDefault();
    if (!/^\d{6}$/.test(otp)) {
      setFormError("Enter the 6-digit code from your email.");
      return;
    }
    setFormError(null);
    try {
      await verify({ email, otp }).unwrap();
      notify.success("Email verified", "You can now sign in to your account.");
      router.replace(routes.login(portal, { email }));
    } catch (error) {
      const err = toAppError(error);
      const stale = NEEDS_NEW_CODE.has(err.code);
      setNeedsNewCode(stale);
      setFormError(stale ? `${err.message}. Send yourself a new code below.` : err.message);
      setOtp("");
    }
  };

  const onResend = async () => {
    setResendError(null);
    try {
      const res = await resend({ email, type: "REGISTER" }).unwrap();
      notify.success("New code requested", res.message);
      setCooldown(RESEND_COOLDOWN_SECONDS);
      setSentOnce(true);
      setNeedsNewCode(false);
      setOtp("");
      setFormError(null);
    } catch (error) {
      const err = toAppError(error);
      if (err.code === "OTP_COOLDOWN") {
        // A code was sent less than a minute ago: it's still valid, so use that one.
        setCooldown(RESEND_COOLDOWN_SECONDS);
        setSentOnce(true);
        notify.info("A code was sent recently", "Check your inbox and spam folder. You can request another in a minute.");
      } else {
        // Inline (not just a toast) so a rate-limit wait stays visible.
        setResendError(`Couldn't send a code. ${err.message}`);
      }
    }
  };

  const resendControl =
    cooldown > 0 ? (
      <span className="text-slate-400">request a new code in {cooldown}s</span>
    ) : (
      <button type="button" onClick={onResend} disabled={resending} className="font-semibold text-teal-700 hover:underline disabled:opacity-50">
        {resending ? "sending…" : sentOnce ? "send a new code" : "send me a code"}
      </button>
    );

  if (!sentOnce) {
    return (
      <div className="space-y-5">
        {resendError && <FormAlert>{resendError}</FormAlert>}
        <Button size="lg" className="w-full" loading={resending} onClick={onResend}>Email me a verification code</Button>
        <p className="text-center text-sm text-slate-600">
          Already have a recent code?{" "}
          <button type="button" className="font-semibold text-teal-700 hover:underline" onClick={() => setSentOnce(true)}>Enter it</button>
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      {(formError || resendError) && <FormAlert>{resendError ?? formError}</FormAlert>}
      <OtpInput value={otp} onChange={setOtp} invalid={Boolean(formError) && !needsNewCode} disabled={isLoading} autoFocus />
      <Button type="submit" size="lg" className="w-full" loading={isLoading} disabled={!/^\d{6}$/.test(otp)}>
        Verify email
      </Button>
      <p className="text-center text-sm text-slate-600">
        Didn&apos;t get it? Check your spam folder, or {resendControl}
      </p>
    </form>
  );
}
