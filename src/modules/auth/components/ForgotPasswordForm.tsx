"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { errorMessage } from "@/core/api/errors";
import { useApiAction } from "@/core/notifications/useApiAction";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { useForgotPasswordMutation } from "../api";
import { forgotPasswordSchema } from "../schemas";
import { FormAlert } from "./FormAlert";

/** health-backend: reset links last 5 minutes and can be re-sent once a minute. */
const LINK_VALID_MINUTES = 5;
const RESEND_COOLDOWN_SECONDS = 60;

export function ForgotPasswordForm() {
  const run = useApiAction();
  const [forgot, { isLoading: resending }] = useForgotPasswordMutation();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ email: string }>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  const onSubmit = handleSubmit(async ({ email }) => {
    setFormError(null);
    try {
      await forgot({ email }).unwrap();
      setSentTo(email);
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (error) {
      setFormError(errorMessage(error));
    }
  });

  const resendLink = async () => {
    if (!sentTo) return;
    const ok = await run(() => forgot({ email: sentTo }).unwrap(), { success: "If the account exists, a new link is on its way" });
    if (ok) setCooldown(RESEND_COOLDOWN_SECONDS);
  };

  if (sentTo) {
    // Same message whether or not the account exists, so emails can't be enumerated.
    return (
      <div className="space-y-5">
        <FormAlert tone="success">
          <p className="font-semibold">Check your email</p>
          <p className="mt-1">
            If an account exists for <strong className="break-all">{sentTo}</strong>, we&apos;ve sent a link to reset your password. It works
            for {LINK_VALID_MINUTES} minutes. Don&apos;t forget to check your spam folder.
          </p>
        </FormAlert>
        <p className="text-center text-sm text-slate-600">
          Didn&apos;t get it?{" "}
          {cooldown > 0 ? (
            <span className="text-slate-400">Send again in {cooldown}s</span>
          ) : (
            <button type="button" onClick={resendLink} disabled={resending} className="font-semibold text-teal-700 hover:underline disabled:opacity-50">
              {resending ? "Sending…" : "Send it again"}
            </button>
          )}
          {" · "}
          <button type="button" onClick={() => setSentTo(null)} className="font-semibold text-teal-700 hover:underline">Use a different email</button>
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {formError && <FormAlert>{formError}</FormAlert>}
      <Field label="Email address" error={errors.email?.message} required>
        {(a) => <Input {...a} {...register("email")} type="email" autoComplete="email" placeholder="you@example.com" autoFocus />}
      </Field>
      <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>Send reset link</Button>
    </form>
  );
}
